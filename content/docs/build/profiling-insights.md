---
title: "Profiling with Unreal Insights"
description: "Find and fix frame-time and memory problems in Unreal Engine 5.9: capture traces with Unreal Insights, read Timing and Memory Insights, and use stat commands for fast triage."
section: build
order: 4
level: Intermediate
tags: [profiling, unreal-insights, trace, performance, memory, stat-commands]
updated: "2026-12-17"
badge: "5.9"
official:
  - title: "Unreal Insights in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-insights-in-unreal-engine?application_version=5.9"
  - title: "Timing Insights in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/timing-insights-in-unreal-engine?application_version=5.9"
  - title: "Stat Commands in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/stat-commands-in-unreal-engine?application_version=5.9"
  - title: "Memory Insights in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/memory-insights-in-unreal-engine?application_version=5.9"
---

Performance work is a loop, not a measurement: reproduce the problem on target hardware, find which thread or resource limits the frame, fix one cause, and measure again on the same scenario. Unreal Engine offers **stat commands** for instant in-game triage and **Unreal Insights**, a telemetry capture and analysis suite, for the full picture across CPU, GPU, memory, networking, asset loading, and cooking.

Unreal Insights captures structured trace events at high data rates, records them through the Unreal Trace Server into `.utrace` files, and visualizes them in the Unreal Insights application. Version 5.9 adds memory snapshot actor attribution, an experimental Unreal Insights MCP server for AI-driven capture, and the experimental PerfToolSet that maps profiling telemetry to the assets that produced it. This page covers capture, Timing Insights, Memory Insights, the 5.9 additions, and the metrics that reveal common bottlenecks.

## The profiling workflow

:::steps
1. **Define a repeatable scenario** on target hardware—a camera path, combat encounter, or level load. Use a Test, Development, or Shipping build, not a debug build with the editor attached.
2. **Triage with `stat unit`.** Whichever of Game, Draw, or GPU is closest to the frame time tells you where to look.
3. **Capture a trace.** Start Unreal Insights, run the game with `-trace=default` (or explicit channels), reproduce the scenario, and stop tracing.
4. **Analyze the frame.** Pick a slow frame in the Frames panel, find the widest events and largest timers, and walk Callers and Callees.
5. **Investigate memory if needed** with `-trace=default,memory,metadata,assetmetadata` and Memory Insights queries.
6. **Fix one thing and re-measure** on the same scenario. A fix you cannot measure is a guess.
:::

## Quick triage with stat commands

`stat` commands print live counters in PIE and in game. Start with `stat unit`: it shows **Frame**, **Game**, **Draw**, **GPU**, **RHIT**, and **DynRes**. Whichever of Game, Draw, or GPU is longest is the bottleneck—except that GPU time includes idle time, so treat it as the limiter only when it is longest and stands alone. Add `stat unitgraph` to graph these values and expose hitches.

| Command | What it shows |
| --- | --- |
| `stat unit`, `stat unitgraph` | Frame, Game, Draw, GPU, RHIT, DynRes times; graph for hitches. |
| `stat fps`, `stat gpu` | Average FPS; GPU time broken down by pass. |
| `stat game`, `stat scenerendering`, `stat initviews` | Gameplay tick costs; general rendering stats; visibility culling cost and visible section counts. |
| `stat shadowrendering`, `stat lightrendering`, `stat anim`, `stat particles`, `stat physics` | Shadow/lighting, animation, particle, and physics subsystem costs. |
| `stat slate`, `stat ui`, `stat canvas` | UI update and draw costs. |
| `stat memory`, `stat llm`, `stat uobjects`, `stat texturegroup` | Memory by subsystem, Low Level Memory tags, UObject and texture memory. |
| `stat streaming`, `stat asyncLoading` | Asset streaming and async loading activity. |
| `stat startfile` / `stat stopfile` | Capture a `.uestats` profile into `Saved/Profiling/UnrealStats` for the Session Frontend Profiler. |
| `profilegpu` | Measure GPU timings for the current view in a popup and the log (also `Ctrl+Shift+;`). |

`stat startfile` keeps recording after you leave PIE—always stop it with `stat stopfile`. The Session Frontend's **Profiler** tab loads the `.uestats` files. Typing `stat` alone lists available groups; `stat list` shows groups and sets.

## Capturing a trace with Unreal Insights

Unreal Insights ships at `Engine\Binaries\Win64\UnrealInsights.exe`; with a source build, build the `UnrealInsights` target (`Engine\Build\BatchFiles\RunUBT.bat UnrealInsights Win64 Development`) or start it from the editor's Trace/Insights status bar widget. Launching Insights starts the **Unreal Trace Server** (`UnrealTraceServer.exe`) if it is not running.

