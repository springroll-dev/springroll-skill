# SpringRoll connector review

## Listing

**SpringRoll** · Development tools · Suggested slug `springroll`

Turn an AI-built prototype into an internal app your team can use, manage and improve together. Check the workspace, review a deployment and share a link through the App Portal.

Connect one SpringRoll workspace to Claude over MCP. Find an application your membership can open, check its release and environment, or inspect a failed deployment. Prepare a deployment or lifecycle change, review the exact proposal and track the confirmed operation. A policy approval goes to a human reviewer. Use the authorized App Portal link to open a ready application.

SpringRoll provides the HTTPS server and the App Portal. Each connection uses browser OAuth, one membership and the selected workspace. Read access and preparation scopes are separate. Agent submission additionally requires specific consent and explicit approval of the exact current proposal. The service checks the member's role and records the action.

| Listing field | Value |
| --- | --- |
| Submission route | Remote MCP connector in the [Claude developer portal](https://claude.ai/directory/manage) |
| Server | `https://springroll.dev/api/mcp/chatgpt` (Streamable HTTP) |
| Authentication | OAuth authorization code with PKCE. Public discovery, sign-in when a tool needs workspace access. Claude's published identity or dynamic registration. |
| Prerequisites | For team apps, an existing SpringRoll membership and permission to open or manage the app. A personal workspace can be created during consent. Organization owners may need to enable the connector in Claude. |
| Use cases and access | Read a workspace and its apps, diagnose a release, prepare a change, follow its receipt. Both read and write tools are available. Writes require the corresponding scope and workspace permission. |
| Data handling | First-party SpringRoll API. Tools read the selected workspace, app metadata, deployment diagnostics and explicitly requested app records. A prepared change stores its proposal. Confirmation and execution produce audit records. Optional Notion or Salesforce access depends on an organization's configured connection and grants. |
| Publisher and support | SpringRoll · https://springroll.dev · hello@springroll.dev |
| Allowed link origin | `https://springroll.dev` |
| Icon | `assets/icon.png` in the public distribution |
| Documentation | [Claude chat](https://springroll.dev/docs/claude-custom-connector) · [Claude Code](https://springroll.dev/docs/claude-code-mcp-servers) |
| Policies | [Privacy](https://springroll.dev/privacy) · [Terms](https://springroll.dev/terms) · [Support](https://springroll.dev/contact) |
| Claude Code distribution | [springroll-dev/springroll-skill](https://github.com/springroll-dev/springroll-skill), plugin `springroll@springroll-dev` |

## Reviewer walkthrough

1. Connect a disposable personal workspace or sign in to the designated review workspace. Ask “Which workspace am I in, what is my role and which apps can I open?” Check the workspace slug. An empty result can be correct.
2. In a workspace with a staged test app, ask “Show the last Development deployment. What happened and what should I do next?” Check the app, environment, status, observation time and authorized link. For a failure, inspect the diagnosis before taking action.
3. For a fresh guest workspace, use **App Portal → New app** to register a private project named Claude Review Staging. Leave the optional repository empty. Ask Claude to find that project and prepare a suspension. Review the target, effects, expiry and SpringRoll confirmation link. Only after the reviewer confirms that exact proposal, follow its operation. A queued operation is still pending. If the outcome is unresolved, read the same operation again. For deployment requests, open the result only once the deployment is ready.
4. Reconnect with read access and try preparing a change. Verify that the permission message explains how to reconnect. Switch workspaces and ask the first question again. Use text and returned links if a client lacks panel controls.

Send any requested reviewer invitations through the review team's private channel. Keep passwords, OAuth codes and tokens out of the listing.

## Client capabilities and validation

The [release validation record](claude-review/validation.md) documents the native client version, upgrade baseline, OAuth observations and Inspector results.

| Surface | Installation and authentication | Tools, interaction and fallback | Observed in this release |
| --- | --- | --- | --- |
| Claude Code terminal | Install `springroll@springroll-dev` from the public catalog. Sign in to Claude Code, then use `/mcp` to connect `plugin:springroll:springroll` to one SpringRoll workspace. | The `/springroll:springroll` skill and HTTPS server return structured results, text summaries and links for the App Portal and proposal review. | Fresh install, upgrade and OAuth passed. A real session identified a signed-out plugin, recovered after sign-in, listed apps and prepared a staging resume. After confirmation in SpringRoll, Claude Code verified the receipt and the project's return to DEV. |
| Claude web | Add the URL above as a custom connector and sign in to the selected workspace. | Read apps and deployments, review proposals and follow operations. The App Portal card shows the workspace and a link. Text and links also work without a card. | Claude synced 42 tools, rendered the App Portal and verified the completed suspension of a private test project. Revoking the grant prompted reconnection. A read-only grant restored workspace reads. |
| Claude Desktop | Use the custom connector setup for your Claude account. | The host determines available panel controls. Use text and authorized links when needed. | Desktop was outside this validation run. |
| Claude mobile | A connection can depend on the account, plan and client. | Use the workspace's authorized App Portal links when available. | Mobile was outside the tested clients. No mobile-specific interactive capability is claimed. |

## Demonstration workspace and listing images

The disposable Northwind Industries fixture contains **Team Directory**, a ready Production deployment and a member with management access. SpringRoll served the results below from its own application and Postgres. The browser host rendered the returned MCP App resource. The deployment provider was simulated. These are cropped SpringRoll responses in a protocol host.

| Prompt to pair with the image | Response |
| --- | --- |
| Which apps can I open in Northwind Industries? | [App Portal results](claude-review/apps.png) |
| Is the Production deployment of Team Directory ready, and where can I open it? | [Deployment status](claude-review/deployment.png) |
| Prepare to suspend Team Directory for a maintenance window. Show the effects so I can review them. | [Unconfirmed proposal](claude-review/proposal.png) |

The three PNGs are 1,120 pixels wide. The earlier [app list](claude-review/apps-before.png) uses the same tool result and a saved pre-change panel. Compare the [earlier consent screen](claude-review/consent-before.png) with the [updated team sign-in and return instructions](claude-review/consent-after.png). Each browser journey used a disposable client.

For a hosted review, the publisher can invite the assigned reviewer privately into a dedicated demo workspace, give them management access to its disposable application and supply its workspace name. The local Northwind fixture and its development sign-in are available to maintainers. Localhost is unsuitable as a remote review URL.

## Publisher handoff

1. Open the publisher organization's developer portal and first check its existing submissions. Edit the matching SpringRoll connector if present. Otherwise choose **Submit new → MCP connector**, then enter the HTTPS endpoint above.
2. Sync the tools and review their titles and read/write annotations. Copy the listing fields, three prompt/image pairs, use cases and authentication method above. Select **Required when the server asks**. Use the SpringRoll icon from the package and supply the organization's monitored review contact.
3. Verify the custom connector inside the publisher's Claude account and complete the tool tests requested by the portal. Check whether the workspace uses optional provider connections before claiming those paths. The publisher must confirm the business-specific data declarations (including personal health data and sponsored content) and the seven directory policy acknowledgements.
4. Submit, save the submission identifier and status, and monitor the publisher dashboard. A published code package and a custom connector can both be usable before directory approval. [Anthropic submission guide](https://claude.com/docs/connectors/building/submission) · [Publisher dashboard](https://claude.ai/directory/manage)

