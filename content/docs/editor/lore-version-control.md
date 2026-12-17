---
title: "Lore Version Control & Workflow"
description: "An introduction to Lore, Epic's open-source version control system, and the experimental Unreal Engine 5.9 plugin: concepts, setup, agent automation, and limitations."
section: editor
order: 7
level: Intermediate
tags: [lore, version-control, source-control, experimental]
updated: "2026-12-17"
badge: "Experimental"
official:
  - title: "Lore Version Control in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/lore-version-control-in-unreal-engine?application_version=5.9"
  - title: "Lore"
    url: "https://lore.org/"
---

Lore is Epic's open-source version control system, previously used inside Unreal Editor for Fortnite (UEFN) as Unreal Revision Control. Unreal Engine 5.9 introduces the **Lore plugin (Experimental)**, connecting the editor to a local or self-hosted Lore server so teams can track, submit, and branch changes in-editor. Python and Unreal MCP integration lets scripts and AI agents drive source control too.

Lore is MIT-licensed, runs on Windows, macOS (ARM64), and Linux, and remains a pre-1.0 (0.x) release. Treat the 5.9 plugin as an evaluation tool, not a production replacement.

![Lore logo](media/release-02.png "Lore is Epic's open-source, content-addressed version control system for code and large binary assets.")

## What Lore Is

Lore is a centralized, content-addressed version control system for projects mixing source code with large binary assets:

- Repository state uses Merkle trees and an immutable revision chain; files are stored as reusable chunks with fragment-level deduplication.
- Sparse workspaces hydrate on demand, branches are lightweight mutable references, and stage/commit/branch/diff work offline; the server is the system of record.
- Tooling includes the Lore CLI, Lore Server, Lore Desktop, a VS Code plugin, and SDKs for C/C++, C#, Rust, Go, Python, and JavaScript.

The 5.9 plugin lives at `Engine\Plugins\Experimental\LoreSourceControl` (modules `LoreSourceControl` and `LoreSourceControlSlate`; dependencies include `LoreCore`, `SQLiteCore`, and `AssetManagerEditor`). It is experimental but enabled by default in the 5.9 plugin manifest.

## Lore vs Perforce vs Git

| Criterion | Lore | Perforce | Git (+ LFS) |
|---|---|---|---|
| Model | Centralized, content-addressed Merkle tree, immutable revisions | Centralized file server with changelists/streams | Distributed graph plus LFS |
| Large binaries | Chunked storage, dedup, sparse hydration | Strong binary handling; server round trips | LFS pointers; second-class binaries |
| Branching | Lightweight branches, fast switching | Stream/branch mappings; heavier setup | Cheap local branches |
| Locking | Advisory today; enforced scalable locking on roadmap | Mature enforced locks | Limited/advisory locks |
| Offline work | Stage, commit, branch, diff offline | Mostly server-dependent | Fully offline |
| Ecosystem | New; UE 5.9 plugin, Desktop, VS Code | Mature admin, CI, studio tooling | Ubiquitous CI and hosting |
| Best fit | Pilots on binary-heavy UE projects wanting Epic-native agent workflows | Studios needing enforced locks and mature admin | Code-centric teams with modest binaries |

Choose Lore for a binary-first, Epic-maintained system with built-in agent integration when you can tolerate pre-1.0 churn; Perforce when enforced locks and mature administration are hard requirements; Git when code review, hosting, and CI ecosystem matter most.

## Setup Workflow

