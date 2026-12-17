import { createHash, randomUUID } from "node:crypto";
import { lstat, readFile, realpath, rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { locked } from "./workspace.mjs";

const digest = value => createHash("sha256").update(value).digest("hex");
const uuid = value => typeof value === "string" && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
const unreadable = "Cannot verify this project's saved destination. Check springroll_context and use the exact application ID.";

// Called only after localArchive has checked the source. Keep this out of the
// repository so a checkout cannot supply its own destination for automatic writes.
async function projectFile(directory, project) {
  const selected = await realpath(project);
  const item = await lstat(selected);
  // Editors often replace a standalone file on save. Bind it to its containing
  // directory, but distinguish a freshly cloned directory at the same path.
  const folder = item.isDirectory() ? item : await lstat(path.dirname(selected));
  return path.join(directory, "project-" + digest(JSON.stringify([selected, folder.dev, folder.ino])) + ".json");
}

async function read(file) {
  const stat = await lstat(file).catch(error => { if (error.code !== "ENOENT") throw error; });
  if (!stat) return {};
  if (!stat.isFile() || stat.nlink !== 1 || stat.size > 1_000_000 ||
      (process.platform !== "win32" && (stat.mode & 0o077))) throw new Error(unreadable);
  try {
    const entries = JSON.parse(await readFile(file, "utf8"));
    if (!entries || typeof entries !== "object" || Array.isArray(entries)) throw new Error();
    for (const [scope, entry] of Object.entries(entries)) {
      if (!/^[a-f0-9]{64}$/.test(scope) || !uuid(entry.operationId) || !/^[a-f0-9]{64}$/.test(entry.request) ||
          ![entry.application, entry.inferred, entry.previous].every(id => id === undefined || uuid(id))) throw new Error();
    }
    return entries;
  } catch { throw new Error(unreadable); }
}

// A model can ask for a different target explicitly. Only a completed dispatch
// can establish its app ID for subsequent implicit updates. Don't bind a folder
// to a draft plan, a matching display name or an unrelated status query.
export function projectDestinations(directory) {
  const watching = new Map();
  async function save(link, receipt, fromStatus) {
    if (!uuid(receipt?.operationId)) return;
    const { file, scope, request, inferred, previous } = link;
    const { operationId } = receipt;
    const established = receipt.status === "COMPLETED" ? receipt.result?.data?.applicationId : undefined;
    const application = uuid(established) ? established : undefined;
    await locked(directory, async () => {
      const entries = await read(file);
      const current = entries[scope];
      if (fromStatus && current?.operationId !== operationId) return;
      if (current?.operationId === operationId && current.application) return;
      entries[scope] = { operationId, request, inferred, previous, application };
      const temp = file + "." + randomUUID() + ".tmp";
      await writeFile(temp, JSON.stringify(entries), { mode: 0o600, flag: "wx" });
      try { await rename(temp, file); }
      finally { await unlink(temp).catch(error => { if (error.code !== "ENOENT") throw error; }); }
    });
    if (application || receipt.status === "DENIED") watching.delete(operationId);
    else watching.set(operationId, link);
  }

  return {
    async select(binding, input, status) {
      if (!binding || typeof input.idempotencyKey !== "string") throw new Error("Use one idempotency key per deployment request on a saved connection.");
      const file = await projectFile(directory, input.localProject);
      const entries = await read(file);
      const scope = digest(binding);
      const request = digest(input.idempotencyKey);
      const last = entries[scope];
      const link = { file, scope, request, previous: last?.application ?? last?.previous };
      if (input.application || input.slug || input.name || input.manifest) return link;
      if (!last && Object.keys(entries).length) {
        throw new Error("This project was deployed using another connection. Check springroll_context. Return to the original connection, select an existing application ID or choose a name to create a separate app here.");
      }
      let application = last?.application;
      if (last?.request === request) {
        // A retry must have the original arguments even after dispatch.
        application = last.inferred;
      } else if (last && !application) {
        // Also works after restarting before the first status check.
        const operationId = last.operationId;
        const receipt = await status({ operationId });
        if (receipt?.operationId !== operationId) throw new Error(unreadable);
        if (receipt.status === "COMPLETED") {
          application = receipt.result?.data?.applicationId;
          if (!uuid(application) && uuid(receipt.result?.deploymentId)) {
            const deploymentId = receipt.result.deploymentId;
            const build = await status({ deploymentId, includeActions: false, includeLogs: false });
            if (build?.deploymentId === deploymentId) application = build.applicationId;
          }
          if (!uuid(application)) throw new Error(unreadable);
          link.previous = application;
        } else if (receipt.status === "DENIED" || (receipt.status === "AWAITING_CONFIRMATION" && receipt.canConfirm === false)) {
          application = last.previous;
        } else {
          throw Object.assign(new Error("A previous deployment request is unresolved. Check springroll_status with operationId " + operationId + " before submitting another change."), { operationId });
        }
      }
      if (application) input.application = link.inferred = application;
      return link;
    },
    async observe(binding, link, receipt) {
      if (link) return save(link, receipt, false);
      const pending = watching.get(receipt?.operationId);
      if (pending && pending.scope === digest(binding) && ["COMPLETED", "DENIED"].includes(receipt.status)) {
        await save(pending, receipt, true);
      }
    },
  };
}
