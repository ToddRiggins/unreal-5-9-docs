---
title: "UE 5.9 Troubleshooting Matrix (Symptom → Cause → Fix)"
navTitle: "Troubleshooting Matrix"
description: "Searchable, filterable Unreal Engine 5.9 troubleshooting matrix: 45 verified symptoms mapped to likely causes, fixes, related console commands, and the guide that explains each one."
section: build
order: 8
level: Intermediate
tags: [troubleshooting, debugging, lumen, nanite, pso, packaging, replication, physics, blueprints, cpp]
updated: "2026-12-29"
badge: "Interactive"
official:
  - title: "Unreal Engine 5.9 Documentation"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-5-9-documentation?application_version=5.9"
  - title: "PSO Precaching for Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/pso-precaching-for-unreal-engine?application_version=5.9"
  - title: "Dealing with a GPU Crash When Using Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/dealing-with-a-gpu-crash-when-using-unreal-engine?application_version=5.9"
---

Find the symptom you are seeing, read the likely cause, and apply the fix. This matrix lists **45 verified Unreal Engine 5.9 issues** collected from the troubleshooting tables and pitfalls checklists in this manual's guides. Type in the search box to filter by symptom, error text, or command, or pick a category pill. Where a console command helps, click **Copy** to paste it into the console, and use **Open the related guide** to read the full explanation.

## How to use this matrix

1. **Read the first error, not the cascade.** Check the Output Log or `Saved/Logs/<ProjectName>.log` and start from the first `Error:` line.
2. **Search for the symptom** below, for example `black screen`, `Accessed None`, or `overlap`.
3. **Isolate rendering problems** by toggling show flags (`ShowFlag.<Name> 0`) or `r.` CVars and seeing whether the artifact disappears. These need a build with console commands and are unavailable in Shipping.
4. **Verify the fix in the build that failed**, not only in the editor. Packaged-only problems often come from cooking, prerequisites, or Shipping restrictions.

## Symptom → Cause → Fix matrix

<div class="interactive-tool ts-matrix" data-ts-matrix>
  <div class="tool-toolbar">
    <div class="tool-search-wrap">
      <input type="search" class="tool-search" data-ts-search placeholder="Search a symptom, error, or command (e.g. black screen, DXGI_ERROR_DEVICE_REMOVED, RPC, NavMesh)…" aria-label="Search troubleshooting symptoms" autocomplete="off">
    </div>
    <div class="tool-count" data-ts-count aria-live="polite">Showing <strong>45</strong> of 45 issues</div>
  </div>
  <div class="cvar-pills ts-pills" role="group" aria-label="Filter by category">
      <button type="button" class="cvar-pill ts-pill active" data-ts-filter="All" aria-pressed="true">All <span class="cvar-pill-count">45</span></button>
      <button type="button" class="cvar-pill ts-pill" data-ts-filter="Rendering &amp; Lumen" aria-pressed="false">Rendering &amp; Lumen <span class="cvar-pill-count">6</span></button>
      <button type="button" class="cvar-pill ts-pill" data-ts-filter="Nanite" aria-pressed="false">Nanite <span class="cvar-pill-count">5</span></button>
      <button type="button" class="cvar-pill ts-pill" data-ts-filter="Shaders &amp; PSO" aria-pressed="false">Shaders &amp; PSO <span class="cvar-pill-count">4</span></button>
      <button type="button" class="cvar-pill ts-pill" data-ts-filter="Packaging &amp; Builds" aria-pressed="false">Packaging &amp; Builds <span class="cvar-pill-count">6</span></button>
      <button type="button" class="cvar-pill ts-pill" data-ts-filter="Networking &amp; Replication" aria-pressed="false">Networking &amp; Replication <span class="cvar-pill-count">7</span></button>
      <button type="button" class="cvar-pill ts-pill" data-ts-filter="Physics &amp; Chaos" aria-pressed="false">Physics &amp; Chaos <span class="cvar-pill-count">5</span></button>
      <button type="button" class="cvar-pill ts-pill" data-ts-filter="Blueprints &amp; C++" aria-pressed="false">Blueprints &amp; C++ <span class="cvar-pill-count">6</span></button>
      <button type="button" class="cvar-pill ts-pill" data-ts-filter="Editor &amp; Assets" aria-pressed="false">Editor &amp; Assets <span class="cvar-pill-count">6</span></button>
  </div>
  <div class="ts-list">
