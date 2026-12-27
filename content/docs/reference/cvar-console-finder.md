---
title: "UE 5.9 CVar & Console Command Finder"
navTitle: "CVar & Command Finder"
description: "Searchable, filterable reference of verified Unreal Engine 5.9 console variables (CVars) and stat profiling commands across Lumen, Nanite, Substrate, MegaLights, Niagara, Mass, PSO, World Partition, Audio, and Physics."
section: reference
order: 4
level: Intermediate
tags: [cvars, console, commands, lumen, nanite, substrate, niagara, mass, pso, profiling, reference]
updated: "2026-12-26"
badge: "Interactive"
official:
  - title: "Unreal Engine 5.9 Release Notes"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-5-9-release-notes?application_version=5.9"
  - title: "Console Variables and Commands in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/console-variables-in-cplusplus-in-unreal-engine?application_version=5.9"
---

Use this interactive finder to search and filter **110 verified Unreal Engine 5.9 console variables (CVars) and console commands** drawn directly from our UE 5.9 guides and Epic's official 5.9 release notes. Filter by subsystem, search by command name or behavior, jump straight to the guide that explains the feature in depth, or click **Copy** to paste the command directly into the Output Log or Play In Editor (`~`) console.

<div class="interactive-tool cvar-finder" data-cvar-finder>
  <div class="tool-toolbar">
    <div class="tool-search-wrap">
      <input type="search" class="tool-search" data-cvar-search placeholder="Filter by CVar, stat command, or keyword (e.g. Lumen, PSO, MegaLights, stat gpu)…" aria-label="Search CVars and console commands" autocomplete="off">
    </div>
    <div class="tool-count" data-cvar-count>Showing <strong>110</strong> of 110 commands</div>
  </div>
  <div class="cvar-pills" role="group" aria-label="Filter by subsystem">
      <button type="button" class="cvar-pill active" data-cvar-filter="All">All <span class="cvar-pill-count">110</span></button>
      <button type="button" class="cvar-pill" data-cvar-filter="Lumen">Lumen <span class="cvar-pill-count">18</span></button>
      <button type="button" class="cvar-pill" data-cvar-filter="Nanite">Nanite <span class="cvar-pill-count">4</span></button>
      <button type="button" class="cvar-pill" data-cvar-filter="Lighting">Lighting <span class="cvar-pill-count">18</span></button>
      <button type="button" class="cvar-pill" data-cvar-filter="Substrate">Substrate <span class="cvar-pill-count">4</span></button>
      <button type="button" class="cvar-pill" data-cvar-filter="Rendering">Rendering <span class="cvar-pill-count">12</span></button>
      <button type="button" class="cvar-pill" data-cvar-filter="PSO">PSO <span class="cvar-pill-count">8</span></button>
      <button type="button" class="cvar-pill" data-cvar-filter="Niagara">Niagara <span class="cvar-pill-count">3</span></button>
      <button type="button" class="cvar-pill" data-cvar-filter="Mass">Mass <span class="cvar-pill-count">1</span></button>
      <button type="button" class="cvar-pill" data-cvar-filter="World">World <span class="cvar-pill-count">10</span></button>
      <button type="button" class="cvar-pill" data-cvar-filter="Profiling">Profiling <span class="cvar-pill-count">20</span></button>
      <button type="button" class="cvar-pill" data-cvar-filter="Networking">Networking <span class="cvar-pill-count">1</span></button>
      <button type="button" class="cvar-pill" data-cvar-filter="Physics">Physics <span class="cvar-pill-count">2</span></button>
      <button type="button" class="cvar-pill" data-cvar-filter="Audio &amp; UI">Audio &amp; UI <span class="cvar-pill-count">5</span></button>
      <button type="button" class="cvar-pill" data-cvar-filter="Animation">Animation <span class="cvar-pill-count">2</span></button>
      <button type="button" class="cvar-pill" data-cvar-filter="Editor">Editor <span class="cvar-pill-count">2</span></button>
  </div>
  <div class="cvar-list" data-cvar-tbody>
