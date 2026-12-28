---
title: "Guided Learning Paths & Progress Tracker"
navTitle: "Learning Paths"
description: "Five curated Unreal Engine 5.9 learning tracks—including Hands-On Build-a-Game Tutorials (C++ & UMG), Zero to First Game, Godot/Unity, Blueprint to C++, and Graphics—with saved progress."
section: start
order: 6
level: Beginner
tags: [learning-paths, tutorials, tetris, beginner, godot, unity, blueprints, cpp, umg, rendering, progress]
updated: "2026-12-27"
badge: "Interactive"
official:
  - title: "Unreal Engine 5.9 Documentation"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-5-9-documentation?application_version=5.9"
---

Unreal Engine 5.9 covers everything from visual scripting and C++ gameplay architecture to Lumen, Nanite, and large-world streaming. Rather than reading guides in alphabetical order, pick the track below that matches your background and goal. Check off each step as you finish it—your completion state is stored locally in your browser via `localStorage`, so you can return anytime and pick up right where you left off.

<div class="interactive-tool lp-widget" data-learning-paths="ue59-learning-paths-v1">
  <div class="progress-banner">
    <div class="progress-meta">
      <div class="progress-title">Overall Learning Progress</div>
      <div class="progress-stats" data-lp-summary><strong>0</strong> / 43 steps completed (0%)</div>
    </div>
    <div class="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="43" aria-valuenow="0" data-lp-bar-wrap>
      <div class="progress-fill" data-lp-bar style="width:0%"></div>
    </div>
    <div class="progress-actions">
      <button type="button" class="tool-reset-btn" data-lp-reset>Reset Progress</button>
    </div>
  </div>
  <section class="lp-track accent-emerald" data-lp-track-card="build-a-game-tutorials">
    <div class="lp-track-head">
      <div>
        <div class="lp-track-meta">
          <span class="lp-audience">Hands-On Projects · C++ &amp; Blueprints</span>
          <span class="lp-duration">Project-based</span>
        </div>
        <h3>Build-a-Game Tutorials Track (Featured)</h3>
        <p class="lp-track-intro">Learn Unreal Engine 5.9 by building complete, playable mini-games from a blank project to a packaged build. Each tutorial leads with clean UE 5.9 C++, includes a deep UMG GUI walkthrough and Blueprint equivalents, and links directly into our 306-class reference.</p>
      </div>
      <div class="lp-track-progress">
        <span class="lp-track-count" data-lp-track-count="build-a-game-tutorials">0 / 4 completed</span>
        <div class="progress-track sm"><div class="progress-fill" data-lp-track-bar="build-a-game-tutorials" style="width:0%"></div></div>
      </div>
    </div>
    <div class="lp-steps">
      <div class="lp-step" data-lp-step="b1">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="b1" data-lp-track="build-a-game-tutorials">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">01</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../tutorials/build-tetris-cpp-umg/index.html">Build Tetris in Unreal Engine 5.9 (C++ &amp; UMG GUI)</a>
          <p class="lp-step-desc">Complete 10×20 puzzle game in C++ with Instanced Static Meshes, Enhanced Input, a full UMG GUI deep dive (Canvas Slots, Anchors, BindWidget, 4×4 Next Piece grid, Input Modes), and Blueprint node graphs.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="b2">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="b2" data-lp-track="build-a-game-tutorials">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">02</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../start/end-to-end-mini-game/index.html">End-to-End Blueprint Mini-Game (Warm-Up)</a>
          <p class="lp-step-desc">Compare the C++ workflow against a fast Blueprint-first collectible mini-game with triggers, timers, and HUD counters.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="b3">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="b3" data-lp-track="build-a-game-tutorials">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">03</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../audio-ui/umg-slate/index.html">UMG &amp; Slate UI Foundations</a>
          <p class="lp-step-desc">Reinforce UMG layout panels, DPI scaling, Slate brushes, and Common UI patterns after building your Tetris HUD and menus.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="b4">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="b4" data-lp-track="build-a-game-tutorials">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">04</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../build/packaging/index.html">Package &amp; Ship Your Mini-Game</a>
          <p class="lp-step-desc">Cook content, configure default maps, and export a standalone Windows/Linux/macOS build you can share.</p>
        </div>
      </div>
    </div>
    <div style="margin-top:14px;padding:12px 14px;border-radius:10px;border:1px dashed var(--border);background:var(--surface-2);font-size:13px;color:var(--text-2);">
      <strong style="color:var(--text);">Planned Next Projects in This Track:</strong>
      <strong>Top-Down Twin-Stick Shooter</strong> (projectile pooling, AI spawners, damage components &amp; MetaSounds) ·
      <strong>3D Platformer</strong> (<code>UMoverComponent</code> / <code>UCharacterMovementComponent</code>, checkpoints &amp; moving platforms) ·
      <strong>Simple Co-op Multiplayer Arena</strong> (replicated actors, RPCs, GameState scoring &amp; lobby flow).
    </div>
  </section>
  <section class="lp-track accent-cyan" data-lp-track-card="zero-to-first-game">
    <div class="lp-track-head">
      <div>
        <div class="lp-track-meta">
          <span class="lp-audience">Complete Beginner</span>
          <span class="lp-duration">1–2 weeks</span>
        </div>
        <h3>1. Zero to First Game</h3>
        <p class="lp-track-intro">Start from a clean install of Unreal Engine 5.9 and build your way to a playable, packaged mini-game using the editor, Blueprints, Enhanced Input, and UMG.</p>
      </div>
      <div class="lp-track-progress">
        <span class="lp-track-count" data-lp-track-count="zero-to-first-game">0 / 10 completed</span>
        <div class="progress-track sm"><div class="progress-fill" data-lp-track-bar="zero-to-first-game" style="width:0%"></div></div>
      </div>
    </div>
    <div class="lp-steps">
      <div class="lp-step" data-lp-step="z1">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="z1" data-lp-track="zero-to-first-game">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">01</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../start/install-setup/index.html">Install &amp; Set Up UE 5.9</a>
          <p class="lp-step-desc">Install Unreal Engine 5.9, verify your GPU/SDK setup, and configure editor preferences.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="z2">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="z2" data-lp-track="zero-to-first-game">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">02</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../start/first-project/index.html">Create Your First Project</a>
          <p class="lp-step-desc">Pick the right template, understand .uproject layout, and configure starter content.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="z3">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="z3" data-lp-track="zero-to-first-game">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">03</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../start/editor-tour/index.html">Unreal Editor Tour</a>
          <p class="lp-step-desc">Master viewport navigation, Outliner, Details panel, and Content Drawer shortcuts.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="z4">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="z4" data-lp-track="zero-to-first-game">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">04</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../editor/actors-levels-outliner/index.html">Actors, Levels &amp; Outliner</a>
          <p class="lp-step-desc">Place, transform, group, and organize Actors and components inside a level.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="z5">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="z5" data-lp-track="zero-to-first-game">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">05</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../blueprints/overview/index.html">Blueprints Overview</a>
          <p class="lp-step-desc">Understand Blueprint classes, Event Graphs, variables, and execution flow.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="z6">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="z6" data-lp-track="zero-to-first-game">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">06</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../gameplay/enhanced-input/index.html">Enhanced Input</a>
          <p class="lp-step-desc">Map keyboard, mouse, and gamepad actions using Input Actions and Mapping Contexts.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="z7">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="z7" data-lp-track="zero-to-first-game">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">07</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../blueprints/hands-on-interaction/index.html">Hands-On: Interaction System</a>
          <p class="lp-step-desc">Build a reusable Blueprint Interface interaction system for doors, pickups, and switches.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="z8">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="z8" data-lp-track="zero-to-first-game">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">08</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../blueprints/hands-on-hud/index.html">Hands-On: Player HUD</a>
          <p class="lp-step-desc">Create a UMG HUD widget displaying health, prompts, and objectives.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="z9">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="z9" data-lp-track="zero-to-first-game">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">09</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../start/end-to-end-mini-game/index.html">End-to-End Mini-Game</a>
          <p class="lp-step-desc">Tie gameplay loop, win/loss state, audio, and UI together into a complete playable slice.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="z10">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="z10" data-lp-track="zero-to-first-game">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">10</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../build/packaging/index.html">Packaging &amp; Shipping</a>
          <p class="lp-step-desc">Cook content and package a standalone executable build you can share and test.</p>
        </div>
      </div>
    </div>
  </section>
  <section class="lp-track accent-emerald" data-lp-track-card="godot-unity-switchers">
    <div class="lp-track-head">
      <div>
        <div class="lp-track-meta">
          <span class="lp-audience">Engine Switchers</span>
          <span class="lp-duration">1 week</span>
        </div>
        <h3>2. Coming from Godot or Unity</h3>
        <p class="lp-track-intro">Translate your mental model from Godot Nodes/Scenes or Unity GameObjects/Prefabs to Unreal's Actor/Component hierarchy, Gameplay Framework, and asset pipeline.</p>
      </div>
      <div class="lp-track-progress">
        <span class="lp-track-count" data-lp-track-count="godot-unity-switchers">0 / 9 completed</span>
        <div class="progress-track sm"><div class="progress-fill" data-lp-track-bar="godot-unity-switchers" style="width:0%"></div></div>
      </div>
    </div>
    <div class="lp-steps">
      <div class="lp-step" data-lp-step="g1">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="g1" data-lp-track="godot-unity-switchers">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">01</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../start/overview/index.html">Unreal 5.9 Mental Model &amp; Overview</a>
          <p class="lp-step-desc">Map Godot Scenes / Unity Prefabs to UE Actors, Blueprints, Levels, and Subsystems.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="g2">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="g2" data-lp-track="godot-unity-switchers">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">02</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../editor/content-browser-assets/index.html">Content Browser &amp; Assets</a>
          <p class="lp-step-desc">Learn how .uasset packages, redirectors, and Soft Object References work.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="g3">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="g3" data-lp-track="godot-unity-switchers">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">03</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../editor/asset-import-modeling/index.html">Asset Import &amp; Modeling Mode</a>
          <p class="lp-step-desc">Import GLB/FBX/USD meshes through Interchange and edit geometry inside UE 5.9.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="g4">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="g4" data-lp-track="godot-unity-switchers">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">04</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../gameplay/framework/index.html">Gameplay Framework</a>
          <p class="lp-step-desc">Understand GameMode, GameState, PlayerController, Pawn, Character, and GameInstance.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="g5">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="g5" data-lp-track="godot-unity-switchers">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">05</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../gameplay/physics-collision/index.html">Physics &amp; Collision</a>
          <p class="lp-step-desc">Configure Chaos collision channels, object responses, traces, and overlap events.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="g6">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="g6" data-lp-track="godot-unity-switchers">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">06</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../gameplay/data-assets-tables/index.html">Data Assets &amp; Data Tables</a>
          <p class="lp-step-desc">Structure ScriptableObject / Resource-style game data with PrimaryDataAssets and DataTables.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="g7">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="g7" data-lp-track="godot-unity-switchers">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">07</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../gameplay/save-load/index.html">Save &amp; Load Systems</a>
          <p class="lp-step-desc">Serialize player progress cleanly with USaveGame objects and async slot saves.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="g8">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="g8" data-lp-track="godot-unity-switchers">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">08</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../audio-ui/umg-slate/index.html">UMG &amp; Slate UI</a>
          <p class="lp-step-desc">Build responsive menus and HUDs with Common UI, anchors, and event-driven bindings.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="g9">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="g9" data-lp-track="godot-unity-switchers">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">09</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../gameplay/blueprint-cpp-cookbook/index.html">Blueprint ↔ C++ Pattern Cookbook</a>
          <p class="lp-step-desc">See everyday gameplay patterns side by side in Blueprint and C++.</p>
        </div>
      </div>
    </div>
  </section>
  <section class="lp-track accent-blue" data-lp-track-card="blueprint-to-cpp">
    <div class="lp-track-head">
      <div>
        <div class="lp-track-meta">
          <span class="lp-audience">Gameplay Programmers</span>
          <span class="lp-duration">2–3 weeks</span>
        </div>
        <h3>3. Blueprint to C++</h3>
        <p class="lp-track-intro">Transition from visual scripting into idiomatic Unreal C++—learning UHT reflection macros, garbage-collected memory, delegates, GAS, and multiplayer replication.</p>
      </div>
      <div class="lp-track-progress">
        <span class="lp-track-count" data-lp-track-count="blueprint-to-cpp">0 / 10 completed</span>
        <div class="progress-track sm"><div class="progress-fill" data-lp-track-bar="blueprint-to-cpp" style="width:0%"></div></div>
      </div>
    </div>
    <div class="lp-steps">
      <div class="lp-step" data-lp-step="c1">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="c1" data-lp-track="blueprint-to-cpp">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">01</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../cpp/getting-started/index.html">C++ Getting Started &amp; Toolchain</a>
          <p class="lp-step-desc">Set up Visual Studio / Rider / Xcode, Live Coding, and your first C++ Actor class.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="c2">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="c2" data-lp-track="blueprint-to-cpp">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">02</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../cpp/reflection-and-macros/index.html">Reflection &amp; Macros</a>
          <p class="lp-step-desc">Master UCLASS, UPROPERTY, UFUNCTION, USTRUCT, and how to expose C++ cleanly to Blueprints.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="c3">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="c3" data-lp-track="blueprint-to-cpp">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">03</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../cpp/architecture-and-lifecycle/index.html">Architecture &amp; Object Lifecycle</a>
          <p class="lp-step-desc">Trace Constructor, PostInitializeComponents, BeginPlay, Tick, EndPlay, and Subsystems.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="c4">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="c4" data-lp-track="blueprint-to-cpp">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">04</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../cpp/strings-containers-memory/index.html">Strings, Containers &amp; Memory</a>
          <p class="lp-step-desc">Use FString, FName, FText, TArray, TMap, TObjectPtr, and TWeakObjectPtr safely with GC.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="c5">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="c5" data-lp-track="blueprint-to-cpp">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">05</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../cpp/delegates-interfaces/index.html">Delegates &amp; Interfaces</a>
          <p class="lp-step-desc">Decouple systems with dynamic multicast delegates and UInterface contracts.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="c6">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="c6" data-lp-track="blueprint-to-cpp">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">06</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../gameplay/blueprint-cpp-cookbook/index.html">Blueprint ↔ C++ Pattern Cookbook</a>
          <p class="lp-step-desc">Compare line traces, timers, delegates, Enhanced Input, Gameplay Tags, and RPCs.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="c7">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="c7" data-lp-track="blueprint-to-cpp">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">07</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../cpp/cookbook/index.html">Unreal C++ Cookbook</a>
          <p class="lp-step-desc">Apply practical C++ recipes for spawning, timers, async asset loading, and logging.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="c8">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="c8" data-lp-track="blueprint-to-cpp">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">08</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../gameplay/networking/index.html">Networking &amp; Multiplayer</a>
          <p class="lp-step-desc">Implement Server Authority, ReplicatedUsing (RepNotify), and Server/Client/Multicast RPCs.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="c9">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="c9" data-lp-track="blueprint-to-cpp">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">09</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../gameplay/ability-system/index.html">Gameplay Ability System (GAS)</a>
          <p class="lp-step-desc">Build scalable abilities, attributes, Gameplay Effects, and Gameplay Tags.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="c10">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="c10" data-lp-track="blueprint-to-cpp">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">10</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../cpp/build-debugging/index.html">Build &amp; Debugging C++</a>
          <p class="lp-step-desc">Configure Build.cs modules, debug crashes, and inspect symbols with Unreal Insights.</p>
        </div>
      </div>
    </div>
  </section>
  <section class="lp-track accent-pink" data-lp-track-card="graphics-worlds-perf">
    <div class="lp-track-head">
      <div>
        <div class="lp-track-meta">
          <span class="lp-audience">Technical Artists &amp; Rendering</span>
          <span class="lp-duration">2–3 weeks</span>
        </div>
        <h3>4. Graphics, Worlds &amp; Performance</h3>
        <p class="lp-track-intro">Master UE 5.9's visual and large-world pipeline—Lumen, Nanite, Substrate materials, MegaLights, Niagara, World Partition, PCG, and frame-time profiling.</p>
      </div>
      <div class="lp-track-progress">
        <span class="lp-track-count" data-lp-track-count="graphics-worlds-perf">0 / 10 completed</span>
        <div class="progress-track sm"><div class="progress-fill" data-lp-track-bar="graphics-worlds-perf" style="width:0%"></div></div>
      </div>
    </div>
    <div class="lp-steps">
      <div class="lp-step" data-lp-step="w1">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="w1" data-lp-track="graphics-worlds-perf">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">01</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../rendering/overview/index.html">Rendering Architecture Overview</a>
          <p class="lp-step-desc">Understand UE 5.9's deferred/forward paths, TSR, and frame render passes.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="w2">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="w2" data-lp-track="graphics-worlds-perf">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">02</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../rendering/nanite/index.html">Nanite Virtualized Geometry</a>
          <p class="lp-step-desc">Author high-density meshes, foliage, and displacement without manual LOD chains.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="w3">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="w3" data-lp-track="graphics-worlds-perf">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">03</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../rendering/lumen/index.html">Lumen GI &amp; Reflections</a>
          <p class="lp-step-desc">Tune software vs. hardware ray tracing, surface cache cards, and reflection roughness.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="w4">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="w4" data-lp-track="graphics-worlds-perf">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">04</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../rendering/materials/index.html">Materials &amp; Substrate</a>
          <p class="lp-step-desc">Build layered PBR and Substrate materials while controlling instruction and GBuffer cost.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="w5">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="w5" data-lp-track="graphics-worlds-perf">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">05</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../rendering/lighting-postprocess/index.html">Lighting, MegaLights &amp; Post-Process</a>
          <p class="lp-step-desc">Configure Virtual Shadow Maps, MegaLights, exposure, and post-process volumes.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="w6">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="w6" data-lp-track="graphics-worlds-perf">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">06</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../rendering/niagara/index.html">Niagara VFX</a>
          <p class="lp-step-desc">Author GPU/CPU particle emitters, Niagara Fluids, and data interfaces.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="w7">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="w7" data-lp-track="graphics-worlds-perf">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">07</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../world/world-partition/index.html">World Partition &amp; Streaming</a>
          <p class="lp-step-desc">Divide open worlds into streaming cells, Data Layers, and HLODs.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="w8">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="w8" data-lp-track="graphics-worlds-perf">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">08</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../world/pcg/index.html">PCG Framework</a>
          <p class="lp-step-desc">Scatter biomes, props, and structures procedurally with editor and runtime PCG graphs.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="w9">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="w9" data-lp-track="graphics-worlds-perf">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">09</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../build/profiling-insights/index.html">Profiling &amp; Unreal Insights</a>
          <p class="lp-step-desc">Diagnose CPU vs. GPU bottlenecks using stat unit, ProfileGPU, and Unreal Insights traces.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="w10">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="w10" data-lp-track="graphics-worlds-perf">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">10</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../reference/cvar-console-finder/index.html">CVar &amp; Console Command Finder</a>
          <p class="lp-step-desc">Keep essential Lumen, Nanite, VSM, PSO, and stat profiling commands at your fingertips.</p>
        </div>
      </div>
    </div>
  </section>
