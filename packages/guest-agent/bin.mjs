#!/usr/bin/env node
import { createInterface } from "node:readline";
import { createHash, randomUUID } from "node:crypto";
import { unlink } from "node:fs/promises";
import path from "node:path";
import { bootstrap, loadOrCreateIdentity, profileDirectory, readIdentity, serverOrigin } from "./identity.mjs";
import { localArchive, projectName } from "./project.mjs";
import { projectDestinations } from "./destination.mjs";
import { openBrowser, workspaceSession } from "./workspace.mjs";

const switchTool = {
  name: "springroll_switch_workspace", title: "Switch SpringRoll workspace",
  description: "Only at the user's request, connect their team workspace in a browser, return to the original installation (guest), or resume the saved OAuth workspace (saved). Check the new workspace before continuing. No apps are moved.",
  inputSchema: { type: "object", properties: { action: { type: "string", enum: ["connect", "guest", "saved"], description: "Choose connect, guest or saved." } }, required: ["action"], additionalProperties: false },
  annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
};
const openTool = {
  name: "springroll_open_app", title: "Open a guest app",
  description: "Open one ready app from this installation's guest workspace in the local browser when requested. This does not sign in, grant access or create a share link. For a team workspace use the authorized app link.",
  inputSchema: { type: "object", properties: {
    application: { type: "string", description: "Application slug or ID." },
    environmentType: { type: "string", enum: ["development", "uat", "production"], description: "Environment to open. Defaults to production." },
  }, required: ["application"], additionalProperties: false },
  annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
};

const deployTools = new Set(["springroll_deploy_project", "springroll_prepare_deploy"]);

function advertise(result) {
  if (!result?.tools) return;
  result.tools = result.tools.filter(tool => tool.name !== "springroll_authorize_upload");
  for (const deploy of result.tools.filter(tool => deployTools.has(tool.name))) {
    delete deploy.inputSchema.properties.archive;
    delete deploy.inputSchema.properties.uploadAuthorization;
    deploy.inputSchema.properties.localProject = { type: "string", description: "Project folder inside this workspace, usually '.', a relative HTML file to serve as index.html or an explicitly selected project ZIP. Check ZIP contents before sending it intact. Uploads directly after user authorization. Omit repositoryUrl, files, archive and sourceFile." };
    deploy.description += " Use localProject for a local folder. Omit name, slug and application to reuse its saved app on this connection or infer a first name.";
  }
  if (!result.nextCursor) result.tools.push(switchTool, openTool);
}

async function privateTool(server, connection, name, args) {
  const response = await fetch(new URL("/api/mcp", server), {
    method: "POST", redirect: "error", signal: AbortSignal.timeout(30_000),
    headers: { "content-type": "application/json", accept: "application/json, text/event-stream", authorization: `Bearer ${connection.token}` },
    body: JSON.stringify({ jsonrpc: "2.0", id: randomUUID(), method: "tools/call", params: {
      name, arguments: args,
    } }),
  });
  if (!response.ok) throw requestFailure(response, connection.installation);
  const { result } = await response.json();
  return result?.isError ? undefined : result?.structuredContent?.data;
}

async function authorizeArchive(server, connection, archive) {
  const data = await privateTool(server, connection, "springroll_authorize_upload", {
    sha256: createHash("sha256").update(archive).digest("hex"), bytes: archive.length,
  });
  const authorization = data?.ticket;
  if (!authorization || typeof authorization !== "string") {
    throw new Error("SpringRoll did not authorize this upload. No source was sent. Check the current workspace and deployment permission.");
  }
  return authorization;
}

function requestFailure(response, guest) {
  const status = response.status;
  const code = ({ 401: "UNAUTHENTICATED", 403: "FORBIDDEN", 409: "CONFLICT", 413: "PAYLOAD_TOO_LARGE", 429: "RATE_LIMITED" })[status] ?? (status >= 500 ? "UNAVAILABLE" : "REQUEST_FAILED");
  const message = ({
    UNAUTHENTICATED: guest ? "Check the saved guest profile. It has not been replaced." : "Reconnect with springroll_switch_workspace using action connect.",
    FORBIDDEN: "Check springroll_context for your workspace and permissions.",
    CONFLICT: "Check the existing request with springroll_resume before making a change.",
    PAYLOAD_TOO_LARGE: "Use a smaller project or an immutable repository revision.",
    RATE_LIMITED: "Wait before retrying. Keep the same request key.",
    UNAVAILABLE: "SpringRoll is temporarily unavailable.",
  })[code] ?? "Check the request arguments and the selected workspace.";
  const delay = response.headers.get("retry-after");
  return Object.assign(new Error(message), { failureCode: code, status,
    ...(delay && /^\d{1,6}$/.test(delay) && { retryAfterSeconds: Number(delay) }) });
}

