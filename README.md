# SpringRoll for ChatGPT, Claude Code and Codex

Deploy from your coding agent and get a live link in the same conversation. [Connect your agent](https://springroll.dev/?utm_source=github&utm_medium=referral&utm_campaign=springroll_skill&utm_content=assistant#deploy) and open your project. For a team app, connect the team workspace before sending any source.

> Deploy this project with SpringRoll.

Enable **Deploy when I ask** while connecting. Eligible deployments start immediately. Ask for a plan first whenever you want a review. SpringRoll runs the build. Your agent follows it to READY and returns the checked link. Leave any independent approval to the assigned reviewer.

As the owner of a live team app, continue in that conversation.

> Let a colleague use this app.

Give their work email and review the app, team, recipient and **Can use** permission. With permission to confirm in chat, confirm the exact proposal there or cancel it. New live access goes to an independent reviewer. Ask the agent to check your colleague’s access after review.

For changes, choose **Can edit app** and invite the editor to a specific private branch. Save a version and compare it while the team uses the live release. Publish through the workspace release process. The App Portal link stays the same. SpringRoll Connect handles access to company data separately.

## Choose your workspace

If your client asks for OAuth scopes, use `springroll:read` for lookup and status and `springroll:deploy` for deployment. Sharing in chat also uses `springroll:write` for the proposal and `springroll:confirm` for submission after your approval. Only administrators who manage members need `springroll:admin` to send a new workspace invitation. Other owners can request an invitation. Sharing with existing members or groups requires no admin scope.

The local Codex and Claude Code plugins require Node 24 and start in a private guest workspace. A hosted client needs access to the source you intend to deploy.

When you have edits ready in the same folder, ask “Deploy this project with SpringRoll.” The local helper remembers which app you deployed on this connection. If you move the project or reconnect, identify the existing app before updating it.

After a guest deployment, ask “Open my app.” SpringRoll opens a private launch in your local browser. To keep your work, ask “Save my apps to my email” and verify the address privately. For a company project, ask “Connect my team workspace” **before** submitting source. Choose the team during browser sign-in. The plugin remembers that connection. Ask to return to the original workspace at any time. Switching keeps apps and ownership in place.

## Install in Codex

Install the SpringRoll local plugin in Codex or use the included helper from this checkout.

```sh
codex mcp add springroll -- node /absolute/path/to/springroll-skill/packages/guest-agent/bin.mjs mcp --client codex --allow-automatic-deploy
```

The flag lets a new guest profile start eligible builds on request, including direct Production releases. Omit it to require review. Existing profiles retain their original permission. Restart in your app’s folder. The local plugin can upload a selected directory directly, including edits you have yet to commit. Review files for secrets and add exclusions to `.springrollignore` before asking to deploy. [Local project and account details](https://github.com/springroll-dev/springroll-skill/blob/main/packages/guest-agent/README.md)

## Install in Claude Code

Run these commands in your terminal. Each person connects their own SpringRoll workspace.

```sh
claude plugin marketplace add springroll-dev/springroll-skill
claude plugin install springroll@springroll-dev
claude plugin list
```

Start a new Claude Code session. Check for `springroll@springroll-dev` in the plugin list and `/springroll:springroll` in the session. The plugin includes the local helper.

> Which SpringRoll workspace is connected? Show my role and the apps I can open.

An empty App Portal can be a successful connection. Check the workspace name, then ask a teammate to share an app or prepare your first deployment. For an existing project, ask “What happened to the last deployment in Development? Give me the next step and the SpringRoll link.”

## Update or reconnect

```sh
claude plugin marketplace update springroll-dev
claude plugin update springroll@springroll-dev
claude plugin list
```

Start a fresh session to load the update. Check the workspace name before deploying. If you previously connected through a browser, ask to reconnect that workspace. Select the original account during consent. Keep any previous guest profile until you verify which apps it owns. A workspace owner can change your role.

## Connect in Claude chat

In Customize → Connectors, add a custom web connector named **SpringRoll** with the URL below. After Claude checks the URL, select **Sign in when needed** and **Use Claude’s published identity**. Choose **Add** and complete SpringRoll consent. In an organization, an owner may first need to enable it. Connect as yourself, enable SpringRoll in the conversation and try the workspace question above. The connector updates on the server. Reconnect when permissions change. [Claude setup and troubleshooting](https://springroll.dev/docs/claude-custom-connector)

```text
https://springroll.dev/api/mcp
```

ChatGPT, Claude and Codex use the same endpoint. Clients that show text receive deployment status, next steps and authorized links. When review is required, check the exact proposal in chat and follow the operation to its receipt. Check the resulting deployment before opening the app. Governance approvals go to the designated human reviewer.

## Deploy from a browser

If you already have a ZIP, [open a guest workspace](https://springroll.dev/signin/guest?source=zip&utm_source=github&utm_medium=referral&utm_campaign=springroll_skill&utm_content=guest_zip) and upload the project without an email address. Keep this browser profile until you verify an email for recovery.

## Request data or use a shared action

> Show the fields available to my order tracker in UAT and prepare a request for any missing order totals.

The member confirms submission of the request. A different authorized reviewer decides access. Check the current grant before using it. A wider field request pauses existing access during review.

> Show the approved actions for our shared spreadsheet. Read order 42, then prepare a change to its delivery status for my review.

Choose a published action and review the target record and changes. Before an update, read the single record by ID and use that version to prepare the change. Keep the returned operation ID if a provider response is interrupted.

Each permission is optional. Reconnect with the permissions you intend to use. Saved connections keep their existing scope.

| Permission | Capability |
| --- | --- |
| `springroll:read` | Discover available data products, managed app connections and current app permissions. |
| `springroll:deploy` | Propose deployments and release changes. |
| `springroll:deploy:automatic` | Start eligible deployments on request. Requires deploy permission and explicit opt-in. |
| `springroll:write` | Prepare record changes, shares and collaboration requests. |
| `springroll:admin` | Inspect workspace settings and propose administrative changes your role permits. |
| `springroll:connect` | Prepare and submit independently reviewed app requests, including requests in a deployment manifest. |
| `springroll:connector:read` | Discover shared actions and read approved fields. |
| `springroll:connector:write` | Propose creating a record. Updating a record also requires `springroll:connector:read`. Both changes require confirmation. |
| `springroll:confirm` | Submit an explicitly approved proposal from its original connection. Browser confirmation is also available. |

## Codex and standalone skills

```sh
npx skills add springroll-dev/springroll-skill --skill springroll
```

The standalone skill provides guidance. A single SpringRoll connection supplies the tools. If you already installed the plugin, skip manual setup. For hosted access without a local helper, use browser OAuth.

```sh
codex mcp add springroll --url https://springroll.dev/api/mcp
codex mcp login springroll
```

Review the permissions in your browser. Start a new Codex session in your project and use the request above. [Client setup and recovery](https://springroll.dev/docs/api#mcp-setup)

The packaged skill includes an SDK and editable Next.js, Node, Docker, Redis and Cloudflare D1 templates. [App-record reference](skills/springroll/references/app-records.md)

SpringRoll generates this repository from the application release workflow. [Claude reviewer guide](https://github.com/springroll-dev/springroll-skill/blob/main/CLAUDE-REVIEW.md) · [Support](https://springroll.dev/contact) · [Privacy](https://springroll.dev/privacy) · [Terms](https://springroll.dev/terms)
