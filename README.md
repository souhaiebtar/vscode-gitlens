# GitLens Fork

Unofficial fork of the GitLens extension for Visual Studio Code, maintained at [souhaiebtar/vscode-gitlens](https://github.com/souhaiebtar/vscode-gitlens). This fork is not affiliated with, endorsed by, or connected to the original GitLens project or its authors.

[View this extension on Open VSX](https://open-vsx.org/extension/souhaiebtar/gitlens)

## Features

- **Current Line Blame** and **Status Bar Blame** annotations
- **Git CodeLens** showing authorship at the top of files and code blocks
- **Hovers** with commit details and line-change diffs
- **Gutter blame, changes, and heatmap** annotations
- **Side Bar views**: Commits, File History, Line History, Branches, Remotes, Stashes, Tags, Contributors, Search & Compare, Worktrees, Repositories, and Visual File History
- **Commit Details** page with file stats and diff navigation
- **Commit Graph** view
- **Git Command Palette** and **Interactive Rebase Editor**
- **Terminal Links** and remote provider integrations

## Local build

Requires Node.js 20+ and npm.

```bash
npm ci                # install dependencies from package-lock.json
npm run bundle        # build the extension and webviews (production mode)
npm run package       # build + package into a .vsix
```

`npm run package` writes the VSIX to the repository root, named `<name>-<version>.vsix` from `package.json` — currently `gitlens-12.2.2.vsix`.

To install it locally in VS Code:

```bash
code --install-extension ./gitlens-12.2.2.vsix
```

## Publish to Open VSX

This repository publishes to [Open VSX](https://open-vsx.org) under the publisher `souhaiebtar` (see `"publisher"` in `package.json`).

### One-time setup

1. Sign in at https://open-vsx.org and make sure the `souhaiebtar` namespace exists under your account.
2. Create an access token: Open VSX → User Settings → Access Tokens.
3. In this GitHub repository, add the token as a repository secret named `OVSX_PAT` (Settings → Secrets and variables → Actions → New repository secret).

### Option A — GitHub Actions

The workflow `.github/workflows/cd-openvsx.yml` builds the VSIX on a runner and publishes it using `secrets.OVSX_PAT`.

- **On release**: push a tag matching `v<version>` (for example `git tag v12.2.2 && git push origin v12.2.2`).
- **Manually**: GitHub → Actions → *Publish to Open VSX* → *Run workflow*.

The workflow also uploads the built VSIX as a workflow artifact (`gitlens-12.2.2.vsix`).

### Option B — Publish from your machine

```bash
npm run bundle
npm run package
npx ovsx publish ./gitlens-12.2.2.vsix -p <your-open-vsx-token>
```

Bump `"version"` in `package.json` before publishing a new release; Open VSX rejects a version that already exists.

> **Already published and removed?** Open VSX versions are immutable: an unpublished (removed) version keeps its identity reserved and cannot be republished with the same version number. Resolve it by bumping `"version"` in `package.json`, rebuilding, and publishing that new version. Purging an old version requires an Open VSX administrator.

## License

This repository contains both OSS-licensed and non-OSS-licensed files.

All files in or under any directory named "plus" fall under LICENSE.plus.

The remaining files fall under the MIT license.