The official 5.9 page "Lore Version Control in Unreal Engine" is currently a short pointer to [Lore.org](https://lore.org). The steps below combine the 5.9 release notes with Lore's "Getting started with Lore for Unreal Editor" tutorial (written during the 5.9 preview period); verify command and UI details against the current Lore documentation for your Lore version.

:::steps
1. **Enable the Lore plugin.** Open **Edit > Plugins**, enable **Lore**, and restart the editor if Lore does not appear in the Revision Control provider list.
2. **Install the Lore CLI and server.** Follow Lore's install guide, start a local or self-hosted server, and check `http://127.0.0.1:41339/health_check` for `200 OK`. Keep server config, certificates, and store outside the Unreal project.
3. **Create the repository beside `.uproject`.** From the project folder:
   ```bash
   lore --identity alice repository create lore://127.0.0.1:41337/MyProject
   ```
   Use `lore clone` for an existing remote repository. Lore creates a `.lore` directory beside the `.uproject` file.
4. **Choose tracked files with `.loreignore`.** Create `.loreignore` at the project root (not ending in `.txt`):
   ```text
   *
   !*/
   !/Content/**/*.uasset
   !/Content/**/*.umap
   !/Config/**/*.ini
   !/Source/**
   !*.uproject
   !.loreignore

   /Binaries/
   /DerivedDataCache/
   /Intermediate/
   /Saved/
   ```
   Stage, review, commit, and push the initial revision:
   ```bash
   lore stage --scan .
   lore status
   lore commit "Initial project revision"
   lore push
   ```
5. **Connect Unreal Editor.** Click **Revision Control** in the bottom-right corner, choose **Connect to Revision Control…**, set **Provider** to **Lore**, review the settings, and click **Accept Settings**.
6. **Run a first check-in.** Create and save a test asset, use **Check In Changes** with a description, check the asset out, edit and save it, and submit a second change. Open **Branch History** to confirm both revisions. The editor should report **All Saved** and **At Latest**.
:::

For local single-user development, Lore's tutorial uses `trust_unsigned_identity = true` with all listeners bound to `127.0.0.1`. That lets any local process claim any identity; never use it on a shared server. Team servers need persistent storage, TLS, and authentication (Lore supports OpenID Connect), reachable on port 41337 (QUIC/gRPC) with HTTP on 41339.

## Agent-Driven Source Control

The Unreal MCP server exposes Lore operations to agents connected to the editor. With Lore connected, an agent can:

- Check connection/repository status and inspect file states and pending assets.
- Check out files and mark additions or deletions.
- Validate and submit pending changes.
- Browse history and submission details, load historical asset versions, and download file revisions.
- Sync, revert local changes, resolve conflicts, and restore an earlier revision.
- List, create, switch, push, merge, delete, and restore branches.

A typical prompt is: *"Check that Lore is connected, then show the status and revision history for `Content/Materials/M_LoreTest`."* An MCP submission includes **all** files eligible for check-in through the editor, so review pending changes first. Python integration exists for automation, though the release notes do not name specific Python classes.

:::experimental
Lore in Unreal Engine 5.9 is Experimental. Epic's release notes direct readers to Lore.org for the product and to Lore's documentation for editor onboarding. Expect rough edges, and keep an existing Git or Perforce repository as a fallback while evaluating.
:::

## Limitations & Practical Notes

- **Pre-1.0 maturity.** Lore is 0.x; APIs and protocols may change before 1.0. Committed data is designed to stay readable, but Epic does not recommend replacing studio version control overnight.
- **Locking is advisory.** Basic locks signal intent but do not block another user from editing and pushing a locked binary asset; enforced scalable locking is on the roadmap.
- **One stage per working tree.** The community Perforce-to-Lore write-up notes that multiple pending changelists and shelving are unavailable; use separate clones over a shared store as a workaround.
- **Ignore rules are strict.** Use one `.loreignore` at the repository root; nested files are unsupported, one invalid line can break commands, and ignore rules only affect newly added files—tracked files stay tracked.
- **Local demo servers are ephemeral.** A zero-config local server uses a temporary certificate and store; configure durable storage before relying on it.

:::missing Can't find information
The official 5.9 documentation page for Lore is only a pointer to Lore.org, so exact in-editor preference labels for Lore auto-checkout/auto-backup, the specific Python API classes for Lore automation, and the minimum Lore CLI/server version matched to the 5.9 plugin are not documented in the retrieved official Unreal Engine pages.
:::

## Where to Go Next

- [Release Notes Digest](doc:release/release-notes) — Lore's 5.9 entry and related source-control tooling.
- [Unreal Assistant & Unreal MCP](doc:editor/unreal-assistant-mcp) — connect an agent that can drive Lore through MCP.
- [Editor Automation with Python](doc:editor/python-scripting) — script editor and source-control workflows.
- [Lore.org](https://lore.org/) and the [Lore documentation](https://epicgames.github.io/lore/) — CLI, server deployment, and client guides.