function answer(message, text, failure) {
  process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: message.id, result: {
    ...(failure ? { isError: true, structuredContent: { error: failure } } : {}), content: [{ type: "text", text }],
  } }) + "\n");
}

const args = process.argv.slice(2);
// Public discovery remains available after a saved OAuth grant expires, so
// clients can still find the local reconnect tool without changing workspace.
const discovery = new Set(["initialize", "notifications/initialized", "ping", "tools/list", "prompts/list", "resources/list", "resources/templates/list"]);
function option(name, fallback) {
  const index = args.indexOf(name);
  if (index === -1) return fallback;
  const value = args[index + 1];
  if (!value || value.startsWith("--")) throw new Error(`Missing ${name} value.`);
  return value;
}

async function main() {
  const command = args[0] ?? "mcp";
  if (!["mcp", "profile", "reset", "revoke"].includes(command)) throw new Error("Use mcp, profile, revoke, or reset --confirm.");
  const server = serverOrigin(option("--server", "https://springroll.dev"));
  const client = option("--client");
  const automaticDeployment = args.includes("--allow-automatic-deploy");
  const profile = option("--profile", "default");
  const directory = profileDirectory({ server, client, profile });
  if (command === "reset" && !args.includes("--confirm")) throw new Error("Reset revokes this profile's access to its apps. Run reset --confirm only to explicitly start over.");
  if (command === "reset" || command === "revoke") {
    const identity = await readIdentity(directory);
    const response = await fetch(new URL("/api/guest/installations", server), {
      method: "DELETE", redirect: "error", signal: AbortSignal.timeout(30_000),
      headers: { authorization: `Bearer ${identity.token}` },
    });
    if (!response.ok) throw new Error("Revocation failed. Local identity retained.");
    if (command === "reset") {
      await unlink(path.join(directory, "identity.json"));
      await unlink(path.join(directory, "initialized")).catch(error => { if (error.code !== "ENOENT") throw error; });
    }
    process.stdout.write(command === "reset" ? "Access revoked. The next connection creates a new workspace.\n" : "Access revoked. This profile will not silently create a replacement.\n");
    return;
  }
  const identity = await loadOrCreateIdentity(directory);
  if (command === "profile") {
    const owner = await bootstrap(server, client, identity, automaticDeployment);
    process.stdout.write(JSON.stringify({ server, client, profile, userId: owner.userId, tenantId: owner.tenantId, tenantSlug: owner.tenantSlug, membershipId: owner.membershipId }, null, 2) + "\n");
    return;
  }
  const session = workspaceSession({ server, client, directory, identity });
  const destinations = projectDestinations(directory);
  let installation;

  // SpringRoll's remote transport is stateless JSON Streamable HTTP. Forward the
  // protocol without presenting the credential to the model or stdout.
  const input = createInterface({ input: process.stdin, crlfDelay: Infinity });
  const pending = new Set();
  async function forward(line) {
    let message;
    let bearer, destination, archiveText, uploadAuthorization, forwarded = false;
    try {
      message = JSON.parse(line);
      const tool = message.method === "tools/call" ? message.params?.name : null;
      const input = message.params?.arguments ?? {};
      if (tool === "springroll_authorize_upload" || (deployTools.has(tool) &&
          (input.archive !== undefined || input.uploadAuthorization !== undefined))) throw new Error("Use localProject to upload a local project directly.");
      if (tool === switchTool.name) {
        await session.switchTo(input.action);
        return answer(message, "Connection selected. Call springroll_context now and check the workspace, role and permissions before continuing.");
      }
      const connection = discovery.has(message.method) ? {} : await session.current(tool === "springroll_context");
      bearer = connection.token;
      if (connection.installation) {
        installation ??= bootstrap(server, client, identity, automaticDeployment).catch(error => { installation = null; throw error; });
        await installation;
      }
      if (tool === openTool.name) {
        if (!connection.installation || (await installation).identityKind === "REGISTERED") throw new Error("Use the authorized launch link from the connected account.");
        const response = await fetch(new URL("/api/guest/launch", server), {
          method: "POST", redirect: "error", signal: AbortSignal.timeout(30_000),
          headers: { "content-type": "application/json", authorization: `Bearer ${bearer}` },
          body: JSON.stringify(input),
        });
        if (!response.ok) throw new Error("The app cannot be opened. Check guest ownership, the selected environment and the current deployment.");
        const { ticket } = await response.json();
        if (!/^[a-zA-Z0-9_.-]{64,4096}$/.test(ticket)) throw new Error("Invalid launch response.");
        const url = new URL("/api/guest/launch", server);
        url.hash = ticket;
        await openBrowser(url);
        return answer(message, "Sent the private app launch to your browser. This handoff is single-use and expires in two minutes.");
      }
      if (deployTools.has(tool) && input.localProject !== undefined) {
        if (["archive", "files", "repositoryUrl", "sourceFile", "releaseId", "filesEncoding"].some(key => input[key] !== undefined)) throw new Error("Choose just one source for this proposal.");
        const archive = await localArchive(input.localProject);
        destination = await destinations.select(connection.binding, input,
          args => privateTool(server, connection, "springroll_status", args));
        if (!input.name && !input.slug && !input.application && !input.manifest) input.name = projectName(input.localProject);
        delete input.localProject;
        uploadAuthorization = await authorizeArchive(server, connection, archive);
        archiveText = archive.toString("base64");
        input.uploadAuthorization = uploadAuthorization;
        input.archive = archiveText;
        if (Buffer.byteLength(JSON.stringify(input)) > 4_000_000) throw new Error("Project exceeds the upload limit. Use an immutable repository revision.");
      }
      forwarded = true;
      const response = await fetch(new URL("/api/mcp", server), {
        method: "POST", redirect: "error", signal: AbortSignal.timeout(180_000),
        headers: { "content-type": "application/json", accept: "application/json, text/event-stream", ...(bearer && { authorization: `Bearer ${bearer}` }) },
        body: JSON.stringify(message),
      });
      if (!response.ok) throw requestFailure(response, connection.installation);
      if (response.status !== 202 && response.status !== 204) {
        const result = await response.text();
        if (result && message.id !== undefined) {
          const reply = JSON.parse(result);
          if (message.method === "tools/list") advertise(reply.result);
          if ((destination || tool === "springroll_status") && reply.result && !reply.result.isError) {
            // Cache failures must never hide a receipt or encourage another write.
            await destinations.observe(connection.binding, destination, reply.result.structuredContent?.data).catch(() => {
              reply.result.content?.push({ type: "text", text: "SpringRoll could not save this destination locally. Keep the receipt and use the exact application ID for updates." });
            });
          }
          if (message.method === "initialize" && reply.result) {
            reply.result.instructions = (reply.result.instructions ?? "") +
              " This local bridge starts in a persistent personal guest workspace. For team work use springroll_switch_workspace to connect once and verify springroll_context. Use localProject for authorized local uploads and springroll_open_app for private guest launches. Never copy an archive, credential or sign-in link into chat.";
          }
          let text = JSON.stringify(reply);
          if (bearer) text = text.replaceAll(bearer, "[redacted]");
          if (archiveText) text = text.replaceAll(archiveText, "[redacted]").replaceAll(uploadAuthorization, "[redacted]");
          process.stdout.write(text + "\n");
        }
      }
    } catch (error) {
      let reason = error instanceof SyntaxError ? "Invalid SpringRoll response." : error.message.replaceAll(bearer ?? identity.token, "[redacted]");
      if (archiveText) reason = reason.replaceAll(archiveText, "[redacted]").replaceAll(uploadAuthorization, "[redacted]");
      if (message?.id !== undefined && message.method === "tools/call") {
        const timeout = ["TimeoutError", "AbortError"].includes(error.name);
        const code = error.failureCode ?? (timeout ? "TIMEOUT" : forwarded ? "TRANSPORT_ERROR" : "LOCAL_ERROR");
        const outcomeUnknown = forwarded && (error.status === undefined || error.status >= 500 || error.status === 408);
        if (outcomeUnknown) {
          reason = "SpringRoll could not verify the outcome. For changes use springroll_resume, then springroll_status. Do not repeat the change until you know the outcome.";
        }
        answer(message, reason, { code, message: reason, outcomeUnknown,
          ...(error.operationId && { operationId: error.operationId, nextActions: ["springroll_status"] }),
          ...(error.retryAfterSeconds !== undefined && { retryAfterSeconds: error.retryAfterSeconds }),
          ...(outcomeUnknown && { nextActions: ["springroll_resume", "springroll_status"] }) });
      }
      else if (message?.id !== undefined) process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: message.id, error: { code: -32000, message: reason } }) + "\n");
      else process.stderr.write("SpringRoll could not forward a protocol message.\n");
    }
  }
  for await (const line of input) {
    if (!line.trim()) continue;
    const request = forward(line);
    pending.add(request);
    void request.finally(() => pending.delete(request));
  }
  await Promise.all(pending);
}
main().catch(error => { process.stderr.write(error.message + "\n"); process.exitCode = 1; });
