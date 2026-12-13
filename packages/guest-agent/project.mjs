import { constants } from "node:fs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { lstat, open, readdir, realpath } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import { gzipSync } from "node:zlib";

// Never send version history, local profiles, dependencies or generated files.
const excluded = /^(?:\.git|\.svn|\.hg|\.env.*|\.npmrc|\.netrc|\.pypirc|\.yarnrc.*|\.aws|\.ssh|\.gnupg|\.springroll|\.codex|\.agents|\.claude|\.cursor|\.vscode|\.idea|\.vercel|\.wrangler|\.DS_Store|\.localdb|node_modules|\.next|\.turbo|\.cache|coverage|dist|build|out|\.venv|__pycache__|id_(?:rsa|ed25519)|credentials(?:\..*)?|secrets?(?:\..*)?|.*\.(?:pem|key|p12|pfx|log|sqlite|sqlite3|db))$/i;
const secret = /-----BEGIN [^\n]*PRIVATE KEY-----|\b(?:sb[pi]_|gh[pousr]_|github_pat_|sk-)[A-Za-z0-9_-]{20,}|\bAKIA[0-9A-Z]{16}\b|\b(?:postgres(?:ql)?|mysql):\/\/[^\s/]+:[^\s/]+@|(?:api[_-]?key|password|secret|token)["']?\s*[:=]\s*["'][\w+/=-]{16,}["']/i;
const tooBig = "Project is too large. Exclude generated files or use a pushed repository revision.";

/** Infer a readable display name only from an already-validated directory. */
export function projectName(project) {
  const folder = path.basename(path.resolve(project)).replace(/\.(?:html?|zip)$/i, "");
  if (secret.test(folder) || folder.includes("@")) throw new Error("Choose a display name for this app.");
  const name = folder.normalize("NFC").replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim().slice(0, 60).trim();
  if (name.length < 2) throw new Error("Choose a display name for this app.");
  return name;
}

// Git owns its ignore semantics, including parent rules in monorepos,
// worktree metadata and global excludes. Never run a repository's fsmonitor.
async function gitFiles(root) {
  let directory = root;
  for (;;) {
    const marker = await lstat(path.join(directory, ".git")).catch(error => {
      if (error.code !== "ENOENT") throw error;
    });
    if (marker) break;
    const parent = path.dirname(directory);
    if (parent === directory) return null;
    directory = parent;
  }
  const env = { ...process.env, GIT_TERMINAL_PROMPT: "0", GIT_OPTIONAL_LOCKS: "0" };
  for (const key of ["GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE", "GIT_COMMON_DIR", "GIT_PREFIX"]) delete env[key];
  try {
    const { stdout } = await promisify(execFile)("git", [
      "-C", root, "-c", "core.fsmonitor=false", "ls-files", "--cached", "--others", "--exclude-standard", "-z", "--", ".",
    ], { cwd: homedir(), env, timeout: 20_000, windowsHide: true, maxBuffer: 4_000_000, encoding: "utf8" });
    const allowed = new Set();
    for (const name of stdout.split("\0")) {
      if (!name || name.length > 255) continue;
      allowed.add(name);
      for (let i = name.indexOf("/"); i >= 0; i = name.indexOf("/", i + 1)) allowed.add(name.slice(0, i));
    }
    return allowed;
  } catch {
    throw new Error("Unable to check Git exclusions. Make sure Git can read this project before uploading.");
  }
}

// A fixed header, byte order and timestamp give the same source the same digest
// across restarts and operating systems. Only regular files are ever emitted.
function tarEntry(chunks, name, bytes, type = "0") {
  if (Buffer.byteLength(name) > 100) {
    tarEntry(chunks, "././@LongLink", Buffer.from(name + "\0"), "L");
    name = "long-name";
  }
  const header = Buffer.alloc(512);
  header.write(name);
  header.write("0000644\0" + "0000000\0".repeat(2), 100);
  header.write(bytes.length.toString(8).padStart(11, "0") + "\0", 124);
  header.write("00000000000\0        " + type, 136);
  header.write("ustar\0" + "00", 257);
  const sum = header.reduce((total, value) => total + value, 0);
  header.write(sum.toString(8).padStart(6, "0") + "\0 ", 148);
  chunks.push(header, bytes, Buffer.alloc((512 - bytes.length % 512) % 512));
}

