# Guided Learning Paths & Progress Tracker

> Five curated Unreal Engine 5.9 learning tracks—Zero to First Game, Godot/Unity, Blueprint to C++, and Graphics—plus the hands-on Tetris Tutorial (C++ & UMG GUI), with saved progress.

Canonical URL: https://toddriggins.github.io/unreal-5-9-docs/dist/docs/start/learning-paths/
Section: Getting Started
Updated: 2026-12-28

Unreal Engine 5.9 covers everything from visual scripting and C++ gameplay architecture to Lumen, Nanite, and large-world streaming. Rather than reading guides in alphabetical order, pick the track below that matches your background and goal. Check off each step as you finish it—your completion state is stored locally in your browser via `localStorage`, so you can return anytime and pick up right where you left off.

<div class="interactive-tool lp-widget" data-learning-paths="ue59-learning-paths-v1">
  <div class="progress-banner">
    <div class="progress-meta">
      <div class="progress-title">Overall Learning Progress</div>
      <div class="progress-stats" data-lp-summary><strong>0</strong> / 69 steps completed (0%)</div>
    </div>
    <div class="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="69" aria-valuenow="0" data-lp-bar-wrap>
      <div class="progress-fill" data-lp-bar style="width:0%"></div>
    </div>
    <div class="progress-actions">
      <button type="button" class="tool-reset-btn" data-lp-reset>Reset Progress</button>
    </div>
  </div>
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
        <span class="lp-track-count" data-lp-track-count="zero-to-first-game">0 / 15 completed</span>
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
      <div class="lp-step" data-lp-step="z11">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="z11" data-lp-track="zero-to-first-game">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">04</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../reference/when-to-use-what/index.html">When to Use What: UE 5.9 Decision Guide</a>
          <p class="lp-step-desc">Decide early between Blueprints and C++, Actor vs. Component, Data Assets vs. Data Tables, and UMG vs. Common UI before you start building.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="z4">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="z4" data-lp-track="zero-to-first-game">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">05</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../editor/actors-levels-outliner/index.html">Actors, Levels &amp; Outliner</a>
          <p class="lp-step-desc">Place, transform, group, and organize Actors and components inside a level.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="z12">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="z12" data-lp-track="zero-to-first-game">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">06</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../editor/play-in-editor/index.html">Play In Editor, Simulation &amp; Debugging</a>
          <p class="lp-step-desc">Test your level with PIE modes, Simulate, breakpoints, and on-screen debug output so you can find mistakes quickly.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="z5">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="z5" data-lp-track="zero-to-first-game">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">07</span>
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
          <span class="lp-num">08</span>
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
          <span class="lp-num">09</span>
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
          <span class="lp-num">10</span>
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
          <span class="lp-num">11</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../start/end-to-end-mini-game/index.html">End-to-End Mini-Game</a>
          <p class="lp-step-desc">Tie gameplay loop, win/loss state, audio, and UI together into a complete playable slice.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="z15">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="z15" data-lp-track="zero-to-first-game">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">12</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../build/how-cpp-and-blueprints-compile/index.html">How C++ &amp; Blueprints Compile Into a Build</a>
          <p class="lp-step-desc">See how Blueprints compile to VM bytecode, how C++ compiles via UHT/UBT, and how cooking turns both into a game.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="z10">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="z10" data-lp-track="zero-to-first-game">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">13</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../build/packaging/index.html">Packaging &amp; Shipping</a>
          <p class="lp-step-desc">Cook content and package a standalone executable build you can share and test.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="z13">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="z13" data-lp-track="zero-to-first-game">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">14</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../build/troubleshooting-matrix/index.html">Troubleshooting Matrix</a>
          <p class="lp-step-desc">Look up common beginner symptoms—missing input, blank HUD, failed packaging—and jump straight to the cause and fix.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="z14">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="z14" data-lp-track="zero-to-first-game">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">15</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../../api/classes/index.html">Class &amp; Module Reference</a>
          <p class="lp-step-desc">Look up the core classes you met in this track, such as <a href="../../../api/classes/AActor/index.html">AActor</a>, <a href="../../../api/classes/APawn/index.html">APawn</a>, <a href="../../../api/classes/UInputAction/index.html">UInputAction</a>, and <a href="../../../api/classes/UUserWidget/index.html">UUserWidget</a>, in plain English with C++ snippets.</p>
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
        <span class="lp-track-count" data-lp-track-count="godot-unity-switchers">0 / 14 completed</span>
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
      <div class="lp-step" data-lp-step="g10">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="g10" data-lp-track="godot-unity-switchers">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">02</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../reference/when-to-use-what/index.html">When to Use What: UE 5.9 Decision Guide</a>
          <p class="lp-step-desc">Map familiar Godot and Unity choices to Unreal equivalents: GDScript/C# vs. Blueprints/C++, Resources vs. Data Assets, and signals vs. delegates.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="g2">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="g2" data-lp-track="godot-unity-switchers">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">03</span>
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
          <span class="lp-num">04</span>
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
          <span class="lp-num">05</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../gameplay/framework/index.html">Gameplay Framework</a>
          <p class="lp-step-desc">Understand GameMode, GameState, PlayerController, Pawn, Character, and GameInstance.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="g11">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="g11" data-lp-track="godot-unity-switchers">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">06</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../gameplay/enhanced-input/index.html">Enhanced Input</a>
          <p class="lp-step-desc">Replace Godot InputMap actions or the Unity Input System with Unreal Input Actions, Mapping Contexts, Triggers, and Modifiers.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="g5">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="g5" data-lp-track="godot-unity-switchers">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">07</span>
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
          <span class="lp-num">08</span>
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
          <span class="lp-num">09</span>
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
          <span class="lp-num">10</span>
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
          <span class="lp-num">11</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../gameplay/blueprint-cpp-cookbook/index.html">Blueprint ↔ C++ Pattern Cookbook</a>
          <p class="lp-step-desc">See everyday gameplay patterns side by side in Blueprint and C++.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="g14">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="g14" data-lp-track="godot-unity-switchers">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">12</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../cpp/cpp-and-blueprints-together/index.html">Using C++ and Blueprints Together (Hybrid Workflow)</a>
          <p class="lp-step-desc">Master the C++ base to Blueprint child rule, two-way calls, UMG BindWidget, reparenting, and Core Redirects.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="g12">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="g12" data-lp-track="godot-unity-switchers">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">13</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../release/upgrade-5-8-to-5-9/index.html">Upgrade 5.8 → 5.9 Checklist</a>
          <p class="lp-step-desc">If you are bringing an existing Unreal 5.8 project along, walk the interactive upgrade checklist for SDK, C++, rendering, and packaging changes.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="g13">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="g13" data-lp-track="godot-unity-switchers">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">14</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../../api/classes/index.html">Class &amp; Module Reference</a>
          <p class="lp-step-desc">Compare Unreal classes with the Godot nodes and Unity components you know, such as <a href="../../../api/classes/USaveGame/index.html">USaveGame</a>, <a href="../../../api/classes/UDataAsset/index.html">UDataAsset</a>, <a href="../../../api/classes/UGameInstance/index.html">UGameInstance</a>, and <a href="../../../api/classes/UStaticMeshComponent/index.html">UStaticMeshComponent</a>.</p>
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
        <span class="lp-track-count" data-lp-track-count="blueprint-to-cpp">0 / 18 completed</span>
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
      <div class="lp-step" data-lp-step="c17">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="c17" data-lp-track="blueprint-to-cpp">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">06</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../cpp/cpp-and-blueprints-together/index.html">Using C++ and Blueprints Together (Hybrid Workflow)</a>
          <p class="lp-step-desc">Bridge C++ base classes and Blueprint child classes with TSubclassOf, BlueprintNativeEvent, delegates, BindWidget, and Core Redirects.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="c6">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="c6" data-lp-track="blueprint-to-cpp">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">07</span>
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
          <span class="lp-num">08</span>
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
          <span class="lp-num">09</span>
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
          <span class="lp-num">10</span>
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
          <span class="lp-num">11</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../cpp/build-debugging/index.html">Build &amp; Debugging C++</a>
          <p class="lp-step-desc">Configure Build.cs modules, debug crashes, and inspect symbols with Unreal Insights.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="c18">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="c18" data-lp-track="blueprint-to-cpp">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">12</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../build/how-cpp-and-blueprints-compile/index.html">How C++ &amp; Blueprints Compile Into a Build</a>
          <p class="lp-step-desc">Trace UHT, UBT, modular Editor DLLs vs. monolithic executables, Blueprint bytecode, cooking, and IoStore runtime execution.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="c11">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="c11" data-lp-track="blueprint-to-cpp">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">13</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../cpp/performance-style/index.html">C++ Style &amp; Performance</a>
          <p class="lp-step-desc">Write idiomatic Unreal C++: naming conventions, const correctness, avoiding per-frame allocations, and profiling hot code.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="c12">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="c12" data-lp-track="blueprint-to-cpp">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">14</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../gameplay/epic-online-services/index.html">Epic Online Services (EOS) &amp; Online Services</a>
          <p class="lp-step-desc">Add login, lobbies, sessions, and peer-to-peer play on top of the networking basics, using the Online Subsystem and the newer Online Services interfaces.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="c13">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="c13" data-lp-track="blueprint-to-cpp">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">15</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../reference/understanding-engine-symbols/index.html">Understanding Unreal's 64,000 Engine Symbols</a>
          <p class="lp-step-desc">Learn how the 64k indexed engine symbols are organized by module and kind so you can find the right C++ class, struct, or function fast.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="c14">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="c14" data-lp-track="blueprint-to-cpp">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">16</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../reference/api-guide/index.html">C++ API Guide &amp; API Explorer</a>
          <p class="lp-step-desc">Search the full UE 5.9 C++ API index and jump from any symbol to its official Epic API page.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="c15">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="c15" data-lp-track="blueprint-to-cpp">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">17</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../../api/classes/index.html">Class &amp; Module Reference</a>
          <p class="lp-step-desc">Read friendly guides for the classes behind this track, such as <a href="../../../api/classes/UObject/index.html">UObject</a>, <a href="../../../api/classes/UActorComponent/index.html">UActorComponent</a>, <a href="../../../api/classes/UGameInstanceSubsystem/index.html">UGameInstanceSubsystem</a>, <a href="../../../api/classes/UAbilitySystemComponent/index.html">UAbilitySystemComponent</a>, and <a href="../../../api/classes/UNetDriver/index.html">UNetDriver</a>.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="c16">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="c16" data-lp-track="blueprint-to-cpp">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">18</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../build/troubleshooting-matrix/index.html">Troubleshooting Matrix</a>
          <p class="lp-step-desc">Diagnose compile, link, Live Coding, and runtime C++ errors by symptom, cause, and fix.</p>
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
        <span class="lp-track-count" data-lp-track-count="graphics-worlds-perf">0 / 14 completed</span>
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
      <div class="lp-step" data-lp-step="w11">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="w11" data-lp-track="graphics-worlds-perf">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">08</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../world/landscape-foliage/index.html">Landscape &amp; Foliage</a>
          <p class="lp-step-desc">Sculpt terrain, paint landscape layers, and place foliage efficiently alongside World Partition streaming.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="w8">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="w8" data-lp-track="graphics-worlds-perf">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">09</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../world/pcg/index.html">PCG Framework</a>
          <p class="lp-step-desc">Scatter biomes, props, and structures procedurally with editor and runtime PCG graphs.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="w12">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="w12" data-lp-track="graphics-worlds-perf">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">10</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../world/instancing-large-worlds/index.html">Instancing &amp; Large Worlds</a>
          <p class="lp-step-desc">Use Instanced Static Meshes, HISM, and Nanite foliage to render huge numbers of repeated objects within budget.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="w9">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="w9" data-lp-track="graphics-worlds-perf">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">11</span>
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
          <span class="lp-num">12</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../reference/cvar-console-finder/index.html">CVar &amp; Console Command Finder</a>
          <p class="lp-step-desc">Keep essential Lumen, Nanite, VSM, PSO, and stat profiling commands at your fingertips.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="w13">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="w13" data-lp-track="graphics-worlds-perf">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">13</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../build/troubleshooting-matrix/index.html">Troubleshooting Matrix</a>
          <p class="lp-step-desc">Track down rendering symptoms such as Lumen noise, shadow artifacts, shader compilation hitches, and PSO stutter.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="w14">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="w14" data-lp-track="graphics-worlds-perf">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">14</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../../api/classes/index.html">Class &amp; Module Reference</a>
          <p class="lp-step-desc">Look up rendering and world classes such as <a href="../../../api/classes/UStaticMesh/index.html">UStaticMesh</a>, <a href="../../../api/classes/UMaterialInstanceDynamic/index.html">UMaterialInstanceDynamic</a>, <a href="../../../api/classes/UNiagaraComponent/index.html">UNiagaraComponent</a>, <a href="../../../api/classes/UPostProcessComponent/index.html">UPostProcessComponent</a>, and <a href="../../../api/classes/UWorldPartitionSubsystem/index.html">UWorldPartitionSubsystem</a>.</p>
        </div>
      </div>
    </div>
  </section>
  <section class="lp-track accent-emerald" data-lp-track-card="tetris-tutorial">
    <div class="lp-track-head">
      <div>
        <div class="lp-track-meta">
          <span class="lp-audience">Hands-On Game Project · C++ &amp; Blueprints</span>
          <span class="lp-duration">Project-based</span>
        </div>
        <h3>Tetris Tutorial (C++ &amp; UMG GUI)</h3>
        <p class="lp-track-intro">Build a complete, playable Tetris game in Unreal Engine 5.9 from a blank C++ project to a packaged build. Follow the full walkthrough step by step: the 10×20 playfield and tetromino logic in C++, Enhanced Input and game flow, a deep dive into the UMG GUI for the Tetris HUD and menus, Blueprint node graphs alongside the C++, and PIE testing.</p>
      </div>
      <div class="lp-track-progress">
        <span class="lp-track-count" data-lp-track-count="tetris-tutorial">0 / 8 completed</span>
        <div class="progress-track sm"><div class="progress-fill" data-lp-track-bar="tetris-tutorial" style="width:0%"></div></div>
      </div>
    </div>
    <div class="lp-steps">
      <div class="lp-step" data-lp-step="b1">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="b1" data-lp-track="tetris-tutorial">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">01</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../tutorials/build-tetris-cpp-umg/index.html#1-project-setup-and-build-cs">Set Up the Tetris C++ Project</a>
          <p class="lp-step-desc">Create the blank UE 5.9 C++ project, add the <code>UMG</code>, <code>Slate</code>, <code>SlateCore</code>, and <code>EnhancedInput</code> modules to <code>Tetris59.Build.cs</code>, and lay out the Tetris source folders.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="b2">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="b2" data-lp-track="tetris-tutorial">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">02</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../tutorials/build-tetris-cpp-umg/index.html#2-architecture-overview">Plan the Tetris Architecture</a>
          <p class="lp-step-desc">See how <code>ATetrisBoard</code>, <code>ATetrisGameMode</code>, <code>ATetrisPlayerController</code>, and the HUD and menu widgets split responsibilities, and how delegates connect gameplay to the GUI.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="b3">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="b3" data-lp-track="tetris-tutorial">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">03</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../tutorials/build-tetris-cpp-umg/index.html#3-the-playfield-and-tetromino-logic-in-c-atetrisboard">Build the Playfield &amp; Tetromino Logic in C++</a>
          <p class="lp-step-desc">Write <code>TetrisTypes.h</code> and <code>ATetrisBoard</code>: the 10×20 grid, piece spawning, movement, rotation, gravity drops, line clears, scoring, and Instanced Static Mesh rendering.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="b4">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="b4" data-lp-track="tetris-tutorial">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">04</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../tutorials/build-tetris-cpp-umg/index.html#4-enhanced-input-and-game-flow-atetrisplayercontroller-and-atetrisgame">Add Enhanced Input &amp; Game Flow</a>
          <p class="lp-step-desc">Map move, rotate, soft drop, hard drop, and pause to Input Actions, and drive the Title, Playing, Paused, and Game Over states from <code>ATetrisPlayerController</code> and <code>ATetrisGameMode</code>.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="b5">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="b5" data-lp-track="tetris-tutorial">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">05</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../tutorials/build-tetris-cpp-umg/index.html#5-mastering-unreal-s-umg-gui-deep-dive">Build the Tetris HUD &amp; Menus in UMG</a>
          <p class="lp-step-desc">UMG GUI deep dive: Canvas Slots, Anchors and Alignment, the Designer walkthrough for <code>WBP_TetrisHUD</code> and <code>WBP_TetrisMenu</code>, C++ <code>BindWidget</code>, the 4×4 Next Piece grid, and Input Mode &amp; focus switching.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="b6">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="b6" data-lp-track="tetris-tutorial">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">06</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../tutorials/build-tetris-cpp-umg/index.html#6-blueprint-equivalents-and-visual-node-graphs">Recreate Tetris Input &amp; HUD Setup in Blueprints</a>
          <p class="lp-step-desc">Follow the Blueprint node graphs that bind Enhanced Input to Tetris actions and create and bind <code>WBP_TetrisHUD</code>, so you can compare the Blueprint workflow with the C++ code.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="b7">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="b7" data-lp-track="tetris-tutorial">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">07</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../tutorials/build-tetris-cpp-umg/index.html#7-pie-testing-common-umg-pitfalls-and-next-steps">Play-Test Tetris &amp; Fix Common UMG Pitfalls</a>
          <p class="lp-step-desc">Wire <code>BP_TetrisPlayerController</code> and <code>BP_TetrisGameMode</code>, run the PIE checklist, fix common UMG problems, and try extensions like a ghost piece, hold piece, line-clear audio, and saved high scores.</p>
        </div>
      </div>
      <div class="lp-step" data-lp-step="b8">
        <label class="lp-check-wrap">
          <input type="checkbox" class="lp-box" data-lp-id="b8" data-lp-track="tetris-tutorial">
          <span class="lp-check" aria-hidden="true"></span>
          <span class="lp-num">08</span>
        </label>
        <div class="lp-step-body">
          <a class="lp-step-link" href="../../build/packaging/index.html">Package &amp; Ship Your Tetris Build</a>
          <p class="lp-step-desc">Cook content, set the Tetris default map, and export a standalone Windows/Linux/macOS build of your finished Tetris game.</p>
        </div>
      </div>
    </div>
  </section>