<div class="cvar-row cvar-card" data-sub="Lumen" data-search="r.dynamicglobalilluminationmethod lumen int (0=none, 1=lumen, 2=ssgi) selects the active dynamic global illumination method for the scene.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.DynamicGlobalIlluminationMethod</code>
<span class="cvar-sub-badge">Lumen</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.DynamicGlobalIlluminationMethod" aria-label="Copy r.DynamicGlobalIlluminationMethod">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>int (0=None, 1=Lumen, 2=SSGI)</code></span>
<span class="cvar-desc">Selects the active dynamic global illumination method for the scene. <a class="cvar-guide-link" href="../../reference/console-commands-cvars/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lumen" data-search="r.reflectionmethod lumen int (0=none, 1=lumen, 2=ssr) selects the active dynamic reflection method.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.ReflectionMethod</code>
<span class="cvar-sub-badge">Lumen</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.ReflectionMethod" aria-label="Copy r.ReflectionMethod">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>int (0=None, 1=Lumen, 2=SSR)</code></span>
<span class="cvar-desc">Selects the active dynamic reflection method. <a class="cvar-guide-link" href="../../reference/console-commands-cvars/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lumen" data-search="r.lumen.diffuseindirect.allow lumen bool (0 | 1) enables or disables lumen diffuse indirect global illumination at runtime for quick a/b comparison.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.Lumen.DiffuseIndirect.Allow</code>
<span class="cvar-sub-badge">Lumen</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.Lumen.DiffuseIndirect.Allow" aria-label="Copy r.Lumen.DiffuseIndirect.Allow">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1)</code></span>
<span class="cvar-desc">Enables or disables Lumen diffuse indirect global illumination at runtime for quick A/B comparison. <a class="cvar-guide-link" href="../../reference/console-commands-cvars/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lumen" data-search="r.lumen.reflections.allow lumen bool (0 | 1) enables or disables lumen reflections at runtime.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.Lumen.Reflections.Allow</code>
<span class="cvar-sub-badge">Lumen</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.Lumen.Reflections.Allow" aria-label="Copy r.Lumen.Reflections.Allow">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1)</code></span>
<span class="cvar-desc">Enables or disables Lumen reflections at runtime. <a class="cvar-guide-link" href="../../reference/console-commands-cvars/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lumen" data-search="r.lumen.hardwareraytracing lumen bool (0 | 1) toggles hardware ray tracing for lumen traces (when supported by hardware and project settings).">
<div class="cvar-card-top">
<code class="cvar-cmd">r.Lumen.HardwareRayTracing</code>
<span class="cvar-sub-badge">Lumen</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.Lumen.HardwareRayTracing" aria-label="Copy r.Lumen.HardwareRayTracing">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1)</code></span>
<span class="cvar-desc">Toggles Hardware Ray Tracing for Lumen traces (when supported by hardware and project settings). <a class="cvar-guide-link" href="../../rendering/lumen/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lumen" data-search="r.lumen.hardwareraytracing.maxiterations lumen int caps hardware ray tracing traversal iterations for lumen rays to control gpu cost.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.Lumen.HardwareRayTracing.MaxIterations</code>
<span class="cvar-sub-badge">Lumen</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.Lumen.HardwareRayTracing.MaxIterations" aria-label="Copy r.Lumen.HardwareRayTracing.MaxIterations">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>int</code></span>
<span class="cvar-desc">Caps hardware ray tracing traversal iterations for Lumen rays to control GPU cost. <a class="cvar-guide-link" href="../../rendering/lumen/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lumen" data-search="r.lumen.asynccompute lumen bool (0 | 1) controls whether eligible lumen gpu passes execute on the async compute queue.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.Lumen.AsyncCompute</code>
<span class="cvar-sub-badge">Lumen</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.Lumen.AsyncCompute" aria-label="Copy r.Lumen.AsyncCompute">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1)</code></span>
<span class="cvar-desc">Controls whether eligible Lumen GPU passes execute on the async compute queue. <a class="cvar-guide-link" href="../../rendering/lumen/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lumen" data-search="r.lumen.finalgathermethod lumen int selects the lumen final gather method used to integrate indirect lighting.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.Lumen.FinalGatherMethod</code>
<span class="cvar-sub-badge">Lumen</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.Lumen.FinalGatherMethod" aria-label="Copy r.Lumen.FinalGatherMethod">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>int</code></span>
<span class="cvar-desc">Selects the Lumen final gather method used to integrate indirect lighting. <a class="cvar-guide-link" href="../../rendering/lumen/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lumen" data-search="r.lumen.reflections.maxbounces lumen int sets maximum reflection bounces traced by lumen reflections.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.Lumen.Reflections.MaxBounces</code>
<span class="cvar-sub-badge">Lumen</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.Lumen.Reflections.MaxBounces" aria-label="Copy r.Lumen.Reflections.MaxBounces">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>int</code></span>
<span class="cvar-desc">Sets maximum reflection bounces traced by Lumen Reflections. <a class="cvar-guide-link" href="../../rendering/lumen/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lumen" data-search="r.lumen.reflections.maxroughnesstotraceclamp lumen float (0.0–1.0) clamps the maximum surface roughness that triggers dedicated lumen reflection rays.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.Lumen.Reflections.MaxRoughnessToTraceClamp</code>
<span class="cvar-sub-badge">Lumen</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.Lumen.Reflections.MaxRoughnessToTraceClamp" aria-label="Copy r.Lumen.Reflections.MaxRoughnessToTraceClamp">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>float (0.0–1.0)</code></span>
<span class="cvar-desc">Clamps the maximum surface roughness that triggers dedicated Lumen reflection rays. <a class="cvar-guide-link" href="../../rendering/lumen/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lumen" data-search="r.lumen.screenprobegather.downsamplefactor lumen int (e.g. 16, 32) controls screen probe spacing in pixels for lumen screen probe gather.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.Lumen.ScreenProbeGather.DownsampleFactor</code>
<span class="cvar-sub-badge">Lumen</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.Lumen.ScreenProbeGather.DownsampleFactor" aria-label="Copy r.Lumen.ScreenProbeGather.DownsampleFactor">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>int (e.g. 16, 32)</code></span>
<span class="cvar-desc">Controls screen probe spacing in pixels for Lumen Screen Probe Gather. <a class="cvar-guide-link" href="../../rendering/lumen/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lumen" data-search="r.lumen.screenprobegather.radiancecache.proberesolution lumen int sets the angular resolution of lumen radiance cache probes.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.Lumen.ScreenProbeGather.RadianceCache.ProbeResolution</code>
<span class="cvar-sub-badge">Lumen</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.Lumen.ScreenProbeGather.RadianceCache.ProbeResolution" aria-label="Copy r.Lumen.ScreenProbeGather.RadianceCache.ProbeResolution">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>int</code></span>
<span class="cvar-desc">Sets the angular resolution of Lumen Radiance Cache probes. <a class="cvar-guide-link" href="../../rendering/lumen/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lumen" data-search="r.lumenscene.gpudrivenupdate lumen bool (0 | 1) enables gpu-driven lumen scene updates introduced/expanded for lower cpu overhead.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.LumenScene.GPUDrivenUpdate</code>
<span class="cvar-sub-badge">Lumen</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.LumenScene.GPUDrivenUpdate" aria-label="Copy r.LumenScene.GPUDrivenUpdate">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1)</code></span>
<span class="cvar-desc">Enables GPU-driven Lumen Scene updates introduced/expanded for lower CPU overhead. <a class="cvar-guide-link" href="../../rendering/lumen/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lumen" data-search="r.lumenscene.directlighting.maxlightspertile lumen int caps the number of direct lights evaluated per lumen scene card tile.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.LumenScene.DirectLighting.MaxLightsPerTile</code>
<span class="cvar-sub-badge">Lumen</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.LumenScene.DirectLighting.MaxLightsPerTile" aria-label="Copy r.LumenScene.DirectLighting.MaxLightsPerTile">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>int</code></span>
<span class="cvar-desc">Caps the number of direct lights evaluated per Lumen Scene card tile. <a class="cvar-guide-link" href="../../rendering/lumen/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lumen" data-search="r.lumenscene.directlighting.updatefactor lumen float scales how frequently lumen scene direct lighting surface cache cards refresh.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.LumenScene.DirectLighting.UpdateFactor</code>
<span class="cvar-sub-badge">Lumen</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.LumenScene.DirectLighting.UpdateFactor" aria-label="Copy r.LumenScene.DirectLighting.UpdateFactor">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>float</code></span>
<span class="cvar-desc">Scales how frequently Lumen Scene direct lighting surface cache cards refresh. <a class="cvar-guide-link" href="../../rendering/lumen/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lumen" data-search="r.lumenscene.radiosity.updatefactor lumen float scales the update rate of lumen scene multi-bounce radiosity cards.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.LumenScene.Radiosity.UpdateFactor</code>
<span class="cvar-sub-badge">Lumen</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.LumenScene.Radiosity.UpdateFactor" aria-label="Copy r.LumenScene.Radiosity.UpdateFactor">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>float</code></span>
<span class="cvar-desc">Scales the update rate of Lumen Scene multi-bounce radiosity cards. <a class="cvar-guide-link" href="../../rendering/lumen/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lumen" data-search="sg.globalilluminationquality lumen int (0–4) scalability group quality tier for global illumination (low=0 through cinematic=4).">
<div class="cvar-card-top">
<code class="cvar-cmd">sg.GlobalIlluminationQuality</code>
<span class="cvar-sub-badge">Lumen</span>
<button type="button" class="cvar-copy-btn" data-copy-text="sg.GlobalIlluminationQuality" aria-label="Copy sg.GlobalIlluminationQuality">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>int (0–4)</code></span>
<span class="cvar-desc">Scalability group quality tier for Global Illumination (Low=0 through Cinematic=4). <a class="cvar-guide-link" href="../../rendering/lumen/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lumen" data-search="sg.reflectionquality lumen int (0–4) scalability group quality tier for reflections (low=0 through cinematic=4).">
<div class="cvar-card-top">
<code class="cvar-cmd">sg.ReflectionQuality</code>
<span class="cvar-sub-badge">Lumen</span>
<button type="button" class="cvar-copy-btn" data-copy-text="sg.ReflectionQuality" aria-label="Copy sg.ReflectionQuality">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>int (0–4)</code></span>
<span class="cvar-desc">Scalability group quality tier for Reflections (Low=0 through Cinematic=4). <a class="cvar-guide-link" href="../../rendering/lumen/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Nanite" data-search="r.nanite nanite bool (0 | 1) runtime toggle to enable or disable nanite virtualized geometry rendering.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.Nanite</code>
<span class="cvar-sub-badge">Nanite</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.Nanite" aria-label="Copy r.Nanite">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1)</code></span>
<span class="cvar-desc">Runtime toggle to enable or disable Nanite virtualized geometry rendering. <a class="cvar-guide-link" href="../../reference/console-commands-cvars/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Nanite" data-search="r.nanite.projectenabled nanite bool (0 | 1, config) project-wide config setting enabling nanite support (requires restart when changed).">
<div class="cvar-card-top">
<code class="cvar-cmd">r.Nanite.ProjectEnabled</code>
<span class="cvar-sub-badge">Nanite</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.Nanite.ProjectEnabled" aria-label="Copy r.Nanite.ProjectEnabled">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1, config)</code></span>
<span class="cvar-desc">Project-wide config setting enabling Nanite support (requires restart when changed). <a class="cvar-guide-link" href="../../rendering/nanite/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Nanite" data-search="r.nanite.foliage nanite bool (0 | 1) controls nanite foliage rendering path support.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.Nanite.Foliage</code>
<span class="cvar-sub-badge">Nanite</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.Nanite.Foliage" aria-label="Copy r.Nanite.Foliage">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1)</code></span>
<span class="cvar-desc">Controls Nanite foliage rendering path support. <a class="cvar-guide-link" href="../../rendering/nanite/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Nanite" data-search="r.raytracing.nanite.mode nanite int (0=fallback, 1=preserve area) selects how nanite meshes are represented in hardware ray tracing acceleration structures.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.RayTracing.Nanite.Mode</code>
<span class="cvar-sub-badge">Nanite</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.RayTracing.Nanite.Mode" aria-label="Copy r.RayTracing.Nanite.Mode">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>int (0=Fallback, 1=Preserve Area)</code></span>
<span class="cvar-desc">Selects how Nanite meshes are represented in hardware ray tracing acceleration structures. <a class="cvar-guide-link" href="../../rendering/nanite/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lighting" data-search="r.megalights.enableforproject lighting bool (0 | 1, config) enables megalights for the project to handle many shadowed area and local lights.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.MegaLights.EnableForProject</code>
<span class="cvar-sub-badge">Lighting</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.MegaLights.EnableForProject" aria-label="Copy r.MegaLights.EnableForProject">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1, config)</code></span>
<span class="cvar-desc">Enables MegaLights for the project to handle many shadowed area and local lights. <a class="cvar-guide-link" href="../../rendering/lighting-postprocess/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lighting" data-search="r.lightculling.lightattenuationfalloff lighting float renamed from r.megalights.lightattenuationfalloff in ue 5.9; controls light culling attenuation falloff.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.LightCulling.LightAttenuationFalloff</code>
<span class="cvar-sub-badge">Lighting</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.LightCulling.LightAttenuationFalloff" aria-label="Copy r.LightCulling.LightAttenuationFalloff">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>float</code></span>
<span class="cvar-desc">Renamed from r.MegaLights.LightAttenuationFalloff in UE 5.9; controls light culling attenuation falloff. <a class="cvar-guide-link" href="../../rendering/lighting-postprocess/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lighting" data-search="r.lightculling.minsampleweight lighting float renamed from r.megalights.minsampleweight in ue 5.9; sets minimum sample weight for light culling.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.LightCulling.MinSampleWeight</code>
<span class="cvar-sub-badge">Lighting</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.LightCulling.MinSampleWeight" aria-label="Copy r.LightCulling.MinSampleWeight">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>float</code></span>
<span class="cvar-desc">Renamed from r.MegaLights.MinSampleWeight in UE 5.9; sets minimum sample weight for light culling. <a class="cvar-guide-link" href="../../rendering/lighting-postprocess/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lighting" data-search="r.raytracing.shadows.supported lighting bool (0 | 1, default 0 in 5.9) legacy ray-traced shadows support flag; defaults to off in ue 5.9 in favor of megalights.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.RayTracing.Shadows.Supported</code>
<span class="cvar-sub-badge">Lighting</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.RayTracing.Shadows.Supported" aria-label="Copy r.RayTracing.Shadows.Supported">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1, default 0 in 5.9)</code></span>
<span class="cvar-desc">Legacy ray-traced shadows support flag; defaults to off in UE 5.9 in favor of MegaLights. <a class="cvar-guide-link" href="../../release/migration-5-8-to-5-9/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lighting" data-search="r.raytracing.ambientocclusion.supported lighting bool (0 | 1, default 0 in 5.9) legacy ray-traced ambient occlusion support flag; defaults to off in ue 5.9.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.RayTracing.AmbientOcclusion.Supported</code>
<span class="cvar-sub-badge">Lighting</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.RayTracing.AmbientOcclusion.Supported" aria-label="Copy r.RayTracing.AmbientOcclusion.Supported">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1, default 0 in 5.9)</code></span>
<span class="cvar-desc">Legacy ray-traced ambient occlusion support flag; defaults to off in UE 5.9. <a class="cvar-guide-link" href="../../release/release-notes/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lighting" data-search="r.raytracing.skylight.supported lighting bool (0 | 1, default 0 in 5.9) legacy ray-traced skylight support flag; defaults to off in ue 5.9.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.RayTracing.Skylight.Supported</code>
<span class="cvar-sub-badge">Lighting</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.RayTracing.Skylight.Supported" aria-label="Copy r.RayTracing.Skylight.Supported">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1, default 0 in 5.9)</code></span>
<span class="cvar-desc">Legacy ray-traced skylight support flag; defaults to off in UE 5.9. <a class="cvar-guide-link" href="../../release/release-notes/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lighting" data-search="r.raytracing.translucency.supported lighting bool (0 | 1, default 0 in 5.9) legacy ray-traced translucency support flag; defaults to off in ue 5.9.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.RayTracing.Translucency.Supported</code>
<span class="cvar-sub-badge">Lighting</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.RayTracing.Translucency.Supported" aria-label="Copy r.RayTracing.Translucency.Supported">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1, default 0 in 5.9)</code></span>
<span class="cvar-desc">Legacy ray-traced translucency support flag; defaults to off in UE 5.9. <a class="cvar-guide-link" href="../../release/release-notes/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lighting" data-search="r.shadow.virtual.enable lighting bool (0 | 1) enables or disables virtual shadow maps (vsm).">
<div class="cvar-card-top">
<code class="cvar-cmd">r.Shadow.Virtual.Enable</code>
<span class="cvar-sub-badge">Lighting</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.Shadow.Virtual.Enable" aria-label="Copy r.Shadow.Virtual.Enable">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1)</code></span>
<span class="cvar-desc">Enables or disables Virtual Shadow Maps (VSM). <a class="cvar-guide-link" href="../../reference/console-commands-cvars/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lighting" data-search="r.shadow.virtual.maxphysicalpages lighting int sets the physical page pool budget for virtual shadow maps.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.Shadow.Virtual.MaxPhysicalPages</code>
<span class="cvar-sub-badge">Lighting</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.Shadow.Virtual.MaxPhysicalPages" aria-label="Copy r.Shadow.Virtual.MaxPhysicalPages">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>int</code></span>
<span class="cvar-desc">Sets the physical page pool budget for Virtual Shadow Maps. <a class="cvar-guide-link" href="../../rendering/lighting-postprocess/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lighting" data-search="r.shadow.virtual.normalbias lighting float adjusts normal-offset shadow bias for virtual shadow maps.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.Shadow.Virtual.NormalBias</code>
<span class="cvar-sub-badge">Lighting</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.Shadow.Virtual.NormalBias" aria-label="Copy r.Shadow.Virtual.NormalBias">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>float</code></span>
<span class="cvar-desc">Adjusts normal-offset shadow bias for Virtual Shadow Maps. <a class="cvar-guide-link" href="../../rendering/lighting-postprocess/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lighting" data-search="r.shadow.virtual.asyncprojection lighting bool (0 | 1) controls asynchronous projection for virtual shadow maps.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.Shadow.Virtual.AsyncProjection</code>
<span class="cvar-sub-badge">Lighting</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.Shadow.Virtual.AsyncProjection" aria-label="Copy r.Shadow.Virtual.AsyncProjection">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1)</code></span>
<span class="cvar-desc">Controls asynchronous projection for Virtual Shadow Maps. <a class="cvar-guide-link" href="../../rendering/lighting-postprocess/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lighting" data-search="r.shadow.virtual.projectionresolutionscale lighting float scales virtual shadow map projection resolution for performance tuning.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.Shadow.Virtual.ProjectionResolutionScale</code>
<span class="cvar-sub-badge">Lighting</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.Shadow.Virtual.ProjectionResolutionScale" aria-label="Copy r.Shadow.Virtual.ProjectionResolutionScale">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>float</code></span>
<span class="cvar-desc">Scales Virtual Shadow Map projection resolution for performance tuning. <a class="cvar-guide-link" href="../../rendering/lighting-postprocess/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lighting" data-search="r.shadow.virtual.stats lighting bool (0 | 1) toggles on-screen virtual shadow map page-pool and cache statistics.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.Shadow.Virtual.Stats</code>
<span class="cvar-sub-badge">Lighting</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.Shadow.Virtual.Stats" aria-label="Copy r.Shadow.Virtual.Stats">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1)</code></span>
<span class="cvar-desc">Toggles on-screen Virtual Shadow Map page-pool and cache statistics. <a class="cvar-guide-link" href="../../rendering/lighting-postprocess/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lighting" data-search="r.shadow.csmshadowdepthreuse lighting bool (0 | 1) enables shadow depth reuse optimization for cascaded shadow maps (csm).">
<div class="cvar-card-top">
<code class="cvar-cmd">r.Shadow.CSMShadowDepthReuse</code>
<span class="cvar-sub-badge">Lighting</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.Shadow.CSMShadowDepthReuse" aria-label="Copy r.Shadow.CSMShadowDepthReuse">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1)</code></span>
<span class="cvar-desc">Enables shadow depth reuse optimization for Cascaded Shadow Maps (CSM). <a class="cvar-guide-link" href="../../rendering/lighting-postprocess/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lighting" data-search="r.shadow.visualizecsmdepthbuffers lighting bool (0 | 1) visualizes cascaded shadow map depth buffers in the viewport.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.Shadow.VisualizeCSMDepthBuffers</code>
<span class="cvar-sub-badge">Lighting</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.Shadow.VisualizeCSMDepthBuffers" aria-label="Copy r.Shadow.VisualizeCSMDepthBuffers">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1)</code></span>
<span class="cvar-desc">Visualizes Cascaded Shadow Map depth buffers in the viewport. <a class="cvar-guide-link" href="../../rendering/lighting-postprocess/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lighting" data-search="r.shadow.visualizecsmoverlay lighting bool (0 | 1) overlays cascaded shadow map cascade boundaries on the scene.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.Shadow.VisualizeCSMOverlay</code>
<span class="cvar-sub-badge">Lighting</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.Shadow.VisualizeCSMOverlay" aria-label="Copy r.Shadow.VisualizeCSMOverlay">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1)</code></span>
<span class="cvar-desc">Overlays Cascaded Shadow Map cascade boundaries on the scene. <a class="cvar-guide-link" href="../../rendering/lighting-postprocess/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lighting" data-search="r.volumetricfog lighting bool (0 | 1) enables or disables volumetric fog rendering.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.VolumetricFog</code>
<span class="cvar-sub-badge">Lighting</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.VolumetricFog" aria-label="Copy r.VolumetricFog">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1)</code></span>
<span class="cvar-desc">Enables or disables volumetric fog rendering. <a class="cvar-guide-link" href="../../reference/console-commands-cvars/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Lighting" data-search="r.skylight.realtimereflectioncapture.timeslice lighting bool (0 | 1) spreads real-time skylight capture work across multiple frames to avoid spikes.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.SkyLight.RealTimeReflectionCapture.TimeSlice</code>
<span class="cvar-sub-badge">Lighting</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.SkyLight.RealTimeReflectionCapture.TimeSlice" aria-label="Copy r.SkyLight.RealTimeReflectionCapture.TimeSlice">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1)</code></span>
<span class="cvar-desc">Spreads real-time skylight capture work across multiple frames to avoid spikes. <a class="cvar-guide-link" href="../../rendering/lighting-postprocess/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Substrate" data-search="r.substrate substrate bool (0 | 1, config) enables the substrate material framework for the project (restart required).">
<div class="cvar-card-top">
<code class="cvar-cmd">r.Substrate</code>
<span class="cvar-sub-badge">Substrate</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.Substrate" aria-label="Copy r.Substrate">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1, config)</code></span>
<span class="cvar-desc">Enables the Substrate material framework for the project (restart required). <a class="cvar-guide-link" href="../../rendering/materials/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Substrate" data-search="r.substrate.bytesperpixel substrate int (e.g. 64, 80, 96) sets the gbuffer byte budget per pixel allocated for substrate material data.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.Substrate.BytesPerPixel</code>
<span class="cvar-sub-badge">Substrate</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.Substrate.BytesPerPixel" aria-label="Copy r.Substrate.BytesPerPixel">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>int (e.g. 64, 80, 96)</code></span>
<span class="cvar-desc">Sets the GBuffer byte budget per pixel allocated for Substrate material data. <a class="cvar-guide-link" href="../../rendering/materials/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Substrate" data-search="r.substrate.projectclosuresperpixel substrate int caps the maximum number of substrate closures evaluated per pixel.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.Substrate.ProjectClosuresPerPixel</code>
<span class="cvar-sub-badge">Substrate</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.Substrate.ProjectClosuresPerPixel" aria-label="Copy r.Substrate.ProjectClosuresPerPixel">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>int</code></span>
<span class="cvar-desc">Caps the maximum number of Substrate closures evaluated per pixel. <a class="cvar-guide-link" href="../../rendering/materials/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Substrate" data-search="r.substrate.projectgbufferformat substrate int selects the project-wide substrate gbuffer storage format.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.Substrate.ProjectGBufferFormat</code>
<span class="cvar-sub-badge">Substrate</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.Substrate.ProjectGBufferFormat" aria-label="Copy r.Substrate.ProjectGBufferFormat">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>int</code></span>
<span class="cvar-desc">Selects the project-wide Substrate GBuffer storage format. <a class="cvar-guide-link" href="../../rendering/materials/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Rendering" data-search="r.antialiasingmethod rendering int (0=none, 1=fxaa, 2=taa, 3=msaa, 4=tsr) switches the active anti-aliasing and upscaling method.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.AntiAliasingMethod</code>
<span class="cvar-sub-badge">Rendering</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.AntiAliasingMethod" aria-label="Copy r.AntiAliasingMethod">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>int (0=None, 1=FXAA, 2=TAA, 3=MSAA, 4=TSR)</code></span>
<span class="cvar-desc">Switches the active anti-aliasing and upscaling method. <a class="cvar-guide-link" href="../../reference/console-commands-cvars/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Rendering" data-search="r.screenpercentage rendering float (e.g. 50–100) sets internal rendering resolution percentage relative to the viewport.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.ScreenPercentage</code>
<span class="cvar-sub-badge">Rendering</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.ScreenPercentage" aria-label="Copy r.ScreenPercentage">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>float (e.g. 50–100)</code></span>
<span class="cvar-desc">Sets internal rendering resolution percentage relative to the viewport. <a class="cvar-guide-link" href="../../reference/console-commands-cvars/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Rendering" data-search="r.forwardshading rendering bool (0 | 1, config) switches between deferred (0) and forward (1) desktop rendering paths.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.ForwardShading</code>
<span class="cvar-sub-badge">Rendering</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.ForwardShading" aria-label="Copy r.ForwardShading">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1, config)</code></span>
<span class="cvar-desc">Switches between Deferred (0) and Forward (1) desktop rendering paths. <a class="cvar-guide-link" href="../../rendering/overview/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Rendering" data-search="r.vsync rendering bool (0 | 1) enables or disables vertical synchronization at runtime.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.VSync</code>
<span class="cvar-sub-badge">Rendering</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.VSync" aria-label="Copy r.VSync">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1)</code></span>
<span class="cvar-desc">Enables or disables vertical synchronization at runtime. <a class="cvar-guide-link" href="../../reference/console-commands-cvars/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Rendering" data-search="r.bloomquality rendering int (0–5) adjusts bloom quality; set to 0 to disable bloom completely.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.BloomQuality</code>
<span class="cvar-sub-badge">Rendering</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.BloomQuality" aria-label="Copy r.BloomQuality">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>int (0–5)</code></span>
<span class="cvar-desc">Adjusts bloom quality; set to 0 to disable bloom completely. <a class="cvar-guide-link" href="../../reference/console-commands-cvars/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Rendering" data-search="r.motionblurquality rendering int (0–4) adjusts motion blur quality; set to 0 to disable motion blur.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.MotionBlurQuality</code>
<span class="cvar-sub-badge">Rendering</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.MotionBlurQuality" aria-label="Copy r.MotionBlurQuality">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>int (0–4)</code></span>
<span class="cvar-desc">Adjusts motion blur quality; set to 0 to disable motion blur. <a class="cvar-guide-link" href="../../reference/console-commands-cvars/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Rendering" data-search="r.ssr.quality rendering int (0–4) controls screen space reflections quality when ssr is active.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.SSR.Quality</code>
<span class="cvar-sub-badge">Rendering</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.SSR.Quality" aria-label="Copy r.SSR.Quality">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>int (0–4)</code></span>
<span class="cvar-desc">Controls Screen Space Reflections quality when SSR is active. <a class="cvar-guide-link" href="../../reference/console-commands-cvars/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Rendering" data-search="r.tsr.alphachannel rendering bool (0 | 1) controls alpha channel propagation through temporal super resolution (tsr).">
<div class="cvar-card-top">
<code class="cvar-cmd">r.TSR.AlphaChannel</code>
<span class="cvar-sub-badge">Rendering</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.TSR.AlphaChannel" aria-label="Copy r.TSR.AlphaChannel">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1)</code></span>
<span class="cvar-desc">Controls alpha channel propagation through Temporal Super Resolution (TSR). <a class="cvar-guide-link" href="../../release/release-notes/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Rendering" data-search="r.vt.feedbackcompaction rendering bool (0 | 1) controls virtual texture feedback compaction behavior.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.VT.FeedbackCompaction</code>
<span class="cvar-sub-badge">Rendering</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.VT.FeedbackCompaction" aria-label="Copy r.VT.FeedbackCompaction">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1)</code></span>
<span class="cvar-desc">Controls virtual texture feedback compaction behavior. <a class="cvar-guide-link" href="../../release/release-notes/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Rendering" data-search="r.mobile.shadingpath rendering int (0=forward, 1=deferred) selects forward or deferred shading on mobile renderers.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.Mobile.ShadingPath</code>
<span class="cvar-sub-badge">Rendering</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.Mobile.ShadingPath" aria-label="Copy r.Mobile.ShadingPath">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>int (0=Forward, 1=Deferred)</code></span>
<span class="cvar-desc">Selects Forward or Deferred shading on mobile renderers. <a class="cvar-guide-link" href="../../rendering/overview/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Rendering" data-search="r.mobilecontentscalefactor rendering float scales mobile rendering resolution relative to native device pixels.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.MobileContentScaleFactor</code>
<span class="cvar-sub-badge">Rendering</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.MobileContentScaleFactor" aria-label="Copy r.MobileContentScaleFactor">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>float</code></span>
<span class="cvar-desc">Scales mobile rendering resolution relative to native device pixels. <a class="cvar-guide-link" href="../../build/mobile-xr/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Rendering" data-search="t.maxfps rendering float (0=uncapped) caps maximum frame rate in pie or packaged builds.">
<div class="cvar-card-top">
<code class="cvar-cmd">t.MaxFPS</code>
<span class="cvar-sub-badge">Rendering</span>
<button type="button" class="cvar-copy-btn" data-copy-text="t.MaxFPS" aria-label="Copy t.MaxFPS">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>float (0=Uncapped)</code></span>
<span class="cvar-desc">Caps maximum frame rate in PIE or packaged builds. <a class="cvar-guide-link" href="../../editor/play-in-editor/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="PSO" data-search="r.psoprecaching pso bool (0 | 1) enables runtime pipeline state object (pso) precaching to reduce shader-compilation hitches.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.PSOPrecaching</code>
<span class="cvar-sub-badge">PSO</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.PSOPrecaching" aria-label="Copy r.PSOPrecaching">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1)</code></span>
<span class="cvar-desc">Enables runtime Pipeline State Object (PSO) precaching to reduce shader-compilation hitches. <a class="cvar-guide-link" href="../../build/debugging-troubleshooting/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="PSO" data-search="r.psoprecache.components pso bool (0 | 1) precaches psos when primitive components are created.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.PSOPrecache.Components</code>
<span class="cvar-sub-badge">PSO</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.PSOPrecache.Components" aria-label="Copy r.PSOPrecache.Components">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1)</code></span>
<span class="cvar-desc">Precaches PSOs when primitive components are created. <a class="cvar-guide-link" href="../../build/debugging-troubleshooting/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="PSO" data-search="r.psoprecache.globalshaders pso bool (0 | 1) precaches global shader psos during startup.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.PSOPrecache.GlobalShaders</code>
<span class="cvar-sub-badge">PSO</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.PSOPrecache.GlobalShaders" aria-label="Copy r.PSOPrecache.GlobalShaders">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1)</code></span>
<span class="cvar-desc">Precaches global shader PSOs during startup. <a class="cvar-guide-link" href="../../build/debugging-troubleshooting/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="PSO" data-search="r.psoprecache.resources pso bool (0 | 1) precaches psos at asset/resource post-load time.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.PSOPrecache.Resources</code>
<span class="cvar-sub-badge">PSO</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.PSOPrecache.Resources" aria-label="Copy r.PSOPrecache.Resources">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1)</code></span>
<span class="cvar-desc">Precaches PSOs at asset/resource post-load time. <a class="cvar-guide-link" href="../../build/debugging-troubleshooting/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="PSO" data-search="r.psoprecache.proxycreationwhenpsoready pso bool (0 | 1) delays render proxy creation until required psos finish compiling.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.PSOPrecache.ProxyCreationWhenPSOReady</code>
<span class="cvar-sub-badge">PSO</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.PSOPrecache.ProxyCreationWhenPSOReady" aria-label="Copy r.PSOPrecache.ProxyCreationWhenPSOReady">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1)</code></span>
<span class="cvar-desc">Delays render proxy creation until required PSOs finish compiling. <a class="cvar-guide-link" href="../../build/debugging-troubleshooting/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="PSO" data-search="r.psoprecache.proxycreationdelaystrategy pso int controls fallback rendering strategy while waiting on a precached pso.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.PSOPrecache.ProxyCreationDelayStrategy</code>
<span class="cvar-sub-badge">PSO</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.PSOPrecache.ProxyCreationDelayStrategy" aria-label="Copy r.PSOPrecache.ProxyCreationDelayStrategy">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>int</code></span>
<span class="cvar-desc">Controls fallback rendering strategy while waiting on a precached PSO. <a class="cvar-guide-link" href="../../build/debugging-troubleshooting/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="PSO" data-search="r.pso.precompilethreadpoolsize pso int sets explicit thread count for background pso compilation.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.pso.PrecompileThreadPoolSize</code>
<span class="cvar-sub-badge">PSO</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.pso.PrecompileThreadPoolSize" aria-label="Copy r.pso.PrecompileThreadPoolSize">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>int</code></span>
<span class="cvar-desc">Sets explicit thread count for background PSO compilation. <a class="cvar-guide-link" href="../../build/debugging-troubleshooting/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="PSO" data-search="r.pso.precompilethreadpoolpercentofhardwarethreads pso int (percent) sets background pso precompile threads as a percentage of hardware threads.">
<div class="cvar-card-top">
<code class="cvar-cmd">r.pso.PrecompileThreadPoolPercentOfHardwareThreads</code>
<span class="cvar-sub-badge">PSO</span>
<button type="button" class="cvar-copy-btn" data-copy-text="r.pso.PrecompileThreadPoolPercentOfHardwareThreads" aria-label="Copy r.pso.PrecompileThreadPoolPercentOfHardwareThreads">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>int (percent)</code></span>
<span class="cvar-desc">Sets background PSO precompile threads as a percentage of hardware threads. <a class="cvar-guide-link" href="../../build/debugging-troubleshooting/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Niagara" data-search="fx.niagara.emitterbounds.dynamicsnapvalue niagara float snaps dynamic niagara emitter bounds to increments to reduce bounds thrashing.">
<div class="cvar-card-top">
<code class="cvar-cmd">fx.Niagara.EmitterBounds.DynamicSnapValue</code>
<span class="cvar-sub-badge">Niagara</span>
<button type="button" class="cvar-copy-btn" data-copy-text="fx.Niagara.EmitterBounds.DynamicSnapValue" aria-label="Copy fx.Niagara.EmitterBounds.DynamicSnapValue">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>float</code></span>
<span class="cvar-desc">Snaps dynamic Niagara emitter bounds to increments to reduce bounds thrashing. <a class="cvar-guide-link" href="../../rendering/niagara/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Niagara" data-search="niagara.gpuculling.cputogputhreshold niagara int threshold controlling when niagara particle culling switches from cpu to gpu.">
<div class="cvar-card-top">
<code class="cvar-cmd">Niagara.GPUCulling.CPUToGPUThreshold</code>
<span class="cvar-sub-badge">Niagara</span>
<button type="button" class="cvar-copy-btn" data-copy-text="Niagara.GPUCulling.CPUToGPUThreshold" aria-label="Copy Niagara.GPUCulling.CPUToGPUThreshold">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>int</code></span>
<span class="cvar-desc">Threshold controlling when Niagara particle culling switches from CPU to GPU. <a class="cvar-guide-link" href="../../rendering/niagara/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Niagara" data-search="niagara.gpusorting.cputogputhreshold niagara int threshold controlling when niagara particle sorting moves from cpu to gpu.">
<div class="cvar-card-top">
<code class="cvar-cmd">Niagara.GPUSorting.CPUToGPUThreshold</code>
<span class="cvar-sub-badge">Niagara</span>
<button type="button" class="cvar-copy-btn" data-copy-text="Niagara.GPUSorting.CPUToGPUThreshold" aria-label="Copy Niagara.GPUSorting.CPUToGPUThreshold">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>int</code></span>
<span class="cvar-desc">Threshold controlling when Niagara particle sorting moves from CPU to GPU. <a class="cvar-guide-link" href="../../rendering/niagara/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Mass" data-search="mass.characters.maxpawnsperclient mass int caps replicated mass character pawns per client.">
<div class="cvar-card-top">
<code class="cvar-cmd">mass.characters.MaxPawnsPerClient</code>
<span class="cvar-sub-badge">Mass</span>
<button type="button" class="cvar-copy-btn" data-copy-text="mass.characters.MaxPawnsPerClient" aria-label="Copy mass.characters.MaxPawnsPerClient">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>int</code></span>
<span class="cvar-desc">Caps replicated Mass character pawns per client. <a class="cvar-guide-link" href="../../gameplay/state-tree-mass/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="World" data-search="wp.runtime.toggledrawruntimehash2d world command toggles the 2d world partition streaming grid debug overlay.">
<div class="cvar-card-top">
<code class="cvar-cmd">wp.Runtime.ToggleDrawRuntimeHash2D</code>
<span class="cvar-sub-badge">World</span>
<button type="button" class="cvar-copy-btn" data-copy-text="wp.Runtime.ToggleDrawRuntimeHash2D" aria-label="Copy wp.Runtime.ToggleDrawRuntimeHash2D">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>command</code></span>
<span class="cvar-desc">Toggles the 2D World Partition streaming grid debug overlay. <a class="cvar-guide-link" href="../../world/world-partition/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="World" data-search="wp.runtime.toggledrawdatalayers world command toggles on-screen visualization of active world partition data layers.">
<div class="cvar-card-top">
<code class="cvar-cmd">wp.Runtime.ToggleDrawDataLayers</code>
<span class="cvar-sub-badge">World</span>
<button type="button" class="cvar-copy-btn" data-copy-text="wp.Runtime.ToggleDrawDataLayers" aria-label="Copy wp.Runtime.ToggleDrawDataLayers">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>command</code></span>
<span class="cvar-desc">Toggles on-screen visualization of active World Partition Data Layers. <a class="cvar-guide-link" href="../../world/world-partition/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="World" data-search="wp.runtime.dumpdatalayers world command logs all data layers and their current runtime states to the output log.">
<div class="cvar-card-top">
<code class="cvar-cmd">wp.Runtime.DumpDataLayers</code>
<span class="cvar-sub-badge">World</span>
<button type="button" class="cvar-copy-btn" data-copy-text="wp.Runtime.DumpDataLayers" aria-label="Copy wp.Runtime.DumpDataLayers">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>command</code></span>
<span class="cvar-desc">Logs all Data Layers and their current runtime states to the Output Log. <a class="cvar-guide-link" href="../../world/world-partition/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="World" data-search="wp.runtime.hlod world bool (0 | 1) enables or disables world partition hierarchical lod actors at runtime.">
<div class="cvar-card-top">
<code class="cvar-cmd">wp.Runtime.HLOD</code>
<span class="cvar-sub-badge">World</span>
<button type="button" class="cvar-copy-btn" data-copy-text="wp.Runtime.HLOD" aria-label="Copy wp.Runtime.HLOD">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1)</code></span>
<span class="cvar-desc">Enables or disables World Partition Hierarchical LOD actors at runtime. <a class="cvar-guide-link" href="../../world/world-partition/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="World" data-search="wp.runtime.overrideruntimeloadingrange world command overrides the world partition streaming loading range for testing.">
<div class="cvar-card-top">
<code class="cvar-cmd">wp.Runtime.OverrideRuntimeLoadingRange</code>
<span class="cvar-sub-badge">World</span>
<button type="button" class="cvar-copy-btn" data-copy-text="wp.Runtime.OverrideRuntimeLoadingRange" aria-label="Copy wp.Runtime.OverrideRuntimeLoadingRange">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>command</code></span>
<span class="cvar-desc">Overrides the World Partition streaming loading range for testing. <a class="cvar-guide-link" href="../../world/world-partition/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="World" data-search="wp.runtime.maxloadingstreamingcells world int limits concurrent world partition cells allowed to load simultaneously.">
<div class="cvar-card-top">
<code class="cvar-cmd">wp.Runtime.MaxLoadingStreamingCells</code>
<span class="cvar-sub-badge">World</span>
<button type="button" class="cvar-copy-btn" data-copy-text="wp.Runtime.MaxLoadingStreamingCells" aria-label="Copy wp.Runtime.MaxLoadingStreamingCells">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>int</code></span>
<span class="cvar-desc">Limits concurrent World Partition cells allowed to load simultaneously. <a class="cvar-guide-link" href="../../world/world-partition/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="World" data-search="pcg.runtimegeneration.enable world bool (0 | 1) enables or disables runtime procedural content generation (pcg) scheduling.">
<div class="cvar-card-top">
<code class="cvar-cmd">pcg.RuntimeGeneration.Enable</code>
<span class="cvar-sub-badge">World</span>
<button type="button" class="cvar-copy-btn" data-copy-text="pcg.RuntimeGeneration.Enable" aria-label="Copy pcg.RuntimeGeneration.Enable">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1)</code></span>
<span class="cvar-desc">Enables or disables runtime Procedural Content Generation (PCG) scheduling. <a class="cvar-guide-link" href="../../world/pcg/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="World" data-search="pcg.frametime world float (ms) sets per-frame cpu time budget in milliseconds for runtime pcg work.">
<div class="cvar-card-top">
<code class="cvar-cmd">pcg.FrameTime</code>
<span class="cvar-sub-badge">World</span>
<button type="button" class="cvar-copy-btn" data-copy-text="pcg.FrameTime" aria-label="Copy pcg.FrameTime">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>float (ms)</code></span>
<span class="cvar-desc">Sets per-frame CPU time budget in milliseconds for runtime PCG work. <a class="cvar-guide-link" href="../../world/pcg/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="World" data-search="pcg.editorframetime world float (ms) sets per-frame cpu time budget in milliseconds for editor pcg generation.">
<div class="cvar-card-top">
<code class="cvar-cmd">pcg.EditorFrameTime</code>
<span class="cvar-sub-badge">World</span>
<button type="button" class="cvar-copy-btn" data-copy-text="pcg.EditorFrameTime" aria-label="Copy pcg.EditorFrameTime">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>float (ms)</code></span>
<span class="cvar-desc">Sets per-frame CPU time budget in milliseconds for editor PCG generation. <a class="cvar-guide-link" href="../../world/pcg/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="World" data-search="foliage.densityscale world float (0.0–1.0+) scales rendered foliage instance density.">
<div class="cvar-card-top">
<code class="cvar-cmd">foliage.DensityScale</code>
<span class="cvar-sub-badge">World</span>
<button type="button" class="cvar-copy-btn" data-copy-text="foliage.DensityScale" aria-label="Copy foliage.DensityScale">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>float (0.0–1.0+)</code></span>
<span class="cvar-desc">Scales rendered foliage instance density. <a class="cvar-guide-link" href="../../world/landscape-foliage/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Profiling" data-search="stat fps profiling command displays current frame rate and frame time in milliseconds.">
<div class="cvar-card-top">
<code class="cvar-cmd">stat fps</code>
<span class="cvar-sub-badge">Profiling</span>
<button type="button" class="cvar-copy-btn" data-copy-text="stat fps" aria-label="Copy stat fps">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>command</code></span>
<span class="cvar-desc">Displays current frame rate and frame time in milliseconds. <a class="cvar-guide-link" href="../../build/profiling-insights/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Profiling" data-search="stat unit profiling command shows frame, game, draw, rhi, and gpu thread timings side by side.">
<div class="cvar-card-top">
<code class="cvar-cmd">stat unit</code>
<span class="cvar-sub-badge">Profiling</span>
<button type="button" class="cvar-copy-btn" data-copy-text="stat unit" aria-label="Copy stat unit">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>command</code></span>
<span class="cvar-desc">Shows Frame, Game, Draw, RHI, and GPU thread timings side by side. <a class="cvar-guide-link" href="../../build/profiling-insights/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Profiling" data-search="stat unitgraph profiling command adds a live rolling graph below stat unit to spot frame spikes.">
<div class="cvar-card-top">
<code class="cvar-cmd">stat unitgraph</code>
<span class="cvar-sub-badge">Profiling</span>
<button type="button" class="cvar-copy-btn" data-copy-text="stat unitgraph" aria-label="Copy stat unitgraph">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>command</code></span>
<span class="cvar-desc">Adds a live rolling graph below stat unit to spot frame spikes. <a class="cvar-guide-link" href="../../build/profiling-insights/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Profiling" data-search="stat gpu profiling command breaks down gpu pass timings (basepass, shadowdepths, lumen, postprocessing).">
<div class="cvar-card-top">
<code class="cvar-cmd">stat gpu</code>
<span class="cvar-sub-badge">Profiling</span>
<button type="button" class="cvar-copy-btn" data-copy-text="stat gpu" aria-label="Copy stat gpu">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>command</code></span>
<span class="cvar-desc">Breaks down GPU pass timings (BasePass, ShadowDepths, Lumen, PostProcessing). <a class="cvar-guide-link" href="../../build/profiling-insights/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Profiling" data-search="stat game profiling command breaks down game thread tick costs (world tick, blueprint, physics).">
<div class="cvar-card-top">
<code class="cvar-cmd">stat game</code>
<span class="cvar-sub-badge">Profiling</span>
<button type="button" class="cvar-copy-btn" data-copy-text="stat game" aria-label="Copy stat game">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>command</code></span>
<span class="cvar-desc">Breaks down Game Thread tick costs (World Tick, Blueprint, Physics). <a class="cvar-guide-link" href="../../build/profiling-insights/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Profiling" data-search="stat scenerendering profiling command displays draw call counts, mesh draw commands, and render thread timings.">
<div class="cvar-card-top">
<code class="cvar-cmd">stat scenerendering</code>
<span class="cvar-sub-badge">Profiling</span>
<button type="button" class="cvar-copy-btn" data-copy-text="stat scenerendering" aria-label="Copy stat scenerendering">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>command</code></span>
<span class="cvar-desc">Displays draw call counts, mesh draw commands, and render thread timings. <a class="cvar-guide-link" href="../../build/profiling-insights/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Profiling" data-search="stat memory profiling command shows high-level engine memory usage across allocators.">
<div class="cvar-card-top">
<code class="cvar-cmd">stat memory</code>
<span class="cvar-sub-badge">Profiling</span>
<button type="button" class="cvar-copy-btn" data-copy-text="stat memory" aria-label="Copy stat memory">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>command</code></span>
<span class="cvar-desc">Shows high-level engine memory usage across allocators. <a class="cvar-guide-link" href="../../build/profiling-insights/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Profiling" data-search="stat llm profiling command displays low-level memory tracker tags when launched with -llm.">
<div class="cvar-card-top">
<code class="cvar-cmd">stat llm</code>
<span class="cvar-sub-badge">Profiling</span>
<button type="button" class="cvar-copy-btn" data-copy-text="stat llm" aria-label="Copy stat llm">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>command</code></span>
<span class="cvar-desc">Displays Low-Level Memory Tracker tags when launched with -llm. <a class="cvar-guide-link" href="../../build/profiling-insights/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Profiling" data-search="stat streaming profiling command inspects texture streaming pool usage, over-budget mb, and mip residency.">
<div class="cvar-card-top">
<code class="cvar-cmd">stat streaming</code>
<span class="cvar-sub-badge">Profiling</span>
<button type="button" class="cvar-copy-btn" data-copy-text="stat streaming" aria-label="Copy stat streaming">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>command</code></span>
<span class="cvar-desc">Inspects texture streaming pool usage, over-budget MB, and mip residency. <a class="cvar-guide-link" href="../../build/profiling-insights/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Profiling" data-search="stat anim profiling command profiles skeletal mesh and animation blueprint evaluation costs.">
<div class="cvar-card-top">
<code class="cvar-cmd">stat anim</code>
<span class="cvar-sub-badge">Profiling</span>
<button type="button" class="cvar-copy-btn" data-copy-text="stat anim" aria-label="Copy stat anim">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>command</code></span>
<span class="cvar-desc">Profiles skeletal mesh and Animation Blueprint evaluation costs. <a class="cvar-guide-link" href="../../build/profiling-insights/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Profiling" data-search="stat particles profiling command displays active particle and vfx simulation timings.">
<div class="cvar-card-top">
<code class="cvar-cmd">stat particles</code>
<span class="cvar-sub-badge">Profiling</span>
<button type="button" class="cvar-copy-btn" data-copy-text="stat particles" aria-label="Copy stat particles">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>command</code></span>
<span class="cvar-desc">Displays active particle and VFX simulation timings. <a class="cvar-guide-link" href="../../build/profiling-insights/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Profiling" data-search="stat physics profiling command displays chaos physics solver and collision query timings.">
<div class="cvar-card-top">
<code class="cvar-cmd">stat physics</code>
<span class="cvar-sub-badge">Profiling</span>
<button type="button" class="cvar-copy-btn" data-copy-text="stat physics" aria-label="Copy stat physics">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>command</code></span>
<span class="cvar-desc">Displays Chaos physics solver and collision query timings. <a class="cvar-guide-link" href="../../build/profiling-insights/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Profiling" data-search="stat net profiling command shows replication bandwidth, packet rate, ping, and actor channel counts.">
<div class="cvar-card-top">
<code class="cvar-cmd">stat net</code>
<span class="cvar-sub-badge">Profiling</span>
<button type="button" class="cvar-copy-btn" data-copy-text="stat net" aria-label="Copy stat net">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>command</code></span>
<span class="cvar-desc">Shows replication bandwidth, packet rate, ping, and actor channel counts. <a class="cvar-guide-link" href="../../gameplay/networking/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Profiling" data-search="stat slate profiling command profiles slate and umg ui layout, paint, and tick timings.">
<div class="cvar-card-top">
<code class="cvar-cmd">stat slate</code>
<span class="cvar-sub-badge">Profiling</span>
<button type="button" class="cvar-copy-btn" data-copy-text="stat slate" aria-label="Copy stat slate">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>command</code></span>
<span class="cvar-desc">Profiles Slate and UMG UI layout, paint, and tick timings. <a class="cvar-guide-link" href="../../audio-ui/umg-slate/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Profiling" data-search="stat dumphitches profiling command logs call-stack stat dumps whenever a frame exceeds the hitch threshold.">
<div class="cvar-card-top">
<code class="cvar-cmd">stat dumphitches</code>
<span class="cvar-sub-badge">Profiling</span>
<button type="button" class="cvar-copy-btn" data-copy-text="stat dumphitches" aria-label="Copy stat dumphitches">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>command</code></span>
<span class="cvar-desc">Logs call-stack stat dumps whenever a frame exceeds the hitch threshold. <a class="cvar-guide-link" href="../../build/profiling-insights/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Profiling" data-search="stat none profiling command clears all active stat overlays from the viewport.">
<div class="cvar-card-top">
<code class="cvar-cmd">stat none</code>
<span class="cvar-sub-badge">Profiling</span>
<button type="button" class="cvar-copy-btn" data-copy-text="stat none" aria-label="Copy stat none">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>command</code></span>
<span class="cvar-desc">Clears all active stat overlays from the viewport. <a class="cvar-guide-link" href="../../reference/console-commands-cvars/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Profiling" data-search="profilegpu profiling command captures a single-frame gpu pass breakdown tree into the gpu visualizer.">
<div class="cvar-card-top">
<code class="cvar-cmd">ProfileGPU</code>
<span class="cvar-sub-badge">Profiling</span>
<button type="button" class="cvar-copy-btn" data-copy-text="ProfileGPU" aria-label="Copy ProfileGPU">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>command</code></span>
<span class="cvar-desc">Captures a single-frame GPU pass breakdown tree into the GPU Visualizer. <a class="cvar-guide-link" href="../../build/profiling-insights/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Profiling" data-search="trace.file profiling command ([path] [channelset]) starts recording an unreal insights .utrace capture to disk.">
<div class="cvar-card-top">
<code class="cvar-cmd">Trace.File</code>
<span class="cvar-sub-badge">Profiling</span>
<button type="button" class="cvar-copy-btn" data-copy-text="Trace.File" aria-label="Copy Trace.File">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>command ([Path] [ChannelSet])</code></span>
<span class="cvar-desc">Starts recording an Unreal Insights .utrace capture to disk. <a class="cvar-guide-link" href="../../build/profiling-insights/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Profiling" data-search="trace.stop profiling command stops the active unreal insights trace capture.">
<div class="cvar-card-top">
<code class="cvar-cmd">Trace.Stop</code>
<span class="cvar-sub-badge">Profiling</span>
<button type="button" class="cvar-copy-btn" data-copy-text="Trace.Stop" aria-label="Copy Trace.Stop">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>command</code></span>
<span class="cvar-desc">Stops the active Unreal Insights trace capture. <a class="cvar-guide-link" href="../../build/profiling-insights/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Profiling" data-search="trace.bookmark profiling command (&lt;name&gt;) drops a named timeline bookmark into an active unreal insights trace.">
<div class="cvar-card-top">
<code class="cvar-cmd">Trace.Bookmark</code>
<span class="cvar-sub-badge">Profiling</span>
<button type="button" class="cvar-copy-btn" data-copy-text="Trace.Bookmark" aria-label="Copy Trace.Bookmark">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>command (&lt;Name&gt;)</code></span>
<span class="cvar-desc">Drops a named timeline bookmark into an active Unreal Insights trace. <a class="cvar-guide-link" href="../../build/profiling-insights/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Networking" data-search="net.supportslistenservers networking bool (0 | 1) controls whether listen server hosting is supported.">
<div class="cvar-card-top">
<code class="cvar-cmd">net.SupportsListenServers</code>
<span class="cvar-sub-badge">Networking</span>
<button type="button" class="cvar-copy-btn" data-copy-text="net.SupportsListenServers" aria-label="Copy net.SupportsListenServers">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1)</code></span>
<span class="cvar-desc">Controls whether listen server hosting is supported. <a class="cvar-guide-link" href="../../release/release-notes/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Physics" data-search="p.chaos.meshcontactgenerator.guaranteeedgecontactclassification physics bool (0 | 1) enforces edge contact classification in chaos mesh contact generation.">
<div class="cvar-card-top">
<code class="cvar-cmd">p.Chaos.MeshContactGenerator.GuaranteeEdgeContactClassification</code>
<span class="cvar-sub-badge">Physics</span>
<button type="button" class="cvar-copy-btn" data-copy-text="p.Chaos.MeshContactGenerator.GuaranteeEdgeContactClassification" aria-label="Copy p.Chaos.MeshContactGenerator.GuaranteeEdgeContactClassification">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1)</code></span>
<span class="cvar-desc">Enforces edge contact classification in Chaos mesh contact generation. <a class="cvar-guide-link" href="../../gameplay/physics-collision/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Physics" data-search="showflag.collision physics bool (0 | 1) toggles collision wireframe visualization in the viewport.">
<div class="cvar-card-top">
<code class="cvar-cmd">ShowFlag.Collision</code>
<span class="cvar-sub-badge">Physics</span>
<button type="button" class="cvar-copy-btn" data-copy-text="ShowFlag.Collision" aria-label="Copy ShowFlag.Collision">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1)</code></span>
<span class="cvar-desc">Toggles collision wireframe visualization in the viewport. <a class="cvar-guide-link" href="../../reference/console-commands-cvars/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Audio &amp; UI" data-search="au.debug.modulation.enable.matrix audio &amp; ui bool (0 | 1) displays the audio modulation debug matrix overlay.">
<div class="cvar-card-top">
<code class="cvar-cmd">au.Debug.Modulation.Enable.Matrix</code>
<span class="cvar-sub-badge">Audio &amp; UI</span>
<button type="button" class="cvar-copy-btn" data-copy-text="au.Debug.Modulation.Enable.Matrix" aria-label="Copy au.Debug.Modulation.Enable.Matrix">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1)</code></span>
<span class="cvar-desc">Displays the Audio Modulation debug matrix overlay. <a class="cvar-guide-link" href="../../audio-ui/audio/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Audio &amp; UI" data-search="stat soundcues audio &amp; ui command lists active sound cues and audio voice counts.">
<div class="cvar-card-top">
<code class="cvar-cmd">stat soundcues</code>
<span class="cvar-sub-badge">Audio &amp; UI</span>
<button type="button" class="cvar-copy-btn" data-copy-text="stat soundcues" aria-label="Copy stat soundcues">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>command</code></span>
<span class="cvar-desc">Lists active Sound Cues and audio voice counts. <a class="cvar-guide-link" href="../../audio-ui/audio/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Audio &amp; UI" data-search="stat soundwave audio &amp; ui command lists active sound waves currently playing.">
<div class="cvar-card-top">
<code class="cvar-cmd">stat soundwave</code>
<span class="cvar-sub-badge">Audio &amp; UI</span>
<button type="button" class="cvar-copy-btn" data-copy-text="stat soundwave" aria-label="Copy stat soundwave">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>command</code></span>
<span class="cvar-desc">Lists active Sound Waves currently playing. <a class="cvar-guide-link" href="../../audio-ui/metasounds/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Audio &amp; UI" data-search="slate.enableglobalinvalidation audio &amp; ui bool (0 | 1) enables slate global invalidation to skip redundant ui widget prepass/paint work.">
<div class="cvar-card-top">
<code class="cvar-cmd">Slate.EnableGlobalInvalidation</code>
<span class="cvar-sub-badge">Audio &amp; UI</span>
<button type="button" class="cvar-copy-btn" data-copy-text="Slate.EnableGlobalInvalidation" aria-label="Copy Slate.EnableGlobalInvalidation">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1)</code></span>
<span class="cvar-desc">Enables Slate global invalidation to skip redundant UI widget prepass/paint work. <a class="cvar-guide-link" href="../../audio-ui/umg-slate/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Audio &amp; UI" data-search="slate.openwidgetreflector audio &amp; ui command opens the widget reflector to inspect umg/slate widget trees and hit-testing.">
<div class="cvar-card-top">
<code class="cvar-cmd">Slate.OpenWidgetReflector</code>
<span class="cvar-sub-badge">Audio &amp; UI</span>
<button type="button" class="cvar-copy-btn" data-copy-text="Slate.OpenWidgetReflector" aria-label="Copy Slate.OpenWidgetReflector">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>command</code></span>
<span class="cvar-desc">Opens the Widget Reflector to inspect UMG/Slate widget trees and hit-testing. <a class="cvar-guide-link" href="../../reference/console-commands-cvars/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Animation" data-search="a.animnode.controlrig.lodthreshold animation int caps control rig anim node lod threshold via scalability settings (new in ue 5.9).">
<div class="cvar-card-top">
<code class="cvar-cmd">a.AnimNode.ControlRig.LODThreshold</code>
<span class="cvar-sub-badge">Animation</span>
<button type="button" class="cvar-copy-btn" data-copy-text="a.AnimNode.ControlRig.LODThreshold" aria-label="Copy a.AnimNode.ControlRig.LODThreshold">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>int</code></span>
<span class="cvar-desc">Caps Control Rig anim node LOD threshold via scalability settings (new in UE 5.9). <a class="cvar-guide-link" href="../../animation/control-rig-metahuman/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Animation" data-search="sequencer.animmixer.useanimops animation bool (0 | 1) controls animops evaluation in sequencer's animation mixer.">
<div class="cvar-card-top">
<code class="cvar-cmd">Sequencer.AnimMixer.UseAnimOps</code>
<span class="cvar-sub-badge">Animation</span>
<button type="button" class="cvar-copy-btn" data-copy-text="Sequencer.AnimMixer.UseAnimOps" aria-label="Copy Sequencer.AnimMixer.UseAnimOps">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1)</code></span>
<span class="cvar-desc">Controls AnimOps evaluation in Sequencer's Animation Mixer. <a class="cvar-guide-link" href="../../release/release-notes/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Editor" data-search="editor.vertexsnapping.useskinnedpositions editor bool (0 | 1, default 1 in 5.9) snaps vertices to posed/skinned skeletal mesh positions in the viewport (on by default in ue 5.9).">
<div class="cvar-card-top">
<code class="cvar-cmd">Editor.VertexSnapping.UseSkinnedPositions</code>
<span class="cvar-sub-badge">Editor</span>
<button type="button" class="cvar-copy-btn" data-copy-text="Editor.VertexSnapping.UseSkinnedPositions" aria-label="Copy Editor.VertexSnapping.UseSkinnedPositions">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>bool (0 | 1, default 1 in 5.9)</code></span>
<span class="cvar-desc">Snaps vertices to posed/skinned Skeletal Mesh positions in the viewport (on by default in UE 5.9). <a class="cvar-guide-link" href="../../release/release-notes/index.html">Guide →</a></span>
</div>
</div>
<div class="cvar-row cvar-card" data-sub="Editor" data-search="highresshot editor command (&lt;multiplier&gt; or &lt;wxh&gt;) captures a high-resolution viewport screenshot (e.g. highresshot 2 or highresshot 3840x2160).">
<div class="cvar-card-top">
<code class="cvar-cmd">HighResShot</code>
<span class="cvar-sub-badge">Editor</span>
<button type="button" class="cvar-copy-btn" data-copy-text="HighResShot" aria-label="Copy HighResShot">Copy</button>
</div>
<div class="cvar-card-meta">
<span class="cvar-type"><code>command (&lt;Multiplier&gt; or &lt;WxH&gt;)</code></span>
<span class="cvar-desc">Captures a high-resolution viewport screenshot (e.g. HighResShot 2 or HighResShot 3840x2160). <a class="cvar-guide-link" href="../../reference/console-commands-cvars/index.html">Guide →</a></span>
</div>
</div>
<div class="tool-empty" data-cvar-empty hidden>No commands match your filter. Try a broader keyword or switch the subsystem pill back to <strong>All</strong>.</div>
</div>
</div>