<article class="ts-card" data-ts-cat="Rendering &amp; Lumen" data-search="rendering &amp; lumen lumen indirect lighting looks noisy or grainy final gather quality is too low for the scene, or tiny, very bright emissive emitters are lighting the scene through final gather. raise **final gather quality** in the post process volume (higher gpu cost). avoid tiny bright emissive sources, or enlarge and dim them. ">
<div class="ts-card-head"><span class="ts-num">01</span><div class="ts-symptom" role="heading" aria-level="3">Lumen indirect lighting looks noisy or grainy</div><span class="cvar-sub-badge ts-cat">Rendering &amp; Lumen</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>Final Gather quality is too low for the scene, or tiny, very bright emissive emitters are lighting the scene through Final Gather.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Raise <strong>Final Gather Quality</strong> in the Post Process Volume (higher GPU cost). Avoid tiny bright emissive sources, or enlarge and dim them.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:rendering/lumen">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Rendering &amp; Lumen" data-search="rendering &amp; lumen light leaks into large interiors such as caves **max trace distance** is too small, so lumen traces end before they hit the surrounding geometry. screen traces can also cause view-dependent leaks. increase **max trace distance** in the post process volume (larger values cost more). disable **screen traces** temporarily to diagnose light leaks or measure the full ray-traced cost. ">
<div class="ts-card-head"><span class="ts-num">02</span><div class="ts-symptom" role="heading" aria-level="3">Light leaks into large interiors such as caves</div><span class="cvar-sub-badge ts-cat">Rendering &amp; Lumen</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd><strong>Max Trace Distance</strong> is too small, so Lumen traces end before they hit the surrounding geometry. Screen traces can also cause view-dependent leaks.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Increase <strong>Max Trace Distance</strong> in the Post Process Volume (larger values cost more). Disable <strong>Screen Traces</strong> temporarily to diagnose light leaks or measure the full ray-traced cost.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:rendering/lumen">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Rendering &amp; Lumen" data-search="rendering &amp; lumen interiors go black because skylight is shadowed lumen solves sky lighting with sky shadowing in final gather, so enclosed interiors are naturally darker than outdoors. use the non-physical **skylight leaking**, **skylight leaking tint**, and **full skylight leaking distance** controls in the post process volume to leak sky light into interiors. ">
<div class="ts-card-head"><span class="ts-num">03</span><div class="ts-symptom" role="heading" aria-level="3">Interiors go black because skylight is shadowed</div><span class="cvar-sub-badge ts-cat">Rendering &amp; Lumen</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>Lumen solves sky lighting with sky shadowing in Final Gather, so enclosed interiors are naturally darker than outdoors.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Use the non-physical <strong>Skylight Leaking</strong>, <strong>Skylight Leaking Tint</strong>, and <strong>Full Skylight Leaking Distance</strong> controls in the Post Process Volume to leak sky light into interiors.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:rendering/lumen">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Rendering &amp; Lumen" data-search="rendering &amp; lumen lighting takes seconds to settle after the sun or a light changes lumen is built around temporal caches, so global lighting changes propagate over multiple frames. raise **lumen scene lighting update speed** and **final gather lighting update speed** to shorten the delay, at a higher gpu cost. ">
<div class="ts-card-head"><span class="ts-num">04</span><div class="ts-symptom" role="heading" aria-level="3">Lighting takes seconds to settle after the sun or a light changes</div><span class="cvar-sub-badge ts-cat">Rendering &amp; Lumen</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>Lumen is built around temporal caches, so global lighting changes propagate over multiple frames.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Raise <strong>Lumen Scene Lighting Update Speed</strong> and <strong>Final Gather Lighting Update Speed</strong> to shorten the delay, at a higher GPU cost.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:rendering/lumen">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Rendering &amp; Lumen" data-search="rendering &amp; lumen lumen costs too much gpu time high trace and cache budgets, hwrt scene updates (expensive above 100,000 instances), or hit lighting instead of surface cache ray lighting. profile with stat gpu / profilegpu and set r.lumen.asynccompute 0 while profiling so overlapping passes do not skew timings. lower lumen quality via scalability (sg.globalilluminationquality, sg.reflectionquality), use surface cache ray lighting, and lower quality in distant post process volume zones. r.lumen.asynccompute 0 stat gpu">
<div class="ts-card-head"><span class="ts-num">05</span><div class="ts-symptom" role="heading" aria-level="3">Lumen costs too much GPU time</div><span class="cvar-sub-badge ts-cat">Rendering &amp; Lumen</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>High trace and cache budgets, HWRT scene updates (expensive above 100,000 instances), or hit lighting instead of Surface Cache ray lighting.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Profile with <code>stat gpu</code> / <code>ProfileGPU</code> and set <code>r.Lumen.AsyncCompute 0</code> while profiling so overlapping passes do not skew timings. Lower Lumen quality via scalability (<code>sg.GlobalIlluminationQuality</code>, <code>sg.ReflectionQuality</code>), use Surface Cache ray lighting, and lower quality in distant Post Process Volume zones.</dd></div>
</dl>
<div class="ts-cmds"><span class="ts-cmds-label">Try</span><span class="ts-cmd"><code>r.Lumen.AsyncCompute 0</code><button type="button" class="cvar-copy-btn" data-copy-text="r.Lumen.AsyncCompute 0" aria-label="Copy r.Lumen.AsyncCompute 0">Copy</button></span><span class="ts-cmd"><code>stat gpu</code><button type="button" class="cvar-copy-btn" data-copy-text="stat gpu" aria-label="Copy stat gpu">Copy</button></span></div>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:rendering/lumen">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Rendering &amp; Lumen" data-search="rendering &amp; lumen crash or log mentions dxgi_error_device_removed a gpu timeout (tdr, often logged as dxgi_error_device_hung) or a gpu page fault. causes include extremely dense non-nanite meshes, an infinite loop in a custom hlsl node, an overlong niagara gpu system or rdg pass, driver bugs, overheating, or vram exhaustion. update the gpu driver and note its version, confirm the error in the latest saved/logs file, reproduce with -gpucrashdebugging, isolate the triggering content, and capture with pix or renderdoc if needed. ">
<div class="ts-card-head"><span class="ts-num">06</span><div class="ts-symptom" role="heading" aria-level="3">Crash or log mentions DXGI_ERROR_DEVICE_REMOVED</div><span class="cvar-sub-badge ts-cat">Rendering &amp; Lumen</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>A GPU timeout (TDR, often logged as <code>DXGI_ERROR_DEVICE_HUNG</code>) or a GPU page fault. Causes include extremely dense non-Nanite meshes, an infinite loop in a custom HLSL node, an overlong Niagara GPU system or RDG pass, driver bugs, overheating, or VRAM exhaustion.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Update the GPU driver and note its version, confirm the error in the latest <code>Saved/Logs</code> file, reproduce with <code>-gpucrashdebugging</code>, isolate the triggering content, and capture with PIX or RenderDoc if needed.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:build/debugging-troubleshooting">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Nanite" data-search="nanite nanite mesh renders with the default gray material the material uses a blend mode other than **opaque** or **masked**. nanite assigns a default material and writes a warning to the output log. change the material's blend mode to opaque or masked, then check the output log for the nanite warning. ">
<div class="ts-card-head"><span class="ts-num">07</span><div class="ts-symptom" role="heading" aria-level="3">Nanite mesh renders with the default gray material</div><span class="cvar-sub-badge ts-cat">Nanite</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>The material uses a blend mode other than <strong>Opaque</strong> or <strong>Masked</strong>. Nanite assigns a default material and writes a warning to the Output Log.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Change the material's blend mode to Opaque or Masked, then check the Output Log for the Nanite warning.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:rendering/nanite">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Nanite" data-search="nanite world position offset displacement makes nanite clusters pop wpo-displaced nanite meshes split into smaller clusters with individual bounds that are culled separately. clamp displacement with **max world position offset displacement** and inspect the result with the out of bounds pixels visualization. ">
<div class="ts-card-head"><span class="ts-num">08</span><div class="ts-symptom" role="heading" aria-level="3">World Position Offset displacement makes Nanite clusters pop</div><span class="cvar-sub-badge ts-cat">Nanite</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>WPO-displaced Nanite meshes split into smaller clusters with individual bounds that are culled separately.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Clamp displacement with <strong>Max World Position Offset Displacement</strong> and inspect the result with the Out of Bounds Pixels visualization.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:rendering/nanite">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Nanite" data-search="nanite artifacts on a nanite mesh using parallax occlusion mapping or custom nodes custom expression nodes (and functions that use them, such as parallax occlusion mapping) can produce artifacts because nanite does not yet have analytic derivative support. simplify the material graph or move the detail into static displacement. ">
<div class="ts-card-head"><span class="ts-num">09</span><div class="ts-symptom" role="heading" aria-level="3">Artifacts on a Nanite mesh using Parallax Occlusion Mapping or Custom nodes</div><span class="cvar-sub-badge ts-cat">Nanite</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>Custom expression nodes (and functions that use them, such as Parallax Occlusion Mapping) can produce artifacts because Nanite does not yet have analytic derivative support.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Simplify the material graph or move the detail into static displacement.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:rendering/nanite">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Nanite" data-search="nanite nanite does not work with the project's renderer setup nanite does not support forward rendering, stereo rendering for vr, msaa, lighting channels, or view-specific filtering with minimum screen radius or distance culling. use the deferred renderer with the supported settings, or disable nanite on the affected meshes. ">
<div class="ts-card-head"><span class="ts-num">10</span><div class="ts-symptom" role="heading" aria-level="3">Nanite does not work with the project's renderer setup</div><span class="cvar-sub-badge ts-cat">Nanite</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>Nanite does not support Forward Rendering, stereo rendering for VR, MSAA, Lighting Channels, or view-specific filtering with Minimum Screen Radius or Distance culling.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Use the deferred renderer with the supported settings, or disable Nanite on the affected meshes.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:rendering/nanite">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Nanite" data-search="nanite ray-traced nanite geometry looks low detail or uses too much memory ray tracing against nanite meshes falls back to the nanite fallback mesh by default. enable **generate ray tracing proxies**, lower **fallback relative error** (uses more source triangles), or try the experimental r.raytracing.nanite.mode 1 path, which traces native nanite geometry with less gpu memory than a zero-error fallback mesh. r.raytracing.nanite.mode 1">
<div class="ts-card-head"><span class="ts-num">11</span><div class="ts-symptom" role="heading" aria-level="3">Ray-traced Nanite geometry looks low detail or uses too much memory</div><span class="cvar-sub-badge ts-cat">Nanite</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>Ray tracing against Nanite meshes falls back to the Nanite fallback mesh by default.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Enable <strong>Generate Ray Tracing Proxies</strong>, lower <strong>Fallback Relative Error</strong> (uses more source triangles), or try the experimental <code>r.RayTracing.Nanite.Mode 1</code> path, which traces native Nanite geometry with less GPU memory than a zero-error fallback mesh.</dd></div>
</dl>
<div class="ts-cmds"><span class="ts-cmds-label">Try</span><span class="ts-cmd"><code>r.RayTracing.Nanite.Mode 1</code><button type="button" class="cvar-copy-btn" data-copy-text="r.RayTracing.Nanite.Mode 1" aria-label="Copy r.RayTracing.Nanite.Mode 1">Copy</button></span></div>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:rendering/nanite">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Shaders &amp; PSO" data-search="shaders &amp; pso shader compilation stutter or hitches during gameplay materials or pipeline states compile at runtime, and first-use effects are not warmed up. cook for the shipping platform, enable shader pipeline caching and pso precaching (r.psoprecaching, enabled by default where supported), and warm up effects during loading. r.psoprecaching">
<div class="ts-card-head"><span class="ts-num">12</span><div class="ts-symptom" role="heading" aria-level="3">Shader compilation stutter or hitches during gameplay</div><span class="cvar-sub-badge ts-cat">Shaders &amp; PSO</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>Materials or pipeline states compile at runtime, and first-use effects are not warmed up.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Cook for the shipping platform, enable shader pipeline caching and PSO precaching (<code>r.PSOPrecaching</code>, enabled by default where supported), and warm up effects during loading.</dd></div>
</dl>
<div class="ts-cmds"><span class="ts-cmds-label">Try</span><span class="ts-cmd"><code>r.PSOPrecaching</code><button type="button" class="cvar-copy-btn" data-copy-text="r.PSOPrecaching" aria-label="Copy r.PSOPrecaching">Copy</button></span></div>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:build/debugging-troubleshooting">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Shaders &amp; PSO" data-search="shaders &amp; pso pop-in or hitches right after a loading screen components such as landscape cannot safely skip drawing or swap to a default material while their psos are still compiling. poll fshaderpipelinecache::numprecompilesremaining() and keep the initial loading screen up until it reaches 0. ">
<div class="ts-card-head"><span class="ts-num">13</span><div class="ts-symptom" role="heading" aria-level="3">Pop-in or hitches right after a loading screen</div><span class="cvar-sub-badge ts-cat">Shaders &amp; PSO</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>Components such as Landscape cannot safely skip drawing or swap to a default material while their PSOs are still compiling.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Poll <code>FShaderPipelineCache::NumPrecompilesRemaining()</code> and keep the initial loading screen up until it reaches <code>0</code>.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:build/debugging-troubleshooting">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Shaders &amp; PSO" data-search="shaders &amp; pso shaders recompile on every launch, or materials show errors after an update the derived data cache (ddc) is corrupted. run the ddc commandlet (-run=deriveddatacache, optionally -fill) or clear the local ddc; -ddc=noshared bypasses the shared ddc. filesystem ddc is deprecated in 5.9 in favor of zen/cloud ddc, so check your ddc configuration. ">
<div class="ts-card-head"><span class="ts-num">14</span><div class="ts-symptom" role="heading" aria-level="3">Shaders recompile on every launch, or materials show errors after an update</div><span class="cvar-sub-badge ts-cat">Shaders &amp; PSO</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>The derived data cache (DDC) is corrupted.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Run the DDC commandlet (<code>-run=DerivedDataCache</code>, optionally <code>-fill</code>) or clear the local DDC; <code>-ddc=noshared</code> bypasses the shared DDC. FileSystem DDC is deprecated in 5.9 in favor of Zen/Cloud DDC, so check your DDC configuration.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:build/debugging-troubleshooting">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Shaders &amp; PSO" data-search="shaders &amp; pso periodic frame hitches with no obvious cause garbage collection, streaming or level loads, first-use shader compilation, or large allocations. use stat unitgraph and stat dumphitches, and look for spikes in the unreal insights frames panel. stat dumphitches stat unitgraph">
<div class="ts-card-head"><span class="ts-num">15</span><div class="ts-symptom" role="heading" aria-level="3">Periodic frame hitches with no obvious cause</div><span class="cvar-sub-badge ts-cat">Shaders &amp; PSO</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>Garbage collection, streaming or level loads, first-use shader compilation, or large allocations.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Use <code>stat unitgraph</code> and <code>stat dumphitches</code>, and look for spikes in the Unreal Insights Frames panel.</dd></div>
</dl>
<div class="ts-cmds"><span class="ts-cmds-label">Try</span><span class="ts-cmd"><code>stat dumphitches</code><button type="button" class="cvar-copy-btn" data-copy-text="stat dumphitches" aria-label="Copy stat dumphitches">Copy</button></span><span class="ts-cmd"><code>stat unitgraph</code><button type="button" class="cvar-copy-btn" data-copy-text="stat unitgraph" aria-label="Copy stat unitgraph">Copy</button></span></div>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:build/profiling-insights">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Packaging &amp; Builds" data-search="packaging &amp; builds &quot;packaging failed&quot; popup with no clear reason the real error is in the log, not the popup. open **show output log** or **window &gt; message log &gt; packaging results** and read from the first error. ">
<div class="ts-card-head"><span class="ts-num">16</span><div class="ts-symptom" role="heading" aria-level="3">&quot;Packaging Failed&quot; popup with no clear reason</div><span class="cvar-sub-badge ts-cat">Packaging &amp; Builds</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>The real error is in the log, not the popup.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Open <strong>Show Output Log</strong> or <strong>Window &gt; Message Log &gt; Packaging Results</strong> and read from the first error.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:build/packaging">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Packaging &amp; Builds" data-search="packaging &amp; builds black screen when the packaged game launches the game default map is unset or was not cooked. set **maps &amp; modes &gt; game default map** and re-cook. ">
<div class="ts-card-head"><span class="ts-num">17</span><div class="ts-symptom" role="heading" aria-level="3">Black screen when the packaged game launches</div><span class="cvar-sub-badge ts-cat">Packaging &amp; Builds</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>The Game Default Map is unset or was not cooked.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Set <strong>Maps &amp; Modes &gt; Game Default Map</strong> and re-cook.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:build/packaging">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Packaging &amp; Builds" data-search="packaging &amp; builds packaged game exits immediately missing prerequisites or a startup crash. run a development build with -log, read the log, and stage prerequisites with -prereqs. test on a machine that has never had unreal editor installed. ">
<div class="ts-card-head"><span class="ts-num">18</span><div class="ts-symptom" role="heading" aria-level="3">Packaged game exits immediately</div><span class="cvar-sub-badge ts-cat">Packaging &amp; Builds</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>Missing prerequisites or a startup crash.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Run a Development build with <code>-log</code>, read the log, and stage prerequisites with <code>-prereqs</code>. Test on a machine that has never had Unreal Editor installed.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:build/packaging">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Packaging &amp; Builds" data-search="packaging &amp; builds cook fails partway through a referenced asset fails to load or compile, or runtime code uses an editor-only module. fix the first error: line in the output log; guard editor-only code with #if with_editor and editor-only build.cs dependencies. ">
<div class="ts-card-head"><span class="ts-num">19</span><div class="ts-symptom" role="heading" aria-level="3">Cook fails partway through</div><span class="cvar-sub-badge ts-cat">Packaging &amp; Builds</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>A referenced asset fails to load or compile, or runtime code uses an editor-only module.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Fix the first <code>Error:</code> line in the Output Log; guard editor-only code with <code>#if WITH_EDITOR</code> and editor-only <code>Build.cs</code> dependencies.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:build/packaging">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Packaging &amp; Builds" data-search="packaging &amp; builds content missing from the packaged build the asset is only referenced dynamically and was never cooked, or on-the-fly cooking hid the problem. reference the asset from a cooked map or add its folder to the directories to always cook, and test with the default cook instead of on-the-fly cooking. ">
<div class="ts-card-head"><span class="ts-num">20</span><div class="ts-symptom" role="heading" aria-level="3">Content missing from the packaged build</div><span class="cvar-sub-badge ts-cat">Packaging &amp; Builds</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>The asset is only referenced dynamically and was never cooked, or on-the-fly cooking hid the problem.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Reference the asset from a cooked map or add its folder to the directories to always cook, and test with the default cook instead of on-the-fly cooking.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:build/debugging-troubleshooting">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Packaging &amp; Builds" data-search="packaging &amp; builds missing modules on startup or plugins fail to load binaries from another engine version, an uncompiled plugin, or an incomplete launcher install. known 5.9 issue: a launcher older than 0.132.0 may install only core components. rebuild the editor target and recompile plugins for 5.9. in the launcher, open **manage modules and plugins** for 5.9 and enable **engine source** and **templates &amp; feature packs**. ">
<div class="ts-card-head"><span class="ts-num">21</span><div class="ts-symptom" role="heading" aria-level="3">Missing modules on startup or plugins fail to load</div><span class="cvar-sub-badge ts-cat">Packaging &amp; Builds</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>Binaries from another engine version, an uncompiled plugin, or an incomplete Launcher install. Known 5.9 issue: a Launcher older than 0.132.0 may install only Core Components.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Rebuild the Editor target and recompile plugins for 5.9. In the Launcher, open <strong>Manage modules and plugins</strong> for 5.9 and enable <strong>Engine Source</strong> and <strong>Templates &amp; Feature Packs</strong>.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:build/debugging-troubleshooting">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Networking &amp; Replication" data-search="networking &amp; replication replicated variable changes on a client never reach other players clients can read replicated state, but their writes never reach the server and are overwritten on the next update. mutate gameplay state only on the server (hasauthority() / role_authority), usually through a server rpc. ">
<div class="ts-card-head"><span class="ts-num">22</span><div class="ts-symptom" role="heading" aria-level="3">Replicated variable changes on a client never reach other players</div><span class="cvar-sub-badge ts-cat">Networking &amp; Replication</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>Clients can read replicated state, but their writes never reach the server and are overwritten on the next update.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Mutate gameplay state only on the server (<code>HasAuthority()</code> / <code>ROLE_Authority</code>), usually through a Server RPC.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:gameplay/networking">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Networking &amp; Replication" data-search="networking &amp; replication server rpc fails silently on a client server rpcs only work when the caller owns the actor. ownership normally flows playercontroller to pawn. set ownership with setowner for spawned objects, or route the input through the playercontroller or pawn. ">
<div class="ts-card-head"><span class="ts-num">23</span><div class="ts-symptom" role="heading" aria-level="3">Server RPC fails silently on a client</div><span class="cvar-sub-badge ts-cat">Networking &amp; Replication</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>Server RPCs only work when the caller owns the actor. Ownership normally flows PlayerController to Pawn.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Set ownership with <code>SetOwner</code> for spawned objects, or route the input through the PlayerController or Pawn.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:gameplay/networking">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Networking &amp; Replication" data-search="networking &amp; replication actor does not replicate at all setreplicates(true) was not called in the c++ constructor (blueprint actors default differently), or super::getlifetimereplicatedprops is not called so parent-class properties stop replicating. call setreplicates(true) explicitly in the constructor and always call super::getlifetimereplicatedprops(outlifetimeprops). ">
<div class="ts-card-head"><span class="ts-num">24</span><div class="ts-symptom" role="heading" aria-level="3">Actor does not replicate at all</div><span class="cvar-sub-badge ts-cat">Networking &amp; Replication</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd><code>SetReplicates(true)</code> was not called in the C++ constructor (Blueprint actors default differently), or <code>Super::GetLifetimeReplicatedProps</code> is not called so parent-class properties stop replicating.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Call <code>SetReplicates(true)</code> explicitly in the constructor and always call <code>Super::GetLifetimeReplicatedProps(OutLifetimeProps)</code>.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:gameplay/networking">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Networking &amp; Replication" data-search="networking &amp; replication server does not react when a replicated value changes onrep functions run on clients when the replicated value changes; on the server they are not called automatically. call your update function directly on the server after changing the value. ">
<div class="ts-card-head"><span class="ts-num">25</span><div class="ts-symptom" role="heading" aria-level="3">Server does not react when a replicated value changes</div><span class="cvar-sub-badge ts-cat">Networking &amp; Replication</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd><code>OnRep</code> functions run on clients when the replicated value changes; on the server they are not called automatically.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Call your update function directly on the server after changing the value.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:gameplay/networking">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Networking &amp; Replication" data-search="networking &amp; replication connection drops after spamming an action tick-based or input-spammed reliable rpcs grow the reliable queue until the connection drops. rate-limit player actions (for example with a fire-rate timer), or use unreliable rpcs or repnotify for cosmetic and frequently resent state. stat net">
<div class="ts-card-head"><span class="ts-num">26</span><div class="ts-symptom" role="heading" aria-level="3">Connection drops after spamming an action</div><span class="cvar-sub-badge ts-cat">Networking &amp; Replication</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>Tick-based or input-spammed Reliable RPCs grow the reliable queue until the connection drops.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Rate-limit player actions (for example with a fire-rate timer), or use Unreliable RPCs or RepNotify for cosmetic and frequently resent state.</dd></div>
</dl>
<div class="ts-cmds"><span class="ts-cmds-label">Try</span><span class="ts-cmd"><code>stat net</code><button type="button" class="cvar-copy-btn" data-copy-text="stat net" aria-label="Copy stat net">Copy</button></span></div>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:gameplay/networking">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Networking &amp; Replication" data-search="networking &amp; replication double damage or double spawns in multiplayer gameplay runs in cosmetic callbacks such as oncomponenthit or overlap on clients as well as on the server. guard server-only gameplay with hasauthority() (or bind only on the server) and replicate the result. ">
<div class="ts-card-head"><span class="ts-num">27</span><div class="ts-symptom" role="heading" aria-level="3">Double damage or double spawns in multiplayer</div><span class="cvar-sub-badge ts-cat">Networking &amp; Replication</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>Gameplay runs in cosmetic callbacks such as <code>OnComponentHit</code> or overlap on clients as well as on the server.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Guard server-only gameplay with <code>HasAuthority()</code> (or bind only on the server) and replicate the result.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:gameplay/networking">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Networking &amp; Replication" data-search="networking &amp; replication abilities do nothing on the owning client (gas) the client never calls initabilityactorinfo. initialize the ability system component on possession on the server and when the playerstate/asc arrives on the client. ">
<div class="ts-card-head"><span class="ts-num">28</span><div class="ts-symptom" role="heading" aria-level="3">Abilities do nothing on the owning client (GAS)</div><span class="cvar-sub-badge ts-cat">Networking &amp; Replication</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>The client never calls <code>InitAbilityActorInfo</code>.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Initialize the Ability System Component on possession on the server and when the PlayerState/ASC arrives on the client.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:gameplay/ability-system">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Physics &amp; Chaos" data-search="physics &amp; chaos overlap events never fire the collision response is block instead of overlap, either component has **generate overlap events** off, neither component is moving or updating overlaps, or the profile is nocollision/physicsonly. set the response to overlap, enable **generate overlap events** on both components, and check the collision profile. ">
<div class="ts-card-head"><span class="ts-num">29</span><div class="ts-symptom" role="heading" aria-level="3">Overlap events never fire</div><span class="cvar-sub-badge ts-cat">Physics &amp; Chaos</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>The collision response is <code>Block</code> instead of <code>Overlap</code>, either component has <strong>Generate Overlap Events</strong> off, neither component is moving or updating overlaps, or the profile is <code>NoCollision</code>/<code>PhysicsOnly</code>.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Set the response to Overlap, enable <strong>Generate Overlap Events</strong> on both components, and check the collision profile.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:gameplay/physics-collision">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Physics &amp; Chaos" data-search="physics &amp; chaos hit events never fire the component is not simulating physics, **simulation generates hit events** (setnotifyrigidbodycollision) is off, or the other body only overlaps. enable physics simulation and **simulation generates hit events** on the component. ">
<div class="ts-card-head"><span class="ts-num">30</span><div class="ts-symptom" role="heading" aria-level="3">Hit events never fire</div><span class="cvar-sub-badge ts-cat">Physics &amp; Chaos</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>The component is not simulating physics, <strong>Simulation Generates Hit Events</strong> (<code>SetNotifyRigidBodyCollision</code>) is off, or the other body only overlaps.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Enable physics simulation and <strong>Simulation Generates Hit Events</strong> on the component.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:gameplay/physics-collision">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Physics &amp; Chaos" data-search="physics &amp; chaos physics object falls through the floor or tunnels through thin walls the floor is queryonly or ignores ecc_physicsbody, the prop spawned inside geometry, or it moves too fast for the simulation step. fix the floor's collision, spawn the prop clear of geometry, enable ccd with setuseccd(true) on fast, small objects, and enable substepping in **project settings &gt; physics** if needed. ">
<div class="ts-card-head"><span class="ts-num">31</span><div class="ts-symptom" role="heading" aria-level="3">Physics object falls through the floor or tunnels through thin walls</div><span class="cvar-sub-badge ts-cat">Physics &amp; Chaos</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>The floor is QueryOnly or ignores <code>ECC_PhysicsBody</code>, the prop spawned inside geometry, or it moves too fast for the simulation step.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Fix the floor's collision, spawn the prop clear of geometry, enable CCD with <code>SetUseCCD(true)</code> on fast, small objects, and enable substepping in <strong>Project Settings &gt; Physics</strong> if needed.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:gameplay/physics-collision">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Physics &amp; Chaos" data-search="physics &amp; chaos setsimulatephysics(true) does nothing the component's mobility is static, or its collision is nocollision or queryonly. set mobility to movable and use a collision profile that enables physics, such as physicsactor. ">
<div class="ts-card-head"><span class="ts-num">32</span><div class="ts-symptom" role="heading" aria-level="3">SetSimulatePhysics(true) does nothing</div><span class="cvar-sub-badge ts-cat">Physics &amp; Chaos</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>The component's mobility is Static, or its collision is <code>NoCollision</code> or <code>QueryOnly</code>.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Set mobility to Movable and use a collision profile that enables physics, such as <code>PhysicsActor</code>.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:gameplay/physics-collision">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Physics &amp; Chaos" data-search="physics &amp; chaos collision changes at runtime do not take effect overlaps are not refreshed after the collision responses change. call updateoverlaps() after changing responses (or use the bupdateoverlaps parameter of setcollisionprofilename). ">
<div class="ts-card-head"><span class="ts-num">33</span><div class="ts-symptom" role="heading" aria-level="3">Collision changes at runtime do not take effect</div><span class="cvar-sub-badge ts-cat">Physics &amp; Chaos</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>Overlaps are not refreshed after the collision responses change.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Call <code>UpdateOverlaps()</code> after changing responses (or use the <code>bUpdateOverlaps</code> parameter of <code>SetCollisionProfileName</code>).</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:gameplay/physics-collision">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Blueprints &amp; C++" data-search="blueprints &amp; c++ accessed none errors in a blueprint an object reference is null when a node tries to use it. guard object references with the **is valid** macro and print a clear message on the is not valid path instead of failing silently. ">
<div class="ts-card-head"><span class="ts-num">34</span><div class="ts-symptom" role="heading" aria-level="3">Accessed None errors in a Blueprint</div><span class="cvar-sub-badge ts-cat">Blueprints &amp; C++</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>An object reference is null when a node tries to use it.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Guard object references with the <strong>Is Valid</strong> macro and print a clear message on the Is Not Valid path instead of failing silently.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:build/debugging-troubleshooting">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Blueprints &amp; C++" data-search="blueprints &amp; c++ blueprint will not compile after a c++ change a reflected member was renamed or removed, a module was stripped, or the parent class is missing. fix or reparent the blueprint, add core redirects for renamed symbols, and make sure the module exists in the cooked target. ">
<div class="ts-card-head"><span class="ts-num">35</span><div class="ts-symptom" role="heading" aria-level="3">Blueprint will not compile after a C++ change</div><span class="cvar-sub-badge ts-cat">Blueprints &amp; C++</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>A reflected member was renamed or removed, a module was stripped, or the parent class is missing.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Fix or reparent the Blueprint, add Core Redirects for renamed symbols, and make sure the module exists in the cooked target.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:build/debugging-troubleshooting">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Blueprints &amp; C++" data-search="blueprints &amp; c++ lnk2019 / lnk2001 undefined reference to undefined symbol linux clang unresolved external symbol a missing module in build.cs, a missing mygame_api export, or a wrong blueprintnativeevent body name. add the dependency to publicdependencymodulenames/privatedependencymodulenames, export the class with your _api macro, and implement foo_implementation for blueprintnativeevent functions and rpcs. ">
<div class="ts-card-head"><span class="ts-num">36</span><div class="ts-symptom" role="heading" aria-level="3">LNK2019 / LNK2001 (MSVC) or undefined reference (Linux clang)</div><span class="cvar-sub-badge ts-cat">Blueprints &amp; C++</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>A missing module in <code>Build.cs</code>, a missing <code>MYGAME_API</code> export, or a wrong <code>BlueprintNativeEvent</code> body name.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Add the dependency to <code>PublicDependencyModuleNames</code>/<code>PrivateDependencyModuleNames</code>, export the class with your <code>_API</code> macro, and implement <code>Foo_Implementation</code> for <code>BlueprintNativeEvent</code> functions and RPCs.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:build/debugging-troubleshooting">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Blueprints &amp; C++" data-search="blueprints &amp; c++ unreal header tool errors around .generated.h .generated.h is not the last include, generated_body() is missing or misplaced, or #pragma once is missing. put #include &quot;myclass.generated.h&quot; last, generated_body() first in the class, and #pragma once at the top. fix only the first error in a cascade and rebuild. ">
<div class="ts-card-head"><span class="ts-num">37</span><div class="ts-symptom" role="heading" aria-level="3">Unreal Header Tool errors around .generated.h</div><span class="cvar-sub-badge ts-cat">Blueprints &amp; C++</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd><code>.generated.h</code> is not the last include, <code>GENERATED_BODY()</code> is missing or misplaced, or <code>#pragma once</code> is missing.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Put <code>#include &quot;MyClass.generated.h&quot;</code> last, <code>GENERATED_BODY()</code> first in the class, and <code>#pragma once</code> at the top. Fix only the first error in a cascade and rebuild.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:cpp/reflection-and-macros">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Blueprints &amp; C++" data-search="blueprints &amp; c++ ide build fails while the editor is open live coding owns the binaries while it is active. press **ctrl+alt+f11** to compile through live coding, or save, close the editor, rebuild, and reopen. ">
<div class="ts-card-head"><span class="ts-num">38</span><div class="ts-symptom" role="heading" aria-level="3">IDE build fails while the editor is open</div><span class="cvar-sub-badge ts-cat">Blueprints &amp; C++</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>On Windows, Live Coding (Live++) owns the binaries while it is active. (Live Coding is Windows-only; on Linux, close the editor before rebuilding.)</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Press <strong>Ctrl+Alt+F11</strong> to compile through Live Coding, or save, close the editor, rebuild, and reopen.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:build/debugging-troubleshooting">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Blueprints &amp; C++" data-search="blueprints &amp; c++ live coding change crashes or does not update instances structural changes (new or removed uproperty/ufunction members, changed layouts) rely on object reinstancing, and constructor defaults changed in a .cpp do not update existing instances. keep object reinstancing on, refresh pointers held to reinstanced objects via reloadreinstancingcompletedelegate and reloadcompletedelegate, change defaults in the .h, and restart the editor after large header refactors. ">
<div class="ts-card-head"><span class="ts-num">39</span><div class="ts-symptom" role="heading" aria-level="3">Live Coding change crashes or does not update instances</div><span class="cvar-sub-badge ts-cat">Blueprints &amp; C++</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>Structural changes (new or removed UPROPERTY/UFUNCTION members, changed layouts) rely on Object Reinstancing, and constructor defaults changed in a <code>.cpp</code> do not update existing instances.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Keep Object Reinstancing on, refresh pointers held to reinstanced objects via <code>ReloadReinstancingCompleteDelegate</code> and <code>ReloadCompleteDelegate</code>, change defaults in the <code>.h</code>, and restart the editor after large header refactors.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:build/debugging-troubleshooting">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Editor &amp; Assets" data-search="editor &amp; assets wasd does nothing in pie, or the cursor is stuck the game does not have mouse control, or the editor is capturing keys. click the viewport, then press **shift+f1** to release the cursor. ">
<div class="ts-card-head"><span class="ts-num">40</span><div class="ts-symptom" role="heading" aria-level="3">WASD does nothing in PIE, or the cursor is stuck</div><span class="cvar-sub-badge ts-cat">Editor &amp; Assets</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>The game does not have mouse control, or the editor is capturing keys.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Click the viewport, then press <strong>Shift+F1</strong> to release the cursor.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:editor/play-in-editor">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Editor &amp; Assets" data-search="editor &amp; assets changes made during pie disappear after stopping pie changes are discarded when play ends unless they are kept. select the actors and use **keep simulation changes** (**k**), or edit defaults and assets instead. ">
<div class="ts-card-head"><span class="ts-num">41</span><div class="ts-symptom" role="heading" aria-level="3">Changes made during PIE disappear after stopping</div><span class="cvar-sub-badge ts-cat">Editor &amp; Assets</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>PIE changes are discarded when play ends unless they are kept.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Select the actors and use <strong>Keep Simulation Changes</strong> (<strong>K</strong>), or edit defaults and assets instead.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:editor/play-in-editor">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Editor &amp; Assets" data-search="editor &amp; assets player spawns inside a wall or uses the wrong gamemode the level's game mode override or player start is wrong, or play started from the camera location. check **world settings &gt; game mode override** and the **default player start**; try default player start instead of camera location. ">
<div class="ts-card-head"><span class="ts-num">42</span><div class="ts-symptom" role="heading" aria-level="3">Player spawns inside a wall or uses the wrong GameMode</div><span class="cvar-sub-badge ts-cat">Editor &amp; Assets</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>The level's Game Mode Override or Player Start is wrong, or play started from the camera location.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Check <strong>World Settings &gt; Game Mode Override</strong> and the <strong>Default Player Start</strong>; try Default Player Start instead of Camera Location.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:editor/play-in-editor">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Editor &amp; Assets" data-search="editor &amp; assets pressing p shows no navmesh no navmeshboundsvolume covers the area (or it is too small or floating), the geometry is not blocking, or navigation needs rebuilding. add or resize the navmeshboundsvolume, check **project settings &gt; navigation system**, and use the navigation visualization. ">
<div class="ts-card-head"><span class="ts-num">43</span><div class="ts-symptom" role="heading" aria-level="3">Pressing P shows no NavMesh</div><span class="cvar-sub-badge ts-cat">Editor &amp; Assets</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>No <code>NavMeshBoundsVolume</code> covers the area (or it is too small or floating), the geometry is not blocking, or navigation needs rebuilding.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Add or resize the NavMeshBoundsVolume, check <strong>Project Settings &gt; Navigation System</strong>, and use the navigation visualization.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:gameplay/ai-navigation">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Editor &amp; Assets" data-search="editor &amp; assets substrate material fails to render dbuffer decals are disabled, the editor was not restarted after enabling substrate, or the gbuffer format does not support the closure count. enable dbuffer decals, restart the editor after enabling substrate, and check that the gbuffer format supports the closure count. ">
<div class="ts-card-head"><span class="ts-num">44</span><div class="ts-symptom" role="heading" aria-level="3">Substrate material fails to render</div><span class="cvar-sub-badge ts-cat">Editor &amp; Assets</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>DBuffer Decals are disabled, the editor was not restarted after enabling Substrate, or the GBuffer format does not support the closure count.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Enable DBuffer Decals, restart the editor after enabling Substrate, and check that the GBuffer format supports the closure count.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:rendering/materials">Open the related guide →</a></div>
</article>
<article class="ts-card" data-ts-cat="Editor &amp; Assets" data-search="editor &amp; assets gpu niagara particles disappear when they move gpu emitters cannot compute bounds dynamically, so particles outside the fixed bounds are culled. set **fixed bounds** large enough to contain the effect. ">
<div class="ts-card-head"><span class="ts-num">45</span><div class="ts-symptom" role="heading" aria-level="3">GPU Niagara particles disappear when they move</div><span class="cvar-sub-badge ts-cat">Editor &amp; Assets</span></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Likely cause</dt><dd>GPU emitters cannot compute bounds dynamically, so particles outside the fixed bounds are culled.</dd></div>
<div class="ts-row ts-fix"><dt>Fix</dt><dd>Set <strong>Fixed Bounds</strong> large enough to contain the effect.</dd></div>
</dl>
<div class="ts-card-foot"><a class="ts-guide-link" href="doc:rendering/niagara">Open the related guide →</a></div>
</article>
  <p class="tool-empty" data-ts-empty hidden>No matching issues. Try a shorter keyword or choose <strong>All</strong>.</p>
  </div>
