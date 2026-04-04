# FolderIQ Hosted Beta Deployment Note

## Deployment Summary

FolderIQ is ready to deploy to Vercel as a static HTTPS web app.

- Build command: `npm run build`
- Build output: `dist/`
- Hosting model: Vercel-hosted static single-page app
- Browser model: Chromium-first local folder access
- HTTPS is required because FolderIQ uses the File System Access API

## Hosting Notes

FolderIQ does not use client-side URL routing today, so no special SPA rewrite rule is required for the first beta.

Vercel configuration is defined in [vercel.json](/Users/CorbyDixon/Development/FolderIQ/vercel.json).

Recommended Vercel characteristics:

- Build with `npm run build`
- Publish the `dist/` directory
- Use HTTPS only
- Preserve the root path `/`
- Do not add auth, proxying, or backend requirements for the beta

## Supported Browsers

- Supported now: Chrome, Edge
- Likely okay but not officially targeted: other Chromium browsers with `showDirectoryPicker`
- Not recommended: Safari, Firefox

FolderIQ should be presented as best experienced in Chrome or Edge.

## Expected First-Run Behavior

On first open:

- The user sees FolderIQ onboarding and trust messaging
- The user clicks `Open Folder`
- The browser asks the user to choose a local folder
- FolderIQ reads the selected folder locally in-browser
- No files are uploaded by FolderIQ

If the user cancels folder selection:

- The app stays in a safe empty state
- A subtle informational notice explains that folder selection was canceled

If a previously saved folder handle exists:

- FolderIQ checks current permission state
- FolderIQ restores the folder only if permission is already granted
- FolderIQ does not automatically prompt for permission on startup
- If permission is no longer granted, the app shows a re-open prompt

## Vercel Deploy Steps

1. Install dependencies with `npm install`
2. Import the repository into Vercel
3. Confirm Vercel detects the project as a Vite app
4. Confirm build command is `npm run build`
5. Confirm output directory is `dist`
6. Deploy to a preview or production environment over HTTPS
7. Open the hosted URL in Chrome or Edge
8. Validate the smoke-test checklist below

## Smoke-Test Checklist

### Core App

- Confirm the browser tab title is `FolderIQ`
- Confirm the favicon loads
- Confirm the hosted app is served over HTTPS
- Confirm onboarding copy appears before any folder is opened
- Confirm the trust/privacy message says files stay local

### Folder Access

- Click `Open Folder` and choose a local folder
- Confirm the tree loads successfully
- Refresh the page and confirm persisted restore works when permission is still granted
- Revoke or deny permission and confirm the re-open prompt appears instead of an automatic permission request
- Cancel folder selection and confirm the app stays in a clear safe state with a subtle notice

### Main Product Flows

- Confirm markdown viewing works
- Confirm Folder Context renders when expected
- Confirm `Recently Updated` appears for the active folder scope
- Confirm PDF/image/text/CSV Phase 1 viewers work
- Confirm unsupported file types show the fallback detail message

### Error States

- Confirm unsupported browser messaging is intentional
- Confirm folder read failure UI is visible and actionable
- Confirm the app still feels coherent with no folder selected

## Current Verification Status

Most recent checks completed locally:

- `npm run build` passed
- Production output includes the correct title, favicon reference, and metadata
- Vercel deployment settings are explicitly defined in `vercel.json`

## Known Beta Notes

- The production bundle is still fairly large; acceptable for beta, but worth optimizing later
- The app remains Chromium-first due to browser file system API requirements
