# SpringRoll for Claude

## Directory listing

**One-liner**

Deploy a project from Claude, get the live link in the same conversation and share the app with your team.

**Description**

“Deploy this project with SpringRoll. If SpringRoll isn’t connected, follow https://springroll.dev/platform/deploy.md to help me set it up. Return the live link here.” Choose the workspace that should own the app. Give Claude a supported HTTPS repository and the exact revision you pushed, or supply a small project as text files. For a local folder, use the SpringRoll plugin in Claude Code.

Eligible builds start when you ask. Direct releases go to Production. Staged releases start in Development. Ask for a plan first to review the target and changes. SpringRoll follows your workspace’s release process, including any independent approval by an assigned reviewer.

Follow the build in Claude. When the build reaches READY, check the workspace, environment and version. Claude returns the verified App Portal link when you have access. If the build fails, ask what went wrong and what to fix.

In a team workspace, choose **Can use** for the live app or **Can edit app** for private drafts. Invite a colleague to a specific branch to compare changes while the team uses the live version. New live access needs independent review. Sending a link alone grants no access.

| Field | Value |
| --- | --- |
| Name and author | SpringRoll |
| Company and website | M Intelligence · [SpringRoll](https://springroll.dev) |
| Category | Development tools |
| Directory page | [SpringRoll for Claude](https://claude.ai/directory/springroll) |
| Remote MCP server | `https://springroll.dev/api/mcp` over Streamable HTTP |
| Documentation | [Connect Claude](https://springroll.dev/docs/claude-custom-connector) |
| Claude Code setup | [Install, verify and update the local plugin](https://springroll.dev/docs/claude-code-mcp-servers) |
| Support | [hello@springroll.dev](mailto:hello@springroll.dev) · [Contact](https://springroll.dev/contact) |
| Policies | [Privacy](https://springroll.dev/privacy) · [Terms](https://springroll.dev/terms) |
| Icon | `assets/icon.png` in the [SpringRoll distribution](https://github.com/springroll-dev/springroll-skill) |
| Allowed link origin | `https://springroll.dev` |
| Use cases | Deploy an app, diagnose a build, review a release and share access with teammates. |
| Prerequisites | Choose a personal guest workspace during consent or sign in as a member of the intended team. Team deployments require permission to deploy there. Claude organization settings may limit connector access. |
| Permissions summary | Read and write. Claude can check authorized apps, source, releases and records. Deployment access starts eligible builds on request. Submitting a reviewed proposal in chat requires separate permission and explicit approval. Your role and workspace policies still apply. |

## Connecting and handling data

If the directory connection fails, add `https://springroll.dev/api/mcp` as a custom connector under **Connectors**. Choose OAuth and Claude’s published identity when offered. SpringRoll also supports dynamic client registration. Discovery is public. Tool calls require browser authorization with PKCE. Each connection acts as one member in one workspace. Check the workspace before sending source. The remote server cannot read your local folder. Guest projects stay in their guest workspace.

The connector uses SpringRoll’s own API to process supplied source and tool inputs, store proposals and record actions in the workspace audit trail. Deployment can send a build to a managed hosting provider. Linked Notion and Salesforce accounts and shared actions such as Google Sheets use separate connections and grants. Sharing an app does not grant access to those data sources.

## Reviewer walkthrough

Use a dedicated hosted workspace with sample data and the **Staged** release workflow. Start as an **App Creator** with `springroll:read` and `springroll:deploy`. Use that same connection for deployment requests and plans. For sharing, seed a live Team Directory app with a support contact, an **App Owner** and a test member named Avery Chen without live access. Keep credentials, private sign-in links and customer data out of chat.

| Ask Claude | Check the result |
| --- | --- |
| “Which SpringRoll workspace am I in? Show my role, the apps I can open and the projects I can manage.” | Check the workspace slug and role. Open and managed lists can differ. An empty list is valid. |
| “Deploy a new app called Claude Sample with an index.html file containing `<h1>Claude Sample</h1>`.” | Use `springroll_deploy_project`. Check that one eligible Development build queues on the first request. Follow the operation and deployment to READY. |
| “Plan a Development deployment for a new app called Claude Review. Its only file is index.html containing `<h1>Claude Review</h1>`. Show the plan and wait.” | Check the source, target, effects and expiry. No build starts. Stop if the target is Production. To test a build, confirm only this disposable Development plan in SpringRoll. |
| “Check that operation. If it started a build, follow it to READY and show the workspace, environment, version and any authorized link.” | Check `springroll_status` with the operation ID and then the deployment ID. Wait for the deployment itself to reach READY. Label a Development preview clearly. |
| “Prepare Can use access to Team Directory for existing member Avery Chen. Show me the effects and wait.” | Use the owner connection with `springroll:read` and `springroll:write`. Check the recipient and permission. Leave the proposal unconfirmed. No invitation or access change should occur. |

In-chat confirmation requires the original action permission and `springroll:confirm` on the connection that prepared the proposal. After explicit approval of the exact visible proposal, submit its operation ID, fingerprint and approval note once. Review hidden details privately in SpringRoll. Changed or expired proposals need fresh review. If a response is lost, look up the original operation before retrying.

Revoke the disposable connection in **Agent connections**. Reconnect to the same team with read access only. Repeat the first two prompts with a fresh project name. Reads should work and deployment preparation should be unavailable. Verify that the test project has no unintended release or access changes.

## Example responses and validation

A protocol test host rendered these Northwind Industries responses using local SpringRoll, a Postgres fixture and a simulated provider. Each PNG is cropped to the response and is 1,120 pixels wide. To reproduce the suspension example, use a disposable workspace and a test administrator with `app:suspend`. Leave it unconfirmed.

| Prompt | Response |
| --- | --- |
| “Is Team Directory ready in Production? Which version is running and where can I open it?” | [Deployment status](claude-review/deployment.png) |
| “Which apps can I open in Northwind Industries?” | [App Portal results](claude-review/apps.png) |
| “Prepare to suspend Team Directory for a maintenance window. Show the effects and wait.” | [Unconfirmed proposal](claude-review/proposal.png) |

The [11–12 December 2026 validation record](claude-review/validation.md) covers an earlier HTTP plugin and 42 hosted tools. Claude web rendered the portal, verified a confirmed lifecycle change and recovered after revocation. Claude Code tested installation, upgrade and OAuth with that earlier package. Compare the [earlier portal](claude-review/apps-before.png), [earlier consent](claude-review/consent-before.png) and [revised consent](claude-review/consent-after.png).

On 19 December 2026, public `tools/list` discovery returned 77 tools with titles and annotations, including 40 marked read-only. Discovery verifies metadata only. Exercise the current catalog in MCP Inspector and Claude with isolated fixtures. Recheck the response images against current native rendering. Use text and authorized links if a card is unavailable.

Claude Desktop and mobile still need native validation. The separate Claude Code plugin uses Node 24 over stdio and starts in a private guest workspace. Verify that installation separately. Ask “Connect my team workspace” before uploading team source, then “Deploy this project with SpringRoll. If SpringRoll isn’t connected, follow https://springroll.dev/platform/deploy.md to help me set it up. Return the live link here.”

[Anthropic submission guide](https://claude.com/docs/connectors/building/submission) · [Connector review checklist](https://claude.com/docs/connectors/building/review-criteria) · [Directory policy](https://support.claude.com/en/articles/13145358-anthropic-software-directory-policy)