</div>

## General diagnostic checklist

1. **Reproduce reliably** and record the steps, map, configuration, and platform. Test the packaged build if the problem only happens there.
2. **Classify the failure:** build/UHT, link, Blueprint compile, runtime crash, GPU device-lost, packaging failure, or missing content.
3. **Collect artifacts:** the log, the crash report from `Saved/Crashes`, matching PDBs, and for GPU crashes the driver version and the `-gpucrashdebugging` log.
4. **Check state:** Live Coding after structural edits, stale binaries, stale DDC or cooked content, and missing Launcher components.
5. **Isolate:** disable plugins, reproduce in a blank project, bisect recent commits or assets, and toggle show flags and CVars for rendering issues.

:::tip
Spotted a symptom that belongs here? Use the **Report / Suggest** button at the top of this page to suggest an edit, and include the guide or official source that documents the fix.
:::

## Where to go next

- [Debugging & Common Errors](doc:build/debugging-troubleshooting) — logs, crash reports, symbols, Live Coding, and the common errors table.
- [Packaging, Cooking & Shipping](doc:build/packaging) — packaging logs and common packaging errors.
- [Profiling with Unreal Insights](doc:build/profiling-insights) — diagnosing slow frames and hitches.
- [UE 5.9 CVar & Console Command Finder](doc:reference/cvar-console-finder) — searchable list of verified console variables and stat commands.
- [When to Use What: UE 5.9 Decision Guide](doc:reference/when-to-use-what) — compare architecture options before problems start.
- [UE 5.9 Specifier Finder](doc:reference/specifier-finder) — interactive search and copyable C++ snippets for 70 `UPROPERTY`, `UFUNCTION`, `UCLASS`, `USTRUCT`, and `meta=(...)` specifiers.
- [Unreal C++, UHT & Linker Error Decoder](doc:build/cpp-error-decoder) — interactive lookup for 36 common UHT, `LNK2019`, C++ compile, runtime crash, and UMG errors with copyable fixes.
