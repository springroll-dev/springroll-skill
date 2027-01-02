# SpringRoll guest agent

Deploy your project from Codex or Claude Code and get the live link in the same
conversation when the deployment reaches READY. This dependency-free Node 24
stdio MCP bridge creates a private installation credential automatically,
then reuses it across chats,
process restarts and working directories. Guest onboarding is always available
on SpringRoll servers running the matching release and migrations.

## Use it in your project

The packaged Codex and Claude Code plugins include this helper. If you
also have the web app connected, use this local plugin for the open folder.
An invited teammate can choose **Join and connect** with their invited email.

In Codex, an assigned reviewer can opt in to one month of **Can use**
decisions on a trusted connection. This lets the client submit those
decisions without an extra email code. Ask to see the sharing request.
The form starts at **Leave pending**. Check the team, app and recipient
before choosing **Approve** or **Decline**. Never paste a code in chat.
After one month, reconnect and opt in again or use email verification.
If the client has no decision form, use the private review card instead.
Start the client in the project folder. For a team app, connect the team workspace first.
Ask “Deploy this project with SpringRoll. If SpringRoll isn’t connected, follow https://springroll.dev/platform/deploy.md to help me set it up. Return the live link here.”
Eligible builds start when you ask. Direct releases go to Production.
Staged releases start in Development.
Ask for a plan first whenever you want to review before deploying.
When a guest app is ready, ask “Open my app.” The local plugin opens a
one-use private launch in your
browser. It expires after two minutes and never grants anyone else access.
An app can require its own sign-in.

For a team project, ask “Connect my team workspace” before uploading. The
helper opens the SpringRoll consent screen once. Sign in, choose the team and
return to your assistant. Ask to use the original guest workspace or the saved
team connection whenever needed. The two workspaces keep separate apps.
The helper stores the team grant privately and refreshes it across restarts.
Reconnecting takes a new grant. Check any interrupted change with
`springroll_resume` and `springroll_status` before sending another request.

The bridge accepts `localProject` on `springroll_deploy_project` and `springroll_prepare_deploy` for the current
directory (`.`), a relative subfolder, a ZIP or a single HTML file. An HTML file
uploads as `index.html` without neighboring files. An explicitly selected ZIP
uploads intact for SpringRoll's archive checks. Check its contents for private
files before uploading because local directory filters cannot filter the contents. If no app name is given,
the helper reuses the application ID from the previous deployment of that
project on this connection. For a new project it derives a display name from
the file or folder. To update after moving the project or reconnecting, supply
the exact `application` ID. To start a separate project, choose a new name.

The private profile stores a hash of the project location, connection and
request identifiers, plus operation and application IDs. It writes nothing to
your project. The helper checks interrupted requests before another upload.
Use the original key and unchanged files when retrying the same request.
For folders,
it includes current files on disk,
including uncommitted edits. Review the project for secrets first. Local
filters skip environment files, credentials, generated output and dependencies.
Add private paths or simple glob exclusions to `.springrollignore`. Matching
exclusions in `.gitignore` also apply. Inside a Git repository the helper
requires Git to check exclusions from parent directories, the repository and
your global settings. Negated patterns cannot reinclude a
previously excluded path. The helper refuses linked files. It sends the
archive directly to SpringRoll over authenticated HTTPS. The helper first
requests a five-minute ticket for the exact SHA-256 and size of the compressed
source. The model never carries the archive or ticket. Use a repository
revision for projects larger than 2,000 files, 512 KiB per file or about 3 MB
compressed.

## Install from this repository

Use an absolute path to `bin.mjs`. No npm publication or account is required:

```sh
codex mcp add springroll -- node /absolute/path/packages/guest-agent/bin.mjs mcp --client codex --server https://springroll.dev
claude mcp add --scope user springroll -- node /absolute/path/packages/guest-agent/bin.mjs mcp --client claude-code --server https://springroll.dev
```

On Windows, quote the absolute path if it contains spaces. Run the setup command
once for each client. Subsequent chats need no signup, login or copied token.
The AI can perform this local setup when authorized to configure your client.

## Keep your apps

In the same chat, ask “Save my SpringRoll apps to my email.” Confirm the
address you want to use. Open the newest email within 15 minutes and choose
**Keep my apps**. Use your existing SpringRoll email to add the workspace
to that account. Your apps, links and saved connection stay in place.
Keep the email link private. Repeat this for each separate guest profile.

For distributable installation, run `npm pack ./packages/guest-agent`, install the
resulting tarball with `npm install -g /path/to/springroll-guest-agent-2.0.0.tgz`,
then use `springroll-guest mcp --client codex` (or `claude-code`) as the stdio
command. This package is not assumed to exist on the public npm registry.

## Persistence and profiles

Storage is `~/.springroll/agents/<server-origin-hash>/<client>/<profile>/`.
The default profile is `default`; add `--profile work` to explicitly separate
ownership. Codex and Claude Code are separate by default. Changing directories,
opening a new chat, restarting the client, or deploying a second application
does not change identity. Changing OS user, server, client or profile does.

The credential is a 256-bit random bearer secret. Only its hash is stored by
SpringRoll. The directory is private to the current OS user (POSIX permissions
or a Windows ACL). Keep this directory private; never commit, paste, or ask a
model to remember its contents. Concurrent first starts publish one complete
credential atomically before contacting the server. HTTP failures retain it.

`profile` prints the original installation’s public identity IDs and workspace details.
Ask for `springroll_context` to see which workspace is currently selected.

```sh
node /absolute/path/packages/guest-agent/bin.mjs profile --client codex
```

`revoke` revokes the installation and retains its local credential so reconnecting fails
instead of creating a replacement. `reset --confirm` explicitly revokes the old
credential, removes that local profile's identity and lets the next connection
create a **different workspace**. Neither command migrates apps or revokes
your saved team OAuth grant. Revoke that grant under Agent connections.

```sh
node /absolute/path/packages/guest-agent/bin.mjs revoke --client codex
node /absolute/path/packages/guest-agent/bin.mjs reset --confirm --client codex
```

Corrupt credentials and missing credentials in an initialized profile fail closed.
Restore the private credential from your own secure backup. Until you verify
your email, there is no email recovery. Deleting the entire profile directory is
indistinguishable from a new installation and loses this continuity guarantee.

The bridge implements SpringRoll's stateless JSON Streamable HTTP transport,
not an arbitrary third-party SSE server. Protocol messages alone go to stdout.
Errors use stderr, and credentials are never included in tool arguments.
