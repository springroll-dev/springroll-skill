---
name: get-started
description: Bring an AI prototype to a team workspace, verify the connection and resume a deployment or app task after signing in.
---

# Get started with SpringRoll

Call `springroll_context` once. If the host requests a connection, use its OAuth prompt. The member chooses their company workspace or a personal guest workspace and reviews the requested permissions. Return to this conversation after sign-in. Never request credentials in chat.

Name the workspace, role and granted capabilities. When returning to an interrupted task, check that this workspace matches the original one. Continue the read, or check an existing proposal with `springroll_operation` and its original operation ID. If the workspace differs, ask the member which workspace they intended before continuing. Switching workspaces uses the host's reconnect flow.

When a member already has a prototype, help them prepare a release in their company workspace. Explain who will own the app, where the release will run and which access decisions are still pending. Confirm the exact proposal before making a change.

For a first visit, offer the tasks returned in `starterTasks`. On older servers, offer to open an app from the App Portal. Use `springroll_panel` with view `apps` for the accessible catalog. Deployment inspection starts with `springroll_manageable_apps`. If the workspace is empty, explain how to share an app or prepare a first supported project, according to the member's permissions.

Use the SpringRoll deployment skill for changes. Present the exact preview and its governed review link. Only the member may grant additional permissions.