The Trace Server has two parts: the **Trace Recorder** listens on port 1981 for trace connections, and the **Trace Store** watches a folder for `.utrace` files and lists them in the Session Browser. On Windows the default store is `%LOCALAPPDATA%/UnrealEngine/Common/UnrealTrace` (`~/UnrealEngine/UnrealTrace` on macOS/Linux). Change the store directory in Insights and add watch folders—for example your project's `Saved/Profiling` folder—so all captures appear together. Stop the server with `UnrealTraceServer kill`.

Start Insights first to watch a live session, or launch the game and late-connect from the **Connection** tab. When Insights is running, a traced game connects automatically and appears as a **LIVE** session.

```bash
:: Default channels
MyGame.exe -trace=default

:: CPU, GPU, frame, log, bookmarks, and load timings
MyGame.exe -trace=cpu,gpu,frame,log,bookmark,assetloadtime,loadtime

:: Memory profiling with asset metadata
MyGame.exe -trace=default,memory,metadata,assetmetadata

:: Task graph and context switches
MyGame.exe -trace=default,ContextSwitch,Task -tracehost=127.0.0.1
```

In 5.9 the **default** preset is `cpu,gpu,frame,log,bookmark,screenshot,region`. Channels opt into event types; without the channel, its events are not emitted:

| Channel | Records |
| --- | --- |
| `cpu`, `gpu`, `frame` | Named CPU timers, GPU timers, game/rendering frame boundaries. Add `-statnamedevents` for extra named CPU timers. |
| `log`, `bookmark`, `region`, `screenshot`, `counter` | `UE_LOG` output, bookmarks, regions, screenshots, numeric counters. |
| `loadtime`, `assetloadtime` | Package load timings and `UObject::Serialize` timers (`assetloadtime` also needs CPU and `-statnamedevents`). |
| `memory` (`memalloc,callstack,memtag`), `memory_light` | Allocation events, callstacks, memory tag snapshots; `memory_light` omits callstacks. |
| `metadata`, `assetmetadata` | Asset/class names attached to allocations; requires `metadata`. |
| `task`, `contextswitch`, `module`, `callstack`, `file` | Task graph events, OS context switches (run as administrator on Windows), module loads, callstack descriptions, file I/O. |
| `net`, `audio`, `audiomixer`, `cook` | Networking (also needs `-NetTrace=1`), audio dashboards, cook timings. |

While the game runs: `Trace.Status` prints tracing state and enabled channels; `Trace.Bookmark <Name>` drops a bookmark; `Trace.Screenshot <Name> <ShowUI>` records a screenshot event; `Trace.SnapshotFile <Path>` writes the in-memory buffer without stopping the live trace; `Trace.File [Path] [ChannelSet]` starts a file trace; `Trace.Stop` ends tracing.

## Timing Insights: reading the frame

Open a `.utrace` from the Session Browser (double-click, drag and drop, or **Open Trace**) to open Timing Insights:

- **Frames panel** — bar graph of every frame's total time. Spot spikes (level load, heavy view, mass spawn) and click the frame to dissect.
- **Timing view** — CPU and GPU tracks with one timeline per thread or pass; event width is time spent. Select a frame or drag on the time ruler to scope the other panels.
- **Timers and Counters** — aggregated timers and counters for the selected range, sortable by time and count. This is where you find the expensive function rather than the outer frame.
- **Callers and Callees** — selecting a timer shows what calls it and what it calls, letting you climb to the owning system.
- **Log** — `UE_LOG` lines filterable by verbosity and category; clicking a line jumps the timeline to that moment.

Useful keys: `Ctrl+F` for Quick Find; `F` frames the selection; `G` toggles the game/rendering graph track; `Y`/`U` toggle GPU/CPU timing tracks; `B` toggles bookmarks; `L` toggles asset-loading tracks. For CPU task graphs, capture with `task` then use **Other > Tasks** in the Timing view to overlay task lifetimes, prerequisites, subsequents, and the **critical path** (the longest execution chain). Show one relation type at a time—the graph gets crowded quickly.

## Memory Insights

Memory Insights reconstructs every allocation, reallocation, and free from the trace and answers what was alive at a given moment. Record with the memory channel enabled from process start—late connect cannot enable it retroactively:

```bash
MyGame.exe -trace=default,memory,metadata,assetmetadata
```

Package a Development build for memory tracing. Open the trace and choose **Menu > Memory Insights**. The timeline shows total allocated memory, live allocation count, allocation/free event rate, and Low Level Memory (LLM) tag graphs.