async function readRegular(root, filename, archive = false) {
  const stat = await lstat(filename);
  if (!stat.isFile() || stat.nlink !== 1 || await realpath(filename) !== filename ||
      !filename.startsWith(root + path.sep)) throw new Error("Remove linked or special files from the project.");
  if (archive && stat.size > 3_000_000) throw new Error(tooBig);
  if (!archive && stat.size > 512 * 1024) throw new Error(`File exceeds 512 KiB: ${path.relative(root, filename)}. Use a repository revision.`);
  const file = await open(filename, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0));
  try {
    const current = await file.stat();
    if (current.dev !== stat.dev || current.ino !== stat.ino || current.size !== stat.size) throw new Error("Project changed while reading. Try again.");
    const bytes = Buffer.alloc(stat.size + 1);
    const { bytesRead } = await file.read(bytes);
    if (bytesRead !== stat.size) throw new Error("Project changed while reading. Try again.");
    return bytes.subarray(0, bytesRead);
  } finally { await file.close(); }
}

/** Local-only. A remote server can never provide an input path or trigger this call. */
export async function localArchive(project, workingDirectory = process.cwd()) {
  const base = await realpath(workingDirectory);
  if (typeof project !== "string" || !project || path.isAbsolute(project) || project.includes(":") ||
      project.split(/[\\/]/).some(segment => segment === ".." || excluded.test(segment))) {
    throw new Error("Use a project directory relative to the active workspace.");
  }
  const selected = path.resolve(base, project);
  if (selected === path.parse(selected).root || selected === homedir() || await realpath(selected) !== selected ||
      (selected !== base && !selected.startsWith(base + path.sep))) throw new Error("Choose a project inside the active workspace.");
  const file = (await lstat(selected)).isFile() ? path.basename(selected) : null;
  const zip = file && /\.zip$/i.test(file);
  if (file && !zip && !/\.html?$/i.test(file)) throw new Error("Select a project folder, ZIP or HTML file.");
  let selectedZip;
  const root = file ? path.dirname(selected) : selected;
  const permitted = await gitFiles(root);
  if (!file && !(await readdir(root)).some(file => ["index.html", "package.json", "Dockerfile", "springroll.yaml", "springroll.json"].includes(file))) {
    throw new Error("Choose the directory containing index.html, package.json, Dockerfile or a SpringRoll manifest.");
  }
  const chunks = [], names = new Set();
  let total = 1024;
  async function walk(directory, prefix, inherited) {
    const entries = (await readdir(directory)).sort();
    const ignored = [...inherited];
    for (const filename of [".gitignore", ".springrollignore"]) {
      if (!entries.includes(filename)) continue;
      const lines = (await readRegular(root, path.join(directory, filename))).toString("utf8").split(/\r?\n/);
      for (const line of lines) {
        const pattern = line.trim().replace(/\/$/, "");
        if (!pattern || /^[#!]/.test(pattern)) continue;
        ignored.push(prefix + (pattern.includes("/") ? pattern.replace(/^\//, "") : "**/" + pattern));
      }
    }
    for (const entry of entries) {
      const name = prefix + entry;
      if ((file && name !== file) || (permitted && !permitted.has(name))) continue;
      if (excluded.test(entry) || ignored.some(pattern => path.posix.matchesGlob(name, pattern))) continue;
      if (entry.includes("\\") || entry.includes(":") || entry.trim() !== entry || name.length > 255) throw new Error("Rename unsafe or unusually long project paths.");
      const filename = path.join(directory, entry);
      const stat = await lstat(filename);
      if (stat.isSymbolicLink()) throw new Error("Remove symbolic links from the project.");
      if (stat.isDirectory()) {
        if (await realpath(filename) !== filename) throw new Error("Remove linked directories from the project.");
        await walk(filename, name + "/", ignored);
        continue;
      }
      if (zip) {
        // Only an explicitly selected archive is sent as-is. SpringRoll
        // inspects it in memory using the browser upload's ZIP safety limits.
        selectedZip = await readRegular(root, filename, true);
        if (selectedZip.length < 4 || selectedZip.readUInt32LE(0) !== 0x04034b50) throw new Error("Choose a valid project ZIP.");
        return;
      }
      const key = name.normalize("NFC").toLowerCase();
      if (names.has(key)) throw new Error("Rename project files differing only in case or Unicode normalization.");
      names.add(key);
      total += 512 + Math.ceil(stat.size / 512) * 512 + (Buffer.byteLength(name) > 100 ? 1024 : 0);
      if (names.size > 2000 || total > 20_000_000) throw new Error(tooBig);
      const bytes = await readRegular(root, filename);
      if (secret.test(bytes.toString("utf8"))) throw new Error(`Remove the possible credential in ${name} before uploading this project.`);
      tarEntry(chunks, file ? "index.html" : name, bytes);
    }
  }
  await walk(root, "", []);
  if (selectedZip) return selectedZip;
  if (!names.size) throw new Error("No deployable files found.");
  const archive = gzipSync(Buffer.concat([...chunks, Buffer.alloc(1024)]));
  if (archive.length > 3_000_000) throw new Error(tooBig);
  return archive;
}