</div>

## How to Pick the Right Track

- **Want to learn by shipping complete mini-games?** Start with the **Build-a-Game Tutorials Track** and [Build Tetris in Unreal Engine 5.9 (C++ & UMG GUI)](doc:tutorials/build-tetris-cpp-umg). You will see how C++ gameplay logic, Enhanced Input, Instanced Static Meshes, and Unreal's UMG GUI fit together in one complete project—with Blueprint node graphs alongside it.

- **New to game engines or new to Unreal?** Start with **Zero to First Game**. It avoids C++ compiler setup on day one and gets you shipping a playable Blueprint mini-game quickly so the editor feels familiar before you dive deeper.
- **Experienced in Godot or Unity?** Choose **Coming from Godot or Unity**. It skips generic game-dev basics and focuses immediately on the concepts that differ most in Unreal: the Gameplay Framework (`GameMode` vs. `PlayerController` vs. `Pawn`), `.uasset` packaging, Data Assets, and Chaos collision channels.
- **Comfortable with Blueprints and ready for native code?** Follow **Blueprint to C++**. You will learn why Unreal uses `UCLASS`/`UPROPERTY` macros for garbage collection and serialization, how to expose C++ cleanly back to designers, and how to compare everyday patterns side by side.
- **Focused on visuals, environments, or frame-rate budgets?** Take **Graphics, Worlds & Performance**. It pairs rendering fundamentals (Nanite, Lumen, Substrate, MegaLights) directly with profiling tools so every visual upgrade stays within your frame budget.