</div>

## How to Pick the Right Track

- **New to game engines or new to Unreal?** Start with **Zero to First Game**. It avoids C++ compiler setup on day one and gets you shipping a playable Blueprint mini-game quickly so the editor feels familiar before you dive deeper.
- **Experienced in Godot or Unity?** Choose **Coming from Godot or Unity**. It skips generic game-dev basics and focuses immediately on the concepts that differ most in Unreal: the Gameplay Framework (`GameMode` vs. `PlayerController` vs. `Pawn`), `.uasset` packaging, Data Assets, and Chaos collision channels.
- **Comfortable with Blueprints and ready for native code?** Follow **Blueprint to C++**. You will learn why Unreal uses `UCLASS`/`UPROPERTY` macros for garbage collection and serialization, how to expose C++ cleanly back to designers, and how to compare everyday patterns side by side.
- **Focused on visuals, environments, or frame-rate budgets?** Take **Graphics, Worlds & Performance**. It pairs rendering fundamentals (Nanite, Lumen, Substrate, MegaLights) directly with profiling tools so every visual upgrade stays within your frame budget.
- **Want to learn by building a complete game in C++?** Finish with the **Tetris Tutorial (C++ & UMG GUI)** and [Build Tetris in Unreal Engine 5.9 (C++ & UMG GUI)](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/tutorials/build-tetris-cpp-umg/). You will see how C++ gameplay logic, Enhanced Input, Instanced Static Meshes, and Unreal's UMG GUI fit together in one complete Tetris project—with Blueprint node graphs alongside it.