The **Investigation** tab combines a query rule with timeline markers A, B, C, and D:

| Query rule | Finds |
| --- | --- |
| `Active Alloc` | Everything live at time A. |
| `Growth`, `Decline`, `Growth Vs Decline` | Allocations created between A and B and alive after B, freed between A and B, or the net difference. |
| `Short Living Allocs`, `Long Living Allocs` | Temporary allocations versus persistent ones spanning the window. |
| `Memory Leaks` | Allocations created between A and B still alive after C—ideal for checking level transitions. |
| `Alloc Events`, `Free Events`, `Specific Lifetime`, `Limited Lifetime` | Event lists and allocations confined to particular windows. |

Results appear in an allocation table grouped by LLM tag, asset (package), class name, callstack, size, and more. Callstack resolution needs matching `.pdb` (Windows) or `.elf` symbols; Insights searches the executable path, `UE_INSIGHTS_SYMBOLPATH`, `_NT_SYMBOL_PATH`, user config, and session-added paths. Resolved symbols are cached in a `.ucache` beside the trace so you can share the trace without the binaries.

## What is new in 5.9

- **Memory Snapshot Actor Attribution.** Snapshots now report every actor that references a package, directly or indirectly. The previous resolver stopped at the first actor on a reference path, hiding shared ownership; the new resolver shows the full set of owners, runs faster on large maps, is on by default, and has a console variable to switch back. Memory Insights query rules are also exposed through a public API.
- **Unreal Insights MCP (Experimental).** A 5.9 MCP server lets AI clients start and stop traces on a running client, list recent traces, analyze them, and keep loaded traces across reconnects, using less memory than the previous implementation; its initial public release shipped as `UnrealInsightsMCP`.
- **PerfToolSet for Unreal MCP (Experimental).** The `PerfToolset` plugin exposes CPU cycle statistics and the GPU profiler to Unreal MCP, which maps telemetry back onto project assets—so a performance report points at the asset to change, not just a number.
- **Trace trimming fixes.** TraceTrimmer and **Trim and Save As** no longer drop on-connect and thread-info events emitted before the trim start, so trimmed traces keep thread names; the trimmer reports trace-writer errors. See [Unreal Assistant & Unreal MCP](doc:editor/unreal-assistant-mcp).

## Bottlenecks and the metrics that reveal them

| Symptom | Where it shows | Check first |
| --- | --- | --- |
| Low FPS, Game ≈ Frame time | `stat unit`, `stat game`, CPU track | Too many ticking actors/Blueprints, heavy AI or physics, Tickables, per-frame allocations. |
| Low FPS, Draw ≈ Frame time | `stat unit`, `stat scenerendering`, `stat initviews`, render-thread track | Draw calls and visible sections, complex materials, translucency, Slate redraws. |
| Low FPS, GPU dominates | `stat gpu`, `profilegpu`, GPU track | Shadows, Lumen, overdraw/translucency, post-processing, Niagara GPU systems, screen percentage. |
| Periodic hitches | `stat unitgraph`, `stat dumphitches`, Frames panel spikes | Garbage collection, streaming/level load, first-use shader compilation, large allocations. |
| Spikes on load | `loadtime`/`assetloadtime`, Asset Loading Insights | Synchronous loads, oversized packages, async priorities. |
| Memory keeps growing | `stat memory`, `stat llm`, `Growth`/`Memory Leaks` queries | Allocations not released on travel, leaked UObjects, unbounded caches. |
| Long loads or cooks | `log`/`cook` channels, Cooking Insights, `stat ddc` | Cache misses, uncooked data, overly broad references. |
| Sluggish UI | `stat slate`, `stat ui`, Slate Insights | Widget invalidation, heavy layout, large widget trees. |
| Network spikes | Networking Insights (`net` channel) | Replication bandwidth, property churn. |

## Practice and pitfalls

- **Profile the right build.** A Debug build with the editor attached distorts timings; use Test or Shipping on target hardware.
- **Change one variable at a time**, and compare the same frame or time range before and after.
- **Use bookmarks, regions, and screenshots** so key moments are easy to find in a long trace.
- **Turn off debug visualizations and stat overlays** before capturing—they cost frame time themselves.
- **Capture memory from process start**; allocation events cannot be recovered by late connect.
- **Archive symbols per build version**; without `.pdb`/`.elf` files, callstacks are only addresses.

For the packaging side—Test versus Shipping, archiving symbols—see [Packaging, Cooking & Shipping](doc:build/packaging). For code-level optimizations, read [C++ Style & Performance](doc:cpp/performance-style); when a captured frame ends in a crash, see [Debugging & Common Errors](doc:build/debugging-troubleshooting).
