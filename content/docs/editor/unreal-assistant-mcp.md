---
title: "Unreal Assistant & Unreal MCP"
description: "Connect AI agents to Unreal Editor 5.9: use the Unreal Assistant panel with Claude Code, Codex, Cursor, OpenCode, or Antigravity, and drive the editor through the Unreal MCP server."
section: editor
order: 5
level: Intermediate
tags: [ai, mcp, unreal-assistant, automation, experimental]
updated: "2026-12-29"
badge: "Experimental · 5.9"
official:
  - title: "Unreal MCP in Unreal Editor"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-mcp-in-unreal-editor?application_version=5.9"
  - title: "Run External AI Agents in the Unreal Assistant Panel"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/run-external-ai-agents-in-the-unreal-assistant-panel-in-unreal-engine?application_version=5.9"
  - title: "AI Features, Tools, and Plugins in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/ai-features-tools-and-plugins-in-unreal-engine?application_version=5.9"
  - title: "Using Python with AI Agents in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/using-python-with-ai-agents-in-unreal-engine?application_version=5.9"
  - title: "Working with PCG and LLMs Using Unreal MCP"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/working-with-pcg-and-llms-using-unreal-mcp-in-unreal-engine?application_version=5.9"
---

Unreal Engine 5.9 brings AI agents into the editor through two features: **Unreal Assistant**, the chat panel hosting an agent inside the editor, and **Unreal MCP**, the Model Context Protocol server exposing editor toolsets to compatible clients. Both are Experimental; APIs and data formats can change.

Unreal Assistant (formerly the Epic Developer Assistant) works with Claude Code, Codex, Cursor, OpenCode, Antigravity, or a custom ACP agent under your own account, or with the built-in Unreal Assistant service. Unreal MCP is the server beneath it: it auto-starts with the editor, keeps sessions connected across restarts, and lets agents inspect the scene, take viewport screenshots, edit assets and Blueprints, render, profile, test gameplay, and build levels using the editor's own operations.

## Assistant vs MCP

| | Unreal Assistant | Unreal MCP |
| --- | --- | --- |
| What it is | Editor panel and chat for the Assistant service or an external agent. | MCP server embedded in the editor process. |
| Interface | Agent selector, agent-specific prompt bar, expandable **Required Actions**. | Local HTTP endpoint `http://127.0.0.1:8000/mcp` for Claude Code, Codex, Cursor, Gemini CLI, VS Code with Copilot, MCP Inspector. |
| What the agent gets | Scene context, viewport screenshots, editor state; deep links jump to the Material or Blueprint nodes it edited; UMG/MVVM/Common UI toolsets. | Registered toolsets: actors, levels, Blueprints, materials, MetaSounds, PCG, Niagara, Sequencer, rendering, profiling, tests, source control, and more. |
| Setup | Window > Unreal Assistant; select and approve an external agent. | Enable plugins, check auto-start, generate a client config or use the Assistant panel. |

The panel supports Claude Code, Codex, Cursor, OpenCode, Antigravity, and custom Agent Client Protocol (ACP) agents, each with its own chat history. External-agent mode is off by default; capabilities vary by harness. The panel connects the agent to Unreal MCP automatically, so no config file is needed; agents edit project files with their own file tools.

## Setting up Unreal MCP

Unreal MCP is enabled by default. In **Edit > Plugins**, keep **Unreal MCP** enabled and enable **All Toolsets** (or the toolsets you need); both rely on **Toolset Registry**, enabled automatically. Then in **Edit > Editor Preferences > Agentic Workflows > Model Context Protocol**, confirm **Auto Start Server** is on. The server binds to `http://127.0.0.1:8000/mcp`; port and path are editable there. Optional **Instructions** (per-user in Editor Preferences, or project-wide in Project Settings, stored in `DefaultGame.ini`) reach clients on reconnect.

To start on demand, disable Auto Start and run `ModelContextProtocol.StartServer 8000` (`ModelContextProtocol.StopServer` closes sessions). Commandlets need `-ModelContextProtocolStartServer`; an editor launched by an agent should pass `-ModelContextProtocolPort=<port>` to avoid collisions.

### Connecting from a terminal or IDE