## How CVars Work in Unreal Engine 5.9

Console variables and console commands serve slightly different roles even though you type both into the same **Output Log** command box or Play In Editor (`~`) prompt:

- **Console commands** (such as `stat unit`, `ProfileGPU`, `HighResShot 2`, or `wp.Runtime.DumpDataLayers`) execute a one-shot action or toggle a debug overlay.
- **Console variables (CVars)** (such as `r.Lumen.HardwareRayTracing 1` or `r.ScreenPercentage 75`) store typed engine settings—booleans, integers, floats, or strings—that systems read every frame or during initialization.

To inspect the current value and built-in help string of any CVar directly inside the UE 5.9 editor, append a question mark:

```text
r.Lumen.HardwareRayTracing ?
r.Shadow.Virtual.MaxPhysicalPages ?
```

To export the complete list of every CVar registered in your current engine and plugin configuration to an HTML reference file on disk, run `Help` in the Output Log. That file reflects your exact enabled plugins and project build, which is the fastest way to verify experimental CVars that vary by platform or plugin version.

## Runtime Overrides vs. Project Configuration (`DefaultEngine.ini`)

Not every CVar can be changed live in the console. Some variables are marked **Read-Only** or **RenderThread / Startup** because they alter shader permutations, GBuffer layouts, or project-wide acceleration structures:

