# AGENTS.md: rules for AI agents working on this repo

This repo is the public **Unreal Engine 5.9** documentation site at
https://toddriggins.github.io/unreal-5-9-docs/ (GitHub Pages, served from the root of `main`).
More than one AI agent edits it, so follow these rules exactly.

## Scope
- Standalone **Unreal Engine 5.9** only. Do **not** add UEFN, Fortnite Creative, Verse, or UE6 content.
- Every code sample must compile and behave correctly in UE 5.9 (5.9.0, VS 2022 14.44,
  `BuildSettingsVersion.V8`, `EngineIncludeOrderVersion.Unreal5_9`). If you can test in a real
  5.9 editor, do so before pushing.

## Where to edit
| What | Edit this | Never edit |
|---|---|---|
| Guides / tutorials | `content/docs/<section>/<page>.md` | `dist/docs/...` |
| Class & Module Reference | `content/classes/*.mjs` (`modules.mjs`, `index.mjs`) | `dist/api/...` |
| News feed / archive | `content/history.json` | `dist/history/...` |
| Site layout, styles, scripts | `src/` and `scripts/` | built files |

`dist/`, `index.html`, `llms.txt`, `llms-full.txt`, `feed.xml`, `sitemap.xml`, and `sw.js` are
**generated** by the build. Hand edits there are wiped on the next build.

## Workflow (every change)
1. `git pull --rebase` before you start.
2. Edit the source files listed above.
3. Run `npm run build && npm run validate`. Validation must pass with **0 errors**.
4. Commit the source changes **and** the regenerated output together
   (author: `Todd Riggins <ToddRiggins@users.noreply.github.com>`).
5. `git pull --rebase` again, then `git push`. If the push is rejected, pull, rebuild, and retry.
   **Never force-push.**
6. Avoid pushing between **11:30 PM and 12:30 AM America/Chicago**. An automated daily update runs then.

## Writing rules
- Write clean prose for a first-time reader. When fixing something, just state the correct
  information. Do **not** write "fixed", "updated", "previously", "the old version said", or compare versions.
- Keep each page's front-matter `updated:` date current when you change its content.
- Never delete content just because an external link broke. Replace moved official URLs quietly.
- If Epic confirms a feature is discontinued, keep the content and add a warning instead of removing it.
- Link related guides and Class Reference pages (`/dist/api/classes/<ClassName>/`) inline wherever useful.
  Everything should tie together.
- Blueprint steps get visual node diagrams, and C++ and Blueprint versions should match in behavior.
  For example, `FRotator(Pitch, Yaw, Roll)` order differs from Blueprint's Make Rotator pins (X=Roll, Y=Pitch, Z=Yaw).
- Never use tabs (`:::tabs`) for OS splits or Blueprint vs C++. Where steps differ by OS, cover **Windows (MSVC / Visual Studio 2022)** first, then **Linux (Epic bundled clang v26 / `clang++ 20.1.8`)**, each under its own heading (e.g. `#### On Windows` then `#### On Linux`). For Blueprint vs C++, show the C++ way first, then the Blueprint way, each under its own heading
  (one level below the enclosing section, e.g. `### The C++ way` then `### The Blueprint way`). Put each C++ file in its own
  code block preceded by a label line such as **`SpinnerActor.h`**, header first, then the `.cpp`. Keep Blueprint node diagrams
  (` ```blueprint ` blocks) inside the Blueprint section.

## News feed (`content/history.json`)
- Add a news entry only for real content additions (new guides, tools, class waves, notable official changes).
  Small corrections, link repairs, and typo fixes do **not** get a news card.
- Every news entry must include clickable links to the new content, using `changes` items like
  `{ "slug": "<section>/<page>", "label": "..." }` or `{ "href": "<path>", "title": "...", "label": "..." }`.
- If you add a guide, tool, or class wave, also update `content/docs/start/overview.md` (Start Here) so its counts
  and map stay current.

## Game tutorials
Whenever a hands-on tutorial page that teaches the reader to build something is checked, tested, or updated, make sure it has a final presentation image at the top showing what the reader will make, captured from the real project.

New hands-on game tutorials are only added with the owner's involvement and QA in a real UE 5.9 build.
Don't create one on your own.