1. Under **MCP Client**, choose a client (default Claude Code) and click **Generate Client Config**, or run `ModelContextProtocol.GenerateClientConfig <Client>` (`ClaudeCode`, `Cursor`, `VSCode`, `Gemini`, `Codex`, or `All`).
2. The `.mcp.json` lands in the project root for installed builds or the engine root for source builds:

```json
{ "mcpServers": { "unreal-mcp": { "type": "http", "url": "http://127.0.0.1:8000/mcp" } } }
```

3. Regenerating merges JSON configs and updates the `unreal-mcp` URL. The Codex TOML config is write-once: if `.codex/config.toml` exists, the plugin logs an error; edit `[mcp_servers.unreal-mcp]` by hand.
4. Start your agent after the editor and server are up. Optionally add startup commands in the **Terminal** plugin: `set TERM=xterm-256color`, `cd` to the config folder, then launch the agent.

### Running an external agent in the Assistant panel

Prerequisites: Assistant and MCP enabled, All Toolsets (or needed toolsets) enabled, the server running, Node.js for npm adapters, and your agent CLI installed and signed in.

| Agent | Editor runs | Install |
| --- | --- | --- |
| Claude Code | `claude-agent-acp` | `npm install -g @agentclientprotocol/claude-agent-acp` |
| Codex | `codex-acp` | `npm install -g @agentclientprotocol/codex-acp` |
| Cursor | `agent acp` | Install the Cursor CLI |
| OpenCode | `opencode acp` | Install OpenCode 2 (`npm install -g @opencode/cli`); OpenCode 1.0.0 or later also works |
| Antigravity | `agy acp` | Install the Antigravity CLI |
| Custom | Your command | Your own ACP agent |

Open **Window > Unreal Assistant** (or click **Assistant** on the status bar). In **Editor Preferences > General > Unreal Assistant > External Agent**, choose your agent and enable **Use External Agent**; **External Agent Status** should show the adapter path. For Custom, never put credentials in the command or arguments — they appear in the panel and log; use environment variables or the agent's config. Click **Allow** on the first approval prompt; approvals are saved per user, project, and command line. If the adapter is missing, restart the editor after installing (on Windows, try the full `.cmd` path under Custom). The Agent selector switches the prompt bar to that agent's permission, model, and reasoning controls; **Required Actions** lists MCP tool calls.

Epic notes that the npm adapters (`@agentclientprotocol/claude-agent-acp` and `@agentclientprotocol/codex-acp`) are published by the Agent Client Protocol project, not by Epic Games; packages with the same names but without the `@agentclientprotocol/` scope come from other publishers. The panel uses whatever model your agent is set up with, and Epic has not tested local models in the panel. To sign in, use your agent's own CLI if you have not already: `claude-agent-acp --cli auth login` (Claude Code), `codex-acp cli login` (Codex), `agent login` (Cursor), `opencode auth login` (OpenCode), or `agy acp --login` (Antigravity). On Windows, install and sign in as the Windows account that runs the editor, in a terminal that is not elevated as another account; on macOS, start the editor from Terminal so it can find the adapter and Node.js on your `PATH`.

If the OpenCode choice cannot find your install because it uses a different program name, select **Custom**, enter the full path as **Custom Agent Command**, and enter `acp` as **Custom Agent Arguments**. A Custom agent must be a program that speaks ACP on standard input and output, which often needs an argument, for example `gemini --acp` for Gemini CLI or `copilot --acp` for GitHub Copilot CLI. If Antigravity exits as soon as you send a message, run `agy acp --help`; if `agy` does not know the `acp` command, update the Antigravity CLI. If OpenCode reports `Configuration is invalid` or `Database is not empty and has no session table`, update to OpenCode 2.