## Study Tips for Retaining Unreal Engine 5.9

1. **Build a sandbox project alongside your track.** Create one scratch UE 5.9 project with Starter Content enabled and test every guide's example inside a dedicated level map (`L_InputTest`, `L_TraceTest`, `L_LumenTest`).
2. **Use the Copy as Markdown button when working with AI coding assistants.** Every guide page now includes a one-click **Copy as Markdown** button at the top, and the entire documentation set is indexed in `llms.txt` so you can keep your assistant grounded in verified UE 5.9 APIs instead of outdated UE4 patterns.
3. **Profile early, not at the end.** Even in beginner prototypes, get in the habit of opening the PIE console (`~`) and typing `stat unit` so you develop an intuition for Game Thread vs. GPU time.
4. **Mix Blueprints and C++ intentionally.** Shipping UE 5.9 projects rarely use 100% Blueprint or 100% C++. Put heavy math, core base classes, replication, and data structures in C++, and let Blueprints handle level wiring, asset references, UI layout, and rapid iteration.

When you finish a track, explore the [Class & Module Reference](../../../api/classes/) (458 classes across 71 modules) and [C++ API Explorer](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/reference/api-guide/), bookmark the interactive [Specifier Finder](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/reference/specifier-finder/), [C++ / UHT / Linker Error Decoder](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/cpp-error-decoder/), and [CVar & Console Command Finder](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/reference/cvar-console-finder/), or dive into specialized C++ guides like [UMG GUI Mastery](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/audio-ui/umg-gui-mastery/), [Procedural Mesh & Geometry Script](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/rendering/procedural-mesh-geometry-script/), [Async Loading & Multithreading](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/async-loading-multithreading/), [Garbage Collection & Crash Prevention](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/garbage-collection-crash-prevention/), [Plugins & Modular C++ Architecture](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/plugins-modules-architecture/), and [Chaos Vehicles & Physics Destruction](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/chaos-vehicles-destruction/).
