---
title: "UE 5.8 → 5.9 Upgrade & Breaking Changes Checklist"
navTitle: "5.8 → 5.9 Checklist"
description: "Interactive UE 5.8 to 5.9 upgrade checklist covering platform SDKs, MegaLights & Substrate shifts, C++ deprecations, Python 3.13, and packaging validation."
section: release
order: 4
level: Intermediate
tags: [upgrade, migration, breaking-changes, deprecations, checklist, 5.9]
updated: "2026-12-30"
badge: "Interactive"
official:
  - title: "Unreal Engine 5.9 Release Notes"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-5-9-release-notes?application_version=5.9"
  - title: "What's New in Unreal Engine 5.9"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/whats-new?application_version=5.9"
---

Use this interactive checklist to walk through every verified breaking change, toolchain bump, rendering default shift, and API deprecation when upgrading a project from **Unreal Engine 5.8 to 5.9**. Check items off as your team completes them—your progress is saved automatically in this browser via `localStorage`.

:::important
Always upgrade on a dedicated version-control branch and keep a working UE 5.8 install until your packaged 5.9 build passes validation. Assets resaved in UE 5.9 are not designed to open in 5.8.
:::

<div class="interactive-tool checklist-widget" data-checklist="ue59-upgrade-checklist-v1">
  <div class="progress-banner">
    <div class="progress-meta">
      <div class="progress-title">Upgrade Progress</div>
      <div class="progress-stats" data-chk-summary><strong>0</strong> / 26 completed (0%)</div>
    </div>
    <div class="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="26" aria-valuenow="0" data-chk-bar-wrap>
      <div class="progress-fill" data-chk-bar style="width:0%"></div>
    </div>
    <div class="progress-actions">
      <button type="button" class="tool-reset-btn" data-chk-reset>Reset Checklist</button>
    </div>
  </div>
  <section class="chk-group" data-chk-group="backup">
    <div class="chk-group-head">
      <h3>1. Backup, Branching &amp; Engine Version Hygiene</h3>
      <span class="chk-group-count" data-chk-group-count="backup">0 / 3</span>
    </div>
    <div class="chk-list">
      <label class="chk-item" data-chk-item="b1">
        <input type="checkbox" class="chk-box" data-chk-id="b1">
        <span class="chk-check" aria-hidden="true"></span>
        <span class="chk-body">
          <span class="chk-head"><strong>Commit all 5.8 work and create a dedicated 5.9 upgrade branch</strong> <span class="chk-tag">Required</span></span>
          <span class="chk-detail">Assets resaved by Unreal Engine 5.9 are not expected to open in 5.8. Keep a tagged 5.8 branch and local 5.8 install until 5.9 passes full validation.</span>
        </span>
      </label>
      <label class="chk-item" data-chk-item="b2">
        <input type="checkbox" class="chk-box" data-chk-id="b2">
        <span class="chk-check" aria-hidden="true"></span>
        <span class="chk-body">
          <span class="chk-head"><strong>Back up untracked config, local plugins, and DerivedDataCache snapshots</strong> <span class="chk-tag">Backup</span></span>
          <span class="chk-detail">Verify .uproject, Config/*.ini, and third-party plugin source are under version control before switching engine association.</span>
        </span>
      </label>
      <label class="chk-item" data-chk-item="b3">
        <input type="checkbox" class="chk-box" data-chk-id="b3">
        <span class="chk-check" aria-hidden="true"></span>
        <span class="chk-body">
          <span class="chk-head"><strong>Evaluate Lore version control on a separate test branch if adopting it</strong> <span class="chk-tag">5.9 VCS</span></span>
          <span class="chk-detail">UE 5.9 brings Epic's open-source Lore plugin into standalone Unreal Engine. Test it separately from your core 5.8 → 5.9 engine migration.</span>
        </span>
      </label>
    </div>
  </section>
  <section class="chk-group" data-chk-group="toolchain">
    <div class="chk-group-head">
      <h3>2. Platform SDKs &amp; Compiler Toolchains</h3>
      <span class="chk-group-count" data-chk-group-count="toolchain">0 / 5</span>
    </div>
    <div class="chk-list">
      <label class="chk-item" data-chk-item="t1">
        <input type="checkbox" class="chk-box" data-chk-id="t1">
        <span class="chk-check" aria-hidden="true"></span>
        <span class="chk-body">
          <span class="chk-head"><strong>Update Visual Studio and Windows SDK</strong> <span class="chk-tag">Windows</span></span>
          <span class="chk-detail">UE 5.9 recommends Visual Studio 2026 (minimum Visual Studio 2022 v17.14) and defaults to Windows SDK 10.0.26100.0. Keep VS 2022 for Nintendo or AGDE below v26.1.102.</span>
        </span>
      </label>
      <label class="chk-item" data-chk-item="t2">
        <input type="checkbox" class="chk-box" data-chk-id="t2">
        <span class="chk-check" aria-hidden="true"></span>
        <span class="chk-body">
          <span class="chk-head"><strong>Verify Clang / LLVM 20.1+ if using bNoStaticDestructors</strong> <span class="chk-tag">Clang</span></span>
          <span class="chk-detail">In UE 5.9, bNoStaticDestructors requires Clang based on LLVM 20.1 or later; earlier Clang versions are refused at build time.</span>
        </span>
      </label>
      <label class="chk-item" data-chk-item="t3">
        <input type="checkbox" class="chk-box" data-chk-id="t3">
        <span class="chk-check" aria-hidden="true"></span>
        <span class="chk-body">
          <span class="chk-head"><strong>Upgrade Xcode for macOS, iOS, and visionOS targets</strong> <span class="chk-tag">Apple</span></span>
          <span class="chk-detail">UE 5.9 recommends Xcode 26.1.1 (minimum Xcode 16 for non-MacAppStore macOS, Xcode 26.1.1 for Mac App Store, Xcode 26.0 for iOS, visionOS 2.4 with Xcode 26.1.1).</span>
        </span>
      </label>
      <label class="chk-item" data-chk-item="t4">
        <input type="checkbox" class="chk-box" data-chk-id="t4">
        <span class="chk-check" aria-hidden="true"></span>
        <span class="chk-body">
          <span class="chk-head"><strong>Verify Android Studio Koala, NDK r27c, and Target SDK 34</strong> <span class="chk-tag">Android</span></span>
          <span class="chk-detail">UE 5.9 targets Android Studio Koala 2024.1.2 Patch 1, Android NDK r27c, and default shipping Target SDK 34.</span>
        </span>
      </label>
      <label class="chk-item" data-chk-item="t5">
        <input type="checkbox" class="chk-box" data-chk-id="t5">
        <span class="chk-check" aria-hidden="true"></span>
        <span class="chk-body">
          <span class="chk-head"><strong>Confirm Linux distro compatibility</strong> <span class="chk-tag">Linux</span></span>
          <span class="chk-detail">UE 5.9 on Linux uses Epic's bundled v26 toolchain (clang++ 20.1.8, x86_64-unknown-linux-gnu, bundled libc++, Rocky Linux 8 sysroot—not system GCC), with Ubuntu 22.04, Rocky Linux 9+, or Red Hat Enterprise Linux 9+ recommended by the 5.9 release notes (Rocky Linux 8 still works) and Vulkan NVIDIA 570+ or AMD RADV 24.2.8+ (25.0.0+ recommended). For cross-compiling from Windows, install the v26_clang-20.1.8-rockylinux8 toolchain.</span>
        </span>
      </label>
    </div>
  </section>
  <section class="chk-group" data-chk-group="rendering">
    <div class="chk-group-head">
      <h3>3. Rendering, MegaLights, Ray Tracing &amp; Substrate</h3>
      <span class="chk-group-count" data-chk-group-count="rendering">0 / 5</span>
    </div>
    <div class="chk-list">
      <label class="chk-item" data-chk-item="r1">
        <input type="checkbox" class="chk-box" data-chk-id="r1">
        <span class="chk-check" aria-hidden="true"></span>
        <span class="chk-body">
          <span class="chk-head"><strong>Audit legacy ray-tracing passes (Shadows, AO, Skylight, Translucency)</strong> <span class="chk-tag">Default Changed</span></span>
          <span class="chk-detail">r.RayTracing.Shadows.Supported, AmbientOcclusion.Supported, Skylight.Supported, and Translucency.Supported default to off in UE 5.9. Migrate ray-traced shadows to MegaLights or explicitly re-enable only where needed.</span>
        </span>
      </label>
      <label class="chk-item" data-chk-item="r2">
        <input type="checkbox" class="chk-box" data-chk-id="r2">
        <span class="chk-check" aria-hidden="true"></span>
        <span class="chk-body">
          <span class="chk-head"><strong>Update renamed MegaLights light-culling CVars in .ini files</strong> <span class="chk-tag">CVar Renamed</span></span>
          <span class="chk-detail">Replace r.MegaLights.LightAttenuationFalloff and r.MegaLights.MinSampleWeight with r.LightCulling.LightAttenuationFalloff and r.LightCulling.MinSampleWeight.</span>
        </span>
      </label>
      <label class="chk-item" data-chk-item="r3">
        <input type="checkbox" class="chk-box" data-chk-id="r3">
        <span class="chk-check" aria-hidden="true"></span>
        <span class="chk-body">
          <span class="chk-head"><strong>Validate Lumen scenes with GPU-driven updates and lighting parity</strong> <span class="chk-tag">Lumen</span></span>
          <span class="chk-detail">Check r.LumenScene.GPUDrivenUpdate and compare key indoor/outdoor shots against 5.8 reference captures for exposure, bounce brightness, and reflection noise.</span>
        </span>
      </label>
      <label class="chk-item" data-chk-item="r4">
        <input type="checkbox" class="chk-box" data-chk-id="r4">
        <span class="chk-check" aria-hidden="true"></span>
        <span class="chk-body">
          <span class="chk-head"><strong>Verify Substrate GBuffer budget and material compilation</strong> <span class="chk-tag">Substrate</span></span>
          <span class="chk-detail">If using Substrate (r.Substrate=1), confirm r.Substrate.BytesPerPixel, r.Substrate.ProjectClosuresPerPixel, and r.Substrate.ProjectGBufferFormat compile cleanly with no unexpected fallback shaders.</span>
        </span>
      </label>
      <label class="chk-item" data-chk-item="r5">
        <input type="checkbox" class="chk-box" data-chk-id="r5">
        <span class="chk-check" aria-hidden="true"></span>
        <span class="chk-body">
          <span class="chk-head"><strong>Re-profile Virtual Shadow Maps and CSM reuse on target GPUs</strong> <span class="chk-tag">Shadows</span></span>
          <span class="chk-detail">Check VSM page pool pressure (r.Shadow.Virtual.Stats) and verify r.Shadow.CSMShadowDepthReuse if using Cascaded Shadow Maps.</span>
        </span>
      </label>
    </div>
  </section>
  <section class="chk-group" data-chk-group="cpp">
    <div class="chk-group-head">
      <h3>4. C++ API Deprecations, Removals &amp; Build Fixes</h3>
      <span class="chk-group-count" data-chk-group-count="cpp">0 / 6</span>
    </div>
    <div class="chk-list">
      <label class="chk-item" data-chk-item="c1">
        <input type="checkbox" class="chk-box" data-chk-id="c1">
        <span class="chk-check" aria-hidden="true"></span>
        <span class="chk-body">
          <span class="chk-head"><strong>Replace deprecated GAS HasReceivedEffectWithPredictedKey calls</strong> <span class="chk-tag">GAS</span></span>
          <span class="chk-detail">Gameplay Ability System deprecates HasReceivedEffectWithPredictedKey in UE 5.9. Audit custom AbilitySystemComponent subclasses and prediction code.</span>
        </span>
      </label>
      <label class="chk-item" data-chk-item="c2">
        <input type="checkbox" class="chk-box" data-chk-id="c2">
        <span class="chk-check" aria-hidden="true"></span>
        <span class="chk-body">
          <span class="chk-head"><strong>Plan migration off TLazyObjectPtr / LazyObjectPtr</strong> <span class="chk-tag">Core</span></span>
          <span class="chk-detail">UE 5.9 introduces LazyObjectPtr deprecation tooling, including a commandlet that scans the Asset Registry to generate GUID → soft object path mappings for conversion on load.</span>
        </span>
      </label>
      <label class="chk-item" data-chk-item="c3">
        <input type="checkbox" class="chk-box" data-chk-id="c3">
        <span class="chk-check" aria-hidden="true"></span>
        <span class="chk-body">
          <span class="chk-head"><strong>Replace deprecated TIsArray templates and Templates/IsArray.h</strong> <span class="chk-tag">Core</span></span>
          <span class="chk-detail">TIsArray, TIsBoundedArray, TIsUnboundedArray, and Templates/IsArray.h are deprecated in UE 5.9; use standard C++ type traits (std::is_array / std::is_bounded_array / std::is_unbounded_array).</span>
        </span>
      </label>
      <label class="chk-item" data-chk-item="c4">
        <input type="checkbox" class="chk-box" data-chk-id="c4">
        <span class="chk-check" aria-hidden="true"></span>
        <span class="chk-body">
          <span class="chk-head"><strong>Update FLogRecord::GetUtf8Format / SetUtf8Format calls</strong> <span class="chk-tag">Logging</span></span>
          <span class="chk-detail">Both methods are deprecated in UE 5.9; switch to FLogRecord::GetFormat and FLogRecord::SetFormat.</span>
        </span>
      </label>
      <label class="chk-item" data-chk-item="c5">
        <input type="checkbox" class="chk-box" data-chk-id="c5">
        <span class="chk-check" aria-hidden="true"></span>
        <span class="chk-body">
          <span class="chk-head"><strong>Remove FileSystem DDC redirection and DDC.MountPak / UnmountPak scripts</strong> <span class="chk-tag">DDC</span></span>
          <span class="chk-detail">UE 5.9 warns on FileSystem DDC usage, removes file system cache redirection from DDC, and removes the DDC.MountPak and DDC.UnmountPak console commands.</span>
        </span>
      </label>
      <label class="chk-item" data-chk-item="c6">
        <input type="checkbox" class="chk-box" data-chk-id="c6">
        <span class="chk-check" aria-hidden="true"></span>
        <span class="chk-body">
          <span class="chk-head"><strong>Replace raw ENGINE_*_VERSION checks with UE_VERSION_* macros</strong> <span class="chk-tag">Macros</span></span>
          <span class="chk-detail">Prefer UE_VERSION_OLDER_THAN / UE_VERSION_NEWER_THAN macros and update any deprecated bulk-data loading or explicit soft-pointer bool casts.</span>
        </span>
      </label>
    </div>
  </section>
  <section class="chk-group" data-chk-group="editor">
    <div class="chk-group-head">
      <h3>5. Editor, Python 3.13, Sequencer &amp; Plugins</h3>
      <span class="chk-group-count" data-chk-group-count="editor">0 / 4</span>
    </div>
    <div class="chk-list">
      <label class="chk-item" data-chk-item="e1">
        <input type="checkbox" class="chk-box" data-chk-id="e1">
        <span class="chk-check" aria-hidden="true"></span>
        <span class="chk-body">
          <span class="chk-head"><strong>Test all Editor Python scripts and third-party wheels under Python 3.13</strong> <span class="chk-tag">Python 3.13</span></span>
          <span class="chk-detail">UE 5.9 upgrades embedded Python to 3.13. Rebuild compiled C-extension wheels and check for removed stdlib modules or syntax warnings.</span>
        </span>
      </label>
      <label class="chk-item" data-chk-item="e2">
        <input type="checkbox" class="chk-box" data-chk-id="e2">
        <span class="chk-check" aria-hidden="true"></span>
        <span class="chk-body">
          <span class="chk-head"><strong>Check Sequencer undo behavior and Control Bus tracks</strong> <span class="chk-tag">Sequencer</span></span>
          <span class="chk-detail">Sequencer no longer re-evaluates on undo by default in UE 5.9, and direct deletion of control bus sections was removed.</span>
        </span>
      </label>
      <label class="chk-item" data-chk-item="e3">
        <input type="checkbox" class="chk-box" data-chk-id="e3">
        <span class="chk-check" aria-hidden="true"></span>
        <span class="chk-body">
          <span class="chk-head"><strong>Verify Skeletal Mesh vertex snapping behavior</strong> <span class="chk-tag">Viewport</span></span>
          <span class="chk-detail">Vertex snapping now snaps to skinned (posed) Skeletal Mesh vertices by default (controlled by Editor.VertexSnapping.UseSkinnedPositions).</span>
        </span>
      </label>
      <label class="chk-item" data-chk-item="e4">
        <input type="checkbox" class="chk-box" data-chk-id="e4">
        <span class="chk-check" aria-hidden="true"></span>
        <span class="chk-body">
          <span class="chk-head"><strong>Check Mutable / Character Customization &amp; experimental 5.9 plugins</strong> <span class="chk-tag">Plugins</span></span>
          <span class="chk-detail">Mutable removes deprecated Int parameter functions (renamed to Enum) and drops its GameFeatures dependency. Keep experimental 5.9 features (Web export, Gaussian Splats, Unreal Animation Framework, Unreal MCP) isolated until tested.</span>
        </span>
      </label>
    </div>
  </section>
  <section class="chk-group" data-chk-group="validate">
    <div class="chk-group-head">
      <h3>6. Clean Rebuild, Packaging &amp; Validation</h3>
      <span class="chk-group-count" data-chk-group-count="validate">0 / 3</span>
    </div>
    <div class="chk-list">
      <label class="chk-item" data-chk-item="v1">
        <input type="checkbox" class="chk-box" data-chk-id="v1">
        <span class="chk-check" aria-hidden="true"></span>
        <span class="chk-body">
          <span class="chk-head"><strong>Delete Binaries, Intermediate, and Saved/ShaderDebugInfo, then regenerate project files</strong> <span class="chk-tag">Build</span></span>
          <span class="chk-detail">Perform a clean compile of Development Editor and target runtime configurations to flush stale 5.8 build artifacts.</span>
        </span>
      </label>
      <label class="chk-item" data-chk-item="v2">
        <input type="checkbox" class="chk-box" data-chk-id="v2">
        <span class="chk-check" aria-hidden="true"></span>
        <span class="chk-body">
          <span class="chk-head"><strong>Recompile core Blueprints and check Output Log for deprecation warnings</strong> <span class="chk-tag">Blueprints</span></span>
          <span class="chk-detail">Open your primary PlayerController, Character, GameMode, AnimBP, and HUD widgets to catch node signature changes or renamed delegates early.</span>
        </span>
      </label>
      <label class="chk-item" data-chk-item="v3">
        <input type="checkbox" class="chk-box" data-chk-id="v3">
        <span class="chk-check" aria-hidden="true"></span>
        <span class="chk-body">
          <span class="chk-head"><strong>Run a packaged Development build smoke test with stat unit &amp; PSO precaching</strong> <span class="chk-tag">PSO &amp; Perf</span></span>
          <span class="chk-detail">Verify cooking, packaging, shader/PSO precaching (r.PSOPrecaching=1), memory snapshots, and key gameplay loops before merging the 5.9 branch.</span>
        </span>
      </label>
    </div>
  </section>
</div>

## High-Impact Changes Explained

While the checklist above tracks your upgrade step by step, a few UE 5.9 changes deserve extra context before you touch production branches.

### Legacy Ray Tracing Defaults vs. MegaLights

In Unreal Engine 5.9, legacy standalone ray-tracing passes—specifically `r.RayTracing.Shadows.Supported`, `r.RayTracing.AmbientOcclusion.Supported`, `r.RayTracing.Skylight.Supported`, and `r.RayTracing.Translucency.Supported`—default to **off** (`0`). Epic directs projects using ray-traced shadows toward **MegaLights** (`r.MegaLights.EnableForProject`), which handles large numbers of shadowed area and local lights more predictably alongside Virtual Shadow Maps and Lumen. If your 5.8 project relied on custom `DefaultEngine.ini` overrides for MegaLights culling, also update the two renamed CVars (`r.MegaLights.LightAttenuationFalloff` and `r.MegaLights.MinSampleWeight`) to `r.LightCulling.LightAttenuationFalloff` and `r.LightCulling.MinSampleWeight`.

### Platform Toolchains and Build Failures

Most day-one compile failures after switching engine association come from mismatched SDKs rather than gameplay code. On Windows, UE 5.9 recommends **Visual Studio 2026** and requires at least **Visual Studio 2022 v17.14** with **Windows SDK 10.0.26100.0** as the default. Projects using `bNoStaticDestructors` must compile with **Clang based on LLVM 20.1 or newer**; older Clang versions are explicitly rejected at build time. On Apple platforms, **Xcode 26.1.1** is recommended across macOS, iOS, and visionOS (with Xcode 26.1.1 mandatory for Mac App Store submissions and Xcode 26.0 minimum for iOS). Android teams should verify **Android Studio Koala 2024.1.2 Patch 1**, **NDK r27c**, and **Target SDK 34**.

### C++ Deprecations and Derived Data Cache (DDC) Cleanup

UE 5.9 cleans up several long-standing core utilities:
- **Derived Data Cache:** FileSystem DDC now emits a deprecation warning, file system cache redirection is removed, and the `DDC.MountPak` and `DDC.UnmountPak` console commands have been removed. Audit any CI scripts or build farm configs that still reference file-system DDC redirects.
- **Core templates & logging:** `TIsArray`, `TIsBoundedArray`, `TIsUnboundedArray`, and `Templates/IsArray.h` are deprecated in favor of standard C++ type traits. On `FLogRecord`, switch `GetUtf8Format` / `SetUtf8Format` to `GetFormat` / `SetFormat`.
- **GAS & LazyObjectPtr:** Gameplay Ability System deprecates `HasReceivedEffectWithPredictedKey`. Projects still referencing `TLazyObjectPtr` can use UE 5.9's new Asset Registry commandlet to generate GUID-to-soft-object-path redirects for conversion on load.

### Embedded Python 3.13 & Editor Automation

Because UE 5.9 upgrades its embedded Python runtime to **Python 3.13**, any Studio pipeline scripts, Unreal MCP custom toolsets, or compiled binary wheels (such as NumPy or Pillow built for Python 3.11) should be tested early in the upgrade branch. See [Python Scripting in the Editor](doc:editor/python-scripting) for UE 5.9 scripting patterns.

## Related Guides

- [Migrating to 5.9: Full Narrative Guide](doc:release/migration-5-8-to-5-9) — deeper walk-through of rollback strategy, lighting comparison, and packaging checks.
- [What's New in Unreal Engine 5.9](doc:release/whats-new-5-9) — feature highlights across Editor, Rendering, Animation, and Framework.
- [UE 5.9 CVar & Console Command Finder](doc:reference/cvar-console-finder) — searchable reference for all rendering, profiling, and PSO CVars.
