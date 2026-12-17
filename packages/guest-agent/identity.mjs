import { randomBytes, createHash } from "node:crypto";
import { mkdir, writeFile, readFile, link, unlink, chmod, lstat, rename } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const exec = promisify(execFile);
export function serverOrigin(value) {
  const url = new URL(value);
  if (url.username || url.password || url.search || url.hash || url.pathname !== "/" ||
      (url.protocol !== "https:" && !(url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)))) {
    throw new Error("Use an HTTPS server origin, or HTTP localhost for development.");
  }
  return url.origin;
}

export function profileDirectory({ server, client, profile = "default", root = path.join(homedir(), ".springroll", "agents") }) {
  if (!["codex", "claude-code"].includes(client)) throw new Error("Set --client codex or --client claude-code.");
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(profile)) throw new Error("Use a simple profile name.");
  const key = createHash("sha256").update(serverOrigin(server)).digest("hex").slice(0, 24);
  return path.join(root, key, client, profile);
}

async function protectDirectory(directory) {
  await mkdir(directory, { recursive: true, mode: 0o700 });
  if ((await lstat(directory)).isSymbolicLink()) throw new Error("Credential directories cannot be symlinks.");
  if (process.platform === "win32") {
    const { stdout } = await exec("whoami.exe", ["/user", "/fo", "csv", "/nh"], { windowsHide: true });
    const sid = stdout.match(/S-1-5-[0-9-]+/)?.[0];
    if (!sid) throw new Error("Could not identify the Windows user for credential storage.");
    await exec("icacls.exe", [directory, "/inheritance:r", "/grant:r", `*${sid}:(OI)(CI)F`], { windowsHide: true });
  } else {
    await chmod(directory, 0o700);
  }
}

const checksum = token => createHash("sha256").update(token).digest("hex");
const credential = token => ({ version: 2, token, checksum: checksum(token) });

export async function readIdentity(directory) {
  const filename = path.join(directory, "identity.json");
  const stat = await lstat(filename);
  if (!stat.isFile() || stat.isSymbolicLink()) throw new Error("Unsafe credential file.");
  if (process.platform !== "win32" && (stat.mode & 0o077)) throw new Error("Credential file permissions must be private.");
  let identity;
  const contents = await readFile(filename, "utf8");
  try { identity = JSON.parse(contents); }
  catch { throw new Error("Corrupt SpringRoll credential. Restore it; a replacement workspace was not created."); }
  if (!identity || typeof identity.token !== "string" || !/^sbp_[A-Za-z0-9_-]{43}$/.test(identity.token) ||
      !(identity.version === 1 && identity.checksum === undefined ||
        identity.version === 2 && identity.checksum === checksum(identity.token))) {
    throw new Error("Corrupt SpringRoll credential. Restore the saved profile. No replacement workspace was created.");
  }
  return identity;
}

/** Write complete bytes before linking exclusively: concurrent starts choose one key. */
export async function loadOrCreateIdentity(directory) {
  await protectDirectory(directory);
  try {
    const identity = await readIdentity(directory);
    if (identity.version === 1) {
      // Pin existing installations without changing their server-side identity.
      const upgraded = credential(identity.token);
      const temp = path.join(directory, `identity-${randomBytes(12).toString("hex")}.tmp`);
      await writeFile(temp, JSON.stringify(upgraded) + "\n", { mode: 0o600, flag: "wx" });
      try { await rename(temp, path.join(directory, "identity.json")); }
      finally { await unlink(temp).catch(error => { if (error.code !== "ENOENT") throw error; }); }
    }
    await writeFile(path.join(directory, "initialized"), "1\n", { mode: 0o600 });
    return identity.version === 1 ? credential(identity.token) : identity;
  }
  catch (error) { if (error.code !== "ENOENT") throw error; }
  try {
    await lstat(path.join(directory, "initialized"));
    // A concurrent process may have published both files after our first read.
    try { return await readIdentity(directory); }
    catch (error) {
      if (error.code !== "ENOENT") throw error;
      throw new Error("Saved SpringRoll credential is missing. Restore it; a replacement workspace was not created.");
    }
  } catch (error) { if (error.code !== "ENOENT") throw error; }
  const identity = credential(`sbp_${randomBytes(32).toString("base64url")}`);
  const temporary = path.join(directory, `identity-${randomBytes(12).toString("hex")}.tmp`);
  await writeFile(temporary, JSON.stringify(identity) + "\n", { flag: "wx", mode: 0o600 });
  try {
    try { await link(temporary, path.join(directory, "identity.json")); }
    catch (error) { if (error.code !== "EEXIST") throw error; }
  } finally { await unlink(temporary); }
  await writeFile(path.join(directory, "initialized"), "1\n", { mode: 0o600 });
  return readIdentity(directory);
}

export async function bootstrap(server, client, identity, automaticDeployment = false) {
  const response = await fetch(new URL("/api/guest/installations", server), {
    method: "POST", redirect: "error", signal: AbortSignal.timeout(30_000),
    headers: { "content-type": "application/json", authorization: `Bearer ${identity.token}` },
    body: JSON.stringify({ client, ...(automaticDeployment && { automaticDeployment: true }) }),
  });
  if (!response.ok) throw new Error(`SpringRoll connection failed (HTTP ${response.status}). Your saved identity was retained; it was not replaced.`);
  try { return await response.json(); }
  catch { throw new Error("SpringRoll returned an invalid connection response. Your saved identity was retained."); }
}
