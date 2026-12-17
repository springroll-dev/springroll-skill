import { createHash, randomBytes } from "node:crypto";
import { createServer } from "node:http";
import { execFile } from "node:child_process";
import { lstat, readFile, rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { promisify } from "node:util";

const exec = promisify(execFile);
const random = () => randomBytes(32).toString("base64url");
const reconnect = "Reconnect with springroll_switch_workspace using action connect. The original workspace is unchanged.";

// Launch only URLs constructed by the bridge. Never pass model input to a shell.
export async function openBrowser(url) {
  const [program, args] = process.platform === "win32" ? ["rundll32.exe", ["url.dll,FileProtocolHandler", url.href]]
    : process.platform === "darwin" ? ["open", [url.href]] : ["xdg-open", [url.href]];
  try { await exec(program, args, { windowsHide: true, timeout: 15_000 }); }
  catch { throw new Error("Unable to open a browser on this computer. Try a desktop session."); }
}

async function request(server, endpoint, body) {
  const form = body instanceof URLSearchParams;
  const response = await fetch(new URL(endpoint, server), {
    method: "POST", signal: AbortSignal.timeout(15_000), redirect: "error",
    headers: { "content-type": form ? "application/x-www-form-urlencoded" : "application/json" },
    body: form ? body : JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`SpringRoll authorization failed (HTTP ${response.status}). ${reconnect}`);
  return response.json();
}

async function exchange(server, clientId, params) {
  const tokens = await request(server, "/api/oauth/token", new URLSearchParams({
    client_id: clientId, resource: server + "/api/mcp", ...params,
  }));
  if (tokens.token_type !== "Bearer" || !tokens.access_token || !tokens.refresh_token ||
      !Number.isFinite(tokens.expires_in) || tokens.expires_in <= 0) throw new Error(reconnect);
  return { clientId, token: tokens.access_token, refresh: tokens.refresh_token, expires: Date.now() + 1000 * tokens.expires_in };
}

/** OAuth codes, the verifier and callback URL never enter the conversation. */
export async function authorize(server, client, launch = openBrowser) {
  const metadata = await request(server, "/api/oauth/register", {
    client_name: `SpringRoll local (${client})`, redirect_uris: ["http://127.0.0.1/callback"],
    grant_types: ["authorization_code", "refresh_token"], response_types: ["code"], token_endpoint_auth_method: "none",
  });
  if (!metadata.client_id) throw new Error("Could not register this SpringRoll client.");
  const state = random(), verifier = random();
  const callback = Promise.withResolvers();
  const listener = createServer((req, res) => {
    const url = URL.parse(req.url ?? "/", "http://127.0.0.1");
    if (!url || url.origin !== "http://127.0.0.1") {
      res.writeHead(400).end("Invalid callback.");
      return;
    }
    const values = url.searchParams;
    if (req.method !== "GET" || req.headers.host !== `127.0.0.1:${listener.address().port}` ||
        url.pathname !== "/callback" || values.get("state") !== state || (values.has("iss") && values.get("iss") !== server)) {
      res.writeHead(400).end("Invalid callback.");
      return;
    }
    const code = values.get("code");
    res.writeHead(200, { "content-type": "text/plain", "cache-control": "no-store", "referrer-policy": "no-referrer" })
      .end(code ? "Return to your assistant to check the selected SpringRoll workspace." : "Connection cancelled. You can return to your assistant.");
    callback.resolve(code);
  });
  await new Promise((resolve, reject) => {
    listener.once("error", reject);
    listener.listen(0, "127.0.0.1", resolve);
  });
  const timeout = setTimeout(() => callback.resolve(null), 180_000);
  try {
    const redirect = `http://127.0.0.1:${listener.address().port}/callback`;
    const url = new URL("/oauth/authorize", server);
    url.search = new URLSearchParams({
      client_id: metadata.client_id, redirect_uri: redirect, response_type: "code", resource: server + "/api/mcp",
      prompt: "select_account",
      code_challenge: createHash("sha256").update(verifier).digest("base64url"), code_challenge_method: "S256", state,
    }).toString();
    await launch(url);
    const code = await callback.promise;
    if (!code) throw new Error("Authorization cancelled or expired. Your workspace has not changed.");
    return await exchange(server, metadata.client_id, {
      grant_type: "authorization_code", code, code_verifier: verifier, redirect_uri: redirect,
    });
  } finally {
    clearTimeout(timeout);
    listener.close();
    listener.closeAllConnections();
  }
}

// Refresh credentials rotate once. Serialize refresh across chats sharing the same
// local profile, and re-read after locking to pick up another process's rotation.
export async function locked(directory, fn) {
  const file = path.join(directory, "oauth.lock");
  for (let attempt = 0; ; attempt++) {
    try { await writeFile(file, String(process.pid), { flag: "wx", mode: 0o600 }); break; }
    catch (error) {
      if (error.code !== "EEXIST") throw error;
      if (attempt >= 180) throw new Error("This workspace is busy. Close other SpringRoll clients and try again.");
      const pid = await readFile(file, "utf8").catch(() => "");
      if (/^\d+$/.test(pid)) {
        try { process.kill(Number(pid), 0); }
        catch (error) { if (error.code === "ESRCH") await unlink(file).catch(() => {}); }
      }
      await delay(100);
    }
  }
  try { return await fn(); } finally { await unlink(file); }
}

export function workspaceSession({ server, client, directory, identity, launch }) {
  const file = path.join(directory, "oauth.json");
  async function read() {
    const stat = await lstat(file).catch(error => { if (error.code !== "ENOENT") throw error; });
    if (!stat) return { installed: true };
    if (!stat.isFile() || (process.platform !== "win32" && (stat.mode & 0o077))) throw new Error("Unsafe OAuth credential file.");
    try {
      const state = JSON.parse(await readFile(file, "utf8"));
      if (typeof state.installed !== "boolean" || !state.saved?.clientId || !state.saved.token ||
          !state.saved.refresh || !Number.isFinite(state.saved.expires)) throw new Error();
      return state;
    } catch { throw new Error("Cannot read your SpringRoll workspace. " + reconnect); }
  }
  async function save(state) {
    const temp = path.join(directory, random() + ".tmp");
    await writeFile(temp, JSON.stringify(state), { flag: "wx", mode: 0o600 });
    try { await rename(temp, file); }
    finally { await unlink(temp).catch(error => { if (error.code !== "ENOENT") throw error; }); }
  }

  // A switch in another chat must never silently redirect this chat's next write.
  let active;
  return {
    async switchTo(action) {
      if (!["connect", "guest", "saved"].includes(action)) throw new Error("Choose connect, guest or saved.");
      const connection = action === "connect" ? await authorize(server, client, launch) : null;
      await locked(directory, async () => {
        const state = connection ? { saved: { ...connection, id: random() } } : await read();
        if (action === "saved" && !state.saved) throw new Error("No saved team connection. Choose connect first.");
        state.installed = action === "guest";
        if (state.saved) await save(state);
        active = state.installed ? "guest" : state.saved.id;
      });
    },
    async current(allowChange = false) {
      let state = await read();
      const binding = state.installed ? "guest" : state.saved.id;
      if (active && active !== binding && !allowChange) throw new Error("Another chat switched workspaces. Check springroll_context before continuing.");
      active = binding;
      if (state.installed) return { token: identity.token, installation: true, binding: identity.checksum };
      if (state.saved.expires - Date.now() < 45_000) {
        state = await locked(directory, async () => {
          const current = await read();
          if (current.installed || current.saved.id !== binding) throw new Error("Workspace changed. Check springroll_context before continuing.");
          if (current.saved.expires - Date.now() < 45_000) {
            const refreshed = await exchange(server, current.saved.clientId, { grant_type: "refresh_token", refresh_token: current.saved.refresh });
            current.saved = { ...refreshed, id: binding };
            await save(current);
          }
          return current;
        });
      }
      return { token: state.saved.token, installation: false, binding };
    },
  };
}
