# SpringRoll for ChatGPT, Claude Code and Codex

Turn an AI-built prototype into an internal app your team can use, manage and improve together.

Deploy your project in a company workspace, review changes and share it with colleagues through the App Portal. The plugin includes the SpringRoll skill, public HTTPS MCP connection and app-record templates.

## Install in Claude Code

Run these commands in your terminal. Each person connects their own SpringRoll workspace.

```sh
claude plugin marketplace add springroll-dev/springroll-skill
claude plugin install springroll@springroll-dev
claude plugin list
```

Start a new Claude Code session. Check for `springroll@springroll-dev` in the plugin list and `/springroll:springroll` in the session. Open `/mcp`, choose the SpringRoll plugin server and authenticate in your browser. For a team project, sign in with your existing member account and choose the workspace that owns the app. “Connect SpringRoll” on the guest screen opens a personal workspace.

> Which SpringRoll workspace is connected? Show my role and the apps I can open.

An empty App Portal can be a successful connection. Check the workspace name, then ask a teammate to share an app or prepare your first deployment. For an existing project, ask “What happened to the last deployment in Development? Give me the next step and the SpringRoll link.”

## Update or reconnect

```sh
claude plugin marketplace update springroll-dev
claude plugin update springroll@springroll-dev
claude plugin list
```

Start a fresh session to load the update. If you previously installed the standalone skill, the plugin command is `/springroll:springroll`. Keep your existing workspace and authenticate the new plugin connection. If sign-in expires or the workspace is wrong, use `/mcp` to reconnect the plugin server and choose your workspace again. A role restriction needs a workspace owner. Reconnecting alone cannot change your role.

## Connect in Claude chat

In Customize → Connectors, add a custom web connector named **SpringRoll** with the URL below. After Claude checks the URL, select **Sign in when needed** and **Use Claude’s published identity**. Choose **Add** and complete SpringRoll consent. In an organization, an owner may first need to enable it. Connect as yourself, enable SpringRoll in the conversation and try the workspace question above. The connector updates on the server. Reconnect when permissions change. [Claude setup and troubleshooting](https://springroll.dev/docs/claude-custom-connector)

```text
https://springroll.dev/api/mcp/chatgpt
```

Claude and Codex use this same endpoint for proposals. The separate `/api/mcp` endpoint serves general coding-agent tools. Clients that show text receive deployment status, next steps and authorized links. To make a change, review the exact proposal and follow the operation to its receipt. Check the resulting deployment before opening the app. Governance approvals go to the designated human reviewer.

## Request data or use a shared action

> Show the fields available to my order tracker in UAT and prepare a request for any missing order totals.

The member confirms submission of the request. A different authorized reviewer decides access. Check the current grant before using it. A wider field request pauses existing access during review.

> Show the approved actions for our shared spreadsheet. Read order 42, then prepare a change to its delivery status for my review.

Choose a published action and review the target record and changes. Before an update, read the single record by ID and use that version to prepare the change. Keep the returned operation ID if a provider response is interrupted.

Each permission is optional. Reconnect with the permissions you intend to use. Saved connections keep their existing scope.

| Permission | Capability |
| --- | --- |
| `springroll:read` | Discover available data products, managed app connections and current app permissions. |
| `springroll:connect` | Prepare and submit independently reviewed app requests, including requests in a deployment manifest. |
| `springroll:connector:read` | Discover shared actions and read approved fields. |
| `springroll:connector:write` | Propose creating a record. Updating a record also requires `springroll:connector:read`. Both changes require confirmation. |
| `springroll:confirm` | Submit an explicitly approved proposal from its original connection. Browser confirmation is also available. |

## Codex and standalone skills

```sh
npx skills add springroll-dev/springroll-skill --skill springroll
```

When installing only the skill, configure the proposal endpoint above separately. For an existing general MCP connection, use a distinct name for the proposal connection. [Client setup and recovery](https://springroll.dev/docs/api#mcp-setup)

The packaged skill includes an SDK and editable Next.js, Node, Docker, Redis and Cloudflare D1 templates. [App-record reference](skills/springroll/references/app-records.md)

Try a purchase approval in the fictional Purchase Desk example. Switch between the assigned reviewer and another teammate to see how record access changes. [Try the example](https://springroll.dev/examples/purchase-desk-team?utm_source=github&utm_medium=referral&utm_campaign=springroll_skill#request-access)

For a Development pilot with your existing app, give your coding agent the pilot prompt, name an owner and check the release and access results before inviting colleagues. [Run the pilot](https://springroll.dev/blog/vibe-coding-governance?utm_source=github&utm_medium=referral&utm_campaign=springroll_skill#purchase-desk-pilot)

SpringRoll generates this repository from the application release workflow. [Claude reviewer guide](CLAUDE-REVIEW.md) · [Support](https://springroll.dev/contact) · [Privacy](https://springroll.dev/privacy) · [Terms](https://springroll.dev/terms)
