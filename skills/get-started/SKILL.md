---
name: get-started
description: Deploy a project from the connected agent, verify the workspace and resume a deployment or app task after signing in.
---

# Get started with SpringRoll

Call `springroll_context` once. The local plugin opens a private guest workspace by default. If the host requests a connection, use its OAuth prompt. The member chooses their company workspace or a personal guest workspace and reviews the requested permissions. Return to this conversation after sign-in. Never request credentials in chat.

Name the workspace, role and granted capabilities. When returning to an interrupted task, check that this workspace matches the original one. Continue the read, or check an existing proposal with `springroll_status` and its original operation ID. If the workspace differs, ask the member which workspace they intended before continuing. To connect a team on request, use `springroll_switch_workspace` with action `connect` when available. Otherwise reconnect through the host.

If the client specifies OAuth scopes, check `springroll:read` for lookup and status, `springroll:write` to propose or cancel a share and `springroll:confirm` to submit after explicit approval. Deployment uses `springroll:deploy` separately. Only an administrator with `member:manage` and `springroll:admin` can send a new workspace invitation. Other owners can request one. Existing members and groups need no admin scope for sharing.

For a first deployment, suggest “Deploy this project with SpringRoll. If SpringRoll isn’t connected, follow https://springroll.dev/platform/deploy.md to help me set it up. Return the live link here.” Use the member’s own project. For team work, connect the intended team workspace before sending files. Guest projects stay in their original workspace. Use `localProject` only if the client advertises it. Hosted clients need a supported pushed revision or project files they can read. ChatGPT can also supply a native project attachment. If source is missing, ask for it or direct the member to the local plugin in their project.

Use `springroll_deploy_project` with one source and one stable idempotency key. If queued, check `springroll_status` with the operation ID, then the deployment ID. If interrupted, use `springroll_resume` to find the original receipt before retrying. If review is required, show the exact plan and wait for approval. Use `springroll_prepare_deploy` when the member asks for a plan first. Leave independent decisions to the assigned reviewer. At READY, identify the workspace, environment and release version. Return only the checked link for the current release in this conversation.

For a live team app, offer the owner “Let a colleague use this app.” Ask for their colleague’s work email if needed. Show the exact recipient and Can use for live access or Can edit app for private drafts before submitting any proposal. Follow the SpringRoll sharing instructions for confirmation or cancellation. Track independent review and check live access with `springroll_status` using the original operation ID. Access to a branch and company data are separate decisions.

For a first visit, offer the tasks returned in `starterTasks`. On older servers, offer to open an app from the App Portal. Use `springroll_panel` with view `apps` for the accessible catalog. Deployment inspection starts with `springroll_find_apps` with `view=manage`. If the workspace is empty, explain how to share an app or prepare a first supported project, according to the member's permissions.

Use the SpringRoll deployment skill for changes. For changes requiring review, present the exact preview in the conversation. Wait for explicit approval of that proposal. Only the member may grant additional permissions.