If the panel shows **"The agent did not answer within 120 seconds."**, check that the command shown in **External Agent Status** under **Editor Preferences** starts an ACP adapter, such as `claude-agent-acp`. If your Custom agent starts through `npx`, its first start downloads the package and can take more than a minute. Run the command once in a terminal, or install the package with `npm install -g` and enter the installed program. See [Epic's external agent guide](https://dev.epicgames.com/documentation/en-us/unreal-engine/run-external-ai-agents-in-the-unreal-assistant-panel-in-unreal-engine?application_version=5.9).

To remove an approval or see the approval prompt again, delete the agent's entry from the approvals list and restart the editor: on Windows the approvals are in the registry under `HKCU\Software\Epic Games\Unreal Engine\AIAssistant\ApprovedAgentCommands`; on macOS they are in `~/Library/Application Support/Epic/Epic Games/KeyValueStore.ini`, in the `[Unreal Engine/AIAssistant/ApprovedAgentCommands]` section.

## Toolsets and what agents can do

Unreal MCP gets tools from the **Toolset Registry**. A toolset implements `IToolsetProvider` — usually via `UToolsetDefinition` (C++) or `unreal.ToolsetDefinition` (Python) — or is an editor subsystem or Blueprint function library with tagged functions. Each tool is wrapped as an MCP tool for every connected client.

- **Production toolsets (5.9):** source control, World setup via World Partition and Data Layers, Game Features, Input, Navigation, MetaSounds, texture graphs, media, and editor data storage.
- **Rendering, profiling, debugging, testing, levels:** render scenes, view screenshots, debug, and test gameplay. **PerfToolset** maps CPU and GPU profiler telemetry onto project assets; a separate **Unreal Insights MCP** server drives traces and keeps loaded traces across reconnects.
- **UI:** build and debug UMG, MVVM, and Common UI — widget trees, view-model bindings, animations, focus and input routing. `WidgetFinder` mirrors the widget tree into a queryable store.
- **Lore and Fab:** the Lore plugin's Python/MCP integration manages project changes (see [Lore Version Control & Workflow](doc:editor/lore-version-control)); the experimental Fab Agent API and toolset search the catalog and your library and download free or purchased assets, with license acceptance part of the flow.

By default **tool search** keeps `tools/list` small: clients get four meta-tools — `list_toolsets`, `describe_toolsets`, `describe_tools`, `call_tool` — and fetch schemas on demand. Engine toolsets provide no MCP Resources, and Prompts are unsupported. Add tools by deriving a Python or C++ toolset (`AICallable`, `AIAccessMode`, `AIRuntimeCallable` for cooked builds) and running `ModelContextProtocol.RefreshTools`; adding a `UFUNCTION` needs an editor restart.

## Workflow example: plan, approve, build, verify

1. **Write the brief and rules in files the agent reads** (such as `CLAUDE.md` and `TASK_PLAN.md`): scope, folder rules, units, "ask before changing anything."
2. **Run a read-only check.** Ask for the open level, actor counts by type, the GameMode, and available toolsets, with no changes. If it cannot name your level, the connection is broken.
3. **Require a plan and approve it line by line.** Reply "yes" only when every requirement is restated correctly; for big work, have a fresh conversation critique the plan.
4. **Build in small steps.** Example: "Create `/Game/RelicRun/Maps/L_RelicRun`, add a 60 m × 60 m floor at Z = 0 and a Player Start, light it as dusk with dynamic lighting, and explain each step." Audit Required Actions.
5. **Make the agent prove it.** Require Python checks that print stamped PASS/FAIL lines to the Output Log, and confirm one check can fail on purpose. Test feel in PIE with `stat fps` (see [Play In Editor, Simulation & Debugging](doc:editor/play-in-editor)).
6. **Review and commit.** Inspect the diff and level, then commit via source control.

## Python scripting, custom toolsets, and agent skills

With the **Python Editor Script Plugin** enabled alongside Unreal MCP, agents can both run editor Python and invoke custom Python-authored toolsets and skills.

- **Running Python through `PythonScriptingTools` (in `EditorToolset`):** `execute_python` runs async editor Python under the `Execute` access mode; `search_symbols`, `get_symbol`, and `grep_stubs` inspect the Python API; `read_me` is intended to be called once per conversation.
  - All imports must be at the top level and star imports (`from module import *`) are rejected with a line number before execution.
  - The tool returns the final expression's value (or awaited value if it is an `await`); `print` output goes to the Output Log under `LogPython`, not the tool result.
  - Scripts can invoke other MCP tools with `await call_tool(name, **arguments)`; results are validated against the tool's output schema (reading a missing field raises `KeyError` listing available fields).
  - For bulk edits (such as building a widget tree or creating many Material Instances), prompt the agent to run **one Python script** rather than many individual tool calls; keep individual tool calls for inspection, screenshots, and compile errors.
- **Writing toolsets in Python:** place a module in a plugin's `Content/Python` folder, decorate a `unreal.ToolsetDefinition` subclass with `@unreal.uclass()`, and decorate each exposed method with `@toolset_registry.tool_call(mode=...)` (`unreal.ToolAccessMode.READ`, `WRITE`, or `EXECUTE`) and `@staticmethod`.
  - Parameter and return type hints generate the JSON schema (`list[T]`, `dict[str, V]`, `set[T]`, `T | None`), Google-style `Args:`/`Returns:` docstrings supply descriptions, `async def` is supported for long-running work, and raised exceptions return to the client as tool errors.
  - Register the toolset from the plugin's `init_unreal.py` using `Registration([MyTools]).register()` from `toolset_registry.registration`, and register unit tests under `<package>/tests/` with `register_test_runner('<package>.tests', '<Automation.Path>')`. After editing a Python toolset, reload the module and run `ModelContextProtocol.RefreshTools` (clients may need to reconnect).
- **Writing and filtering agent skills:** an agent skill is a named set of workflow instructions loaded on demand. In Python, decorate a `unreal.AgentSkill` subclass with `@agent_skill` from `toolset_registry.agent_skill`, put trigger guidance in the class docstring, and set `instructions` — skills are discovered automatically without registration. Control which skills are visible to agents with **Agent Skill Blocked Names** and **Agent Skill Allowed Names** under **Editor Preferences > Plugins > Toolset Registry**.
- **PCG + LLM workflow:** for graph generation, Data View attribute inspection, and the eight built-in PCG agent skills (`Skill_PCGGraphGeneration`, `Skill_PCGBiomeCore`, and more), see [Procedural Content Generation (PCG)](doc:world/pcg).

## Performance and Fab notes

- **One tool call at a time on the game thread;** don't overlap calls, and heavy tools can hitch the editor.
- **Long calls need progress.** Claude Code stops waiting after about two minutes. Send a `progressToken` in `_meta` for SSE progress (5.9 streams `tools/call` progress over `text/event-stream` when the client accepts SSE and sends a token; other calls get one JSON body), or split long builds, scripts, and asset scans. `ModelContextProtocol.ProgressIntervalSeconds` sets the minimum interval (default 1.0).
- **Debug with MCP Inspector** (`npx @modelcontextprotocol/inspector`), `Log LogModelContextProtocol Verbose`, `Log LogToolsetRegistry`, and **Dump Media To Disk** (`Saved/ModelContextProtocol/`). Asset import tools take `bReplaceExisting` and `bSave`, both `false` by default.
- **Fab:** Epic's 5.9 workshop notes report "Too many requests" after about 16 rapid installs — install a handful at a time and confirm assets saved. Review each license; acceptance is part of Fab's download flow.

## Security cautions

:::danger
The Unreal MCP server has **no authentication layer**. It binds to `127.0.0.1` and checks the `Origin` header against `localhost`, `127.0.0.1`, and `[::1]` to prevent DNS rebinding, but any local process — and any browser page from an allowed origin — can call the editor's tools. Never expose it beyond your machine; every entry in **Additional Allowed Origins** widens that exposure.
:::

- Approve plans, not just results; review Required Actions before destructive or expensive operations.
- File-capable agents can modify `.uproject`, C++, configs, and scripts outside MCP. Work under revision control (Git, Perforce, or [Lore](doc:editor/lore-version-control)) and review diffs.
- Never put API keys or passwords in prompts, Custom Agent fields, or project instructions; each agent stores its own sign-in.
- Don't install untrusted servers, toolsets, skills, or prompts. Access modes are hints clients may use for confirmation, not a sandbox.

## Gaps and next steps

:::missing Can't find information
Epic's 5.9 Unreal MCP and Assistant pages describe choosing between the Unreal Assistant service and an external agent but do not state the service's model provider, account requirements, data-handling terms, or rate limits; confirm those in your Epic account and current official docs before sending confidential project data.
:::

- [Editor Automation with Python](doc:editor/python-scripting) — the same editor functions, scripted by you.
- [Profiling with Unreal Insights](doc:build/profiling-insights) — pair with the PerfToolset and Insights MCP server.
- [Sources, Methodology & Coverage Gaps](doc:reference/sources-and-gaps) — how experimental features are documented.
