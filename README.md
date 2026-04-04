# FolderIQ

FolderIQ is a local-first browser app for exploring knowledge stored in folders you choose on your own device.

It is designed to run as a hosted web app over HTTPS while still reading local folders directly in the browser through the File System Access API. FolderIQ does not require a backend, sign-in flow, or shared database for the core experience.

## What FolderIQ Does

- Opens a user-selected local folder in the browser
- Builds a browsable file tree for supported content
- Renders markdown as a polished reading experience
- Shows sibling-aware `Folder Context` for selected files
- Surfaces `Recently Updated` items from the selected folder scope
- Supports in-app viewing for Phase 1 file types:
  - PDF
  - images
  - text/code/data files
  - CSV
- Falls back to a structured file detail view for unsupported formats

## Local-First Model

FolderIQ is intentionally local-first:

- Users explicitly choose which folder to open
- Files stay on the user's device
- FolderIQ reads local content directly in-browser
- FolderIQ does not upload file contents or rely on a backend for browsing

## Browser Support

FolderIQ is currently Chromium-first because it depends on the File System Access API.

- Supported now: Chrome, Edge
- Likely okay but not officially targeted: other Chromium browsers with `showDirectoryPicker`
- Not recommended: Safari, Firefox

Best experienced in Chrome or Edge.

## Tech Stack

- React
- TypeScript
- Vite
- Fluent UI React Components
- Zustand
- Vitest

## Local Development

### Install

```bash
npm install
```

### Start the dev server

```bash
npm run dev
```

### Other useful commands

```bash
npm run build
npm run lint
npm run test:run
```

## Production Build

FolderIQ builds as a static web app.

- Build command: `npm run build`
- Output directory: `dist/`

The production build is suitable for static HTTPS hosting.

## Vercel Deployment

FolderIQ is currently set up for Vercel deployment.

- Vercel config: [vercel.json](/Users/CorbyDixon/Development/FolderIQ/vercel.json)
- Build command: `npm run build`
- Output directory: `dist`

### Basic deploy flow

1. Import the repository into Vercel
2. Confirm Vercel detects it as a Vite project
3. Confirm the build command is `npm run build`
4. Confirm the output directory is `dist`
5. Deploy over HTTPS

HTTPS is required because FolderIQ relies on the browser File System Access API.

## Expected Hosted Behavior

On first run:

- The app shows onboarding and trust messaging
- The user clicks `Open Folder`
- The browser asks the user to choose a local folder
- FolderIQ reads the folder locally in-browser

Persisted folder restore behavior:

- FolderIQ checks current permission state on startup
- It restores a previously chosen folder only if permission is already granted
- It does not automatically request permission on load

## Project Notes

- The app does not currently depend on client-side route rewrites for deployment
- The bundle is acceptable for beta, though there is room for later code-splitting and performance work
- The app remains focused on a browser-hosted local overlay model rather than desktop packaging

## Internal Deployment Note

For the current hosted beta deployment checklist and smoke-test steps, see:

- [docs/2026-04-04-hosted-beta-deployment.md](/Users/CorbyDixon/Development/FolderIQ/docs/2026-04-04-hosted-beta-deployment.md)