1. **Runtime-tunable CVars** (like `r.ScreenPercentage`, `r.BloomQuality`, `t.MaxFPS`, or `r.Lumen.DiffuseIndirect.Allow`) take effect immediately in PIE and Development builds, making them ideal for A/B profiling sessions.
2. **Project config CVars** (like `r.Substrate`, `r.Nanite.ProjectEnabled`, `r.ForwardShading`, or `r.MegaLights.EnableForProject`) must be set under `[/Script/Engine.RendererSettings]` or `[SystemSettings]` in `Config/DefaultEngine.ini` and require restarting the editor (and often recompiling shaders).

When persisting runtime CVars across sessions, add them under `[SystemSettings]` in `Config/DefaultEngine.ini` (for all platforms) or inside platform-specific overrides such as `Config/Windows/WindowsEngine.ini`:

```ini
[SystemSettings]
r.ScreenPercentage=100
r.PSOPrecaching=1
r.Shadow.Virtual.MaxPhysicalPages=4096
```

:::tip
If you want settings to scale automatically with the user's graphics menu instead of hard-coding a single value, place your CVars inside `Config/DefaultScalability.ini` under tier sections like `[GlobalIlluminationQuality@2]` or `[ShadowQuality@3]` rather than `[SystemSettings]`.
:::