## Study Tips for Retaining Unreal Engine 5.9

1. **Build a sandbox project alongside your track.** Create one scratch UE 5.9 project with Starter Content enabled and test every guide's example inside a dedicated level map (`L_InputTest`, `L_TraceTest`, `L_LumenTest`).
2. **Use the Copy as Markdown button when working with AI coding assistants.** Every guide page now includes a one-click **Copy as Markdown** button at the top, and the entire documentation set is indexed in `llms.txt` so you can keep your assistant grounded in verified UE 5.9 APIs instead of outdated UE4 patterns.
3. **Profile early, not at the end.** Even in beginner prototypes, get in the habit of opening the PIE console (`~`) and typing `stat unit` so you develop an intuition for Game Thread vs. GPU time.
4. **Mix Blueprints and C++ intentionally.** Shipping UE 5.9 projects rarely use 100% Blueprint or 100% C++. Put heavy math, core base classes, replication, and data structures in C++, and let Blueprints handle level wiring, asset references, UI layout, and rapid iteration.

When you finish a track, explore the [C++ API Explorer](doc:reference/api-guide), bookmark the [CVar & Console Command Finder](doc:reference/cvar-console-finder), or check [What's New in 5.9](doc:release/whats-new-5-9) to adopt the newest 5.9 workflows.