## UE 5.9 CVar Changes to Watch Out For

Several rendering CVars changed defaults or names between Unreal Engine 5.8 and 5.9. If you are upgrading an existing project's `.ini` files or console scripts, audit these first:

- **Legacy ray-traced passes default off:** `r.RayTracing.Shadows.Supported`, `r.RayTracing.AmbientOcclusion.Supported`, `r.RayTracing.Skylight.Supported`, and `r.RayTracing.Translucency.Supported` default to `0` in UE 5.9, with MegaLights serving as the primary replacement for ray-traced shadows.
- **MegaLights culling CVars renamed:** `r.MegaLights.LightAttenuationFalloff` and `r.MegaLights.MinSampleWeight` were renamed to `r.LightCulling.LightAttenuationFalloff` and `r.LightCulling.MinSampleWeight`.
- **New 5.9 workflow CVars:** Control Rig LOD scaling gained `a.AnimNode.ControlRig.LODThreshold`, and Skeletal Mesh viewport vertex snapping gained `Editor.VertexSnapping.UseSkinnedPositions` (enabled by default in 5.9).

For the full list of upgrade steps and breaking changes, see the [UE 5.8 → 5.9 Upgrade Checklist](doc:release/upgrade-5-8-to-5-9). For broader console workflow tips and command-line flags, see [Console Commands & CVars](doc:reference/console-commands-cvars) and [Profiling & Unreal Insights](doc:build/profiling-insights).
