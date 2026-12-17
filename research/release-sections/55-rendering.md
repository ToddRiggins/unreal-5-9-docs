### Rendering

New:

- Force-based foliage physics simulation. Adds per-instance physics simulation to the dynamic wind plugin so foliage reacts to gameplay forces (explosions, push volumes, ship wash) and global wind drag, on top of the existing parametric cardinal wind animation. DynamicWind.Mode selects between parametric (0, original behavior) and force-based (1, GPU spring-mass integrator). The force pipeline is gated by DynamicWind.Force.Enable and adds zero overhead when disabled. Two GPU compute dispatches run per frame: an integration pass that evaluates wind drag and per-instance forces per bone via a closed-form damped-harmonic solver, and a concatenation pass that walks the bone hierarchy and scatters transforms into the skinning buffer. Instances share the asset-level cardinal animation by default. When a force overlaps an instance the subsystem promotes it to a dedicated simulation track; when the force moves away, the track is demoted back to the shared path after a configurable grace period. Only promoted instances pay per-instance cost. An editor-time mesh analyzer derives per-bone mass, drag area, inertia, and center of pressure from skeletal mesh source geometry. Trunk bones aggregate their descendants' properties so the integrator feels the weight and leverage of the full crown, with each trunk segment carrying only its local share of the load. The concatenation pass feeds per-bone velocity back into the next frame's integration, giving branches aerodynamic damping proportional to their motion: bones moving with the wind catch less drag, bones moving against it catch more, so leaves naturally settle instead of ringing. Analyzer results are DDC-cached via an async compile pipeline. Simulation groups on UDynamicWindSkeletalData expose Base/Tip frequency, settling time, max bend angle, and a shared falloff power. All properties taper along the bone's chain position. CVar defaults are split between trunk (slow/stiff) and branch (fast/flexible).

- TSR:

- Added support for automatic import of skeletal wind data directly from USD, eliminating the need to hand-import skeletal data from JSON files in the editor or script.

- Exposed more useful DynamicWind import capabilities to Blueprint/Python that do not require user interaction.

- Optimized VSM page table clear.

- Minimized amount of clipmap recaching during Global Distance Field streaming. Cleared all deferred update flags after any type of recache happens. Allowed only one streaming clipmap recapture per frame. Don't trigger streaming recapture from too small MeshSDFs, where streaming won't meaningfully affect resulting global distance field.

- Gaussian Splats:

- Changed the FMeshPassProcessor constructors to resolve the FScene pointer via the passed in FSceneView if not passed explicitly to allow accessing Scene data in all known cases.

- Added r.Shadow.CSMShadowDepthReuse.FarInterval so far shadow cascades can use their own shadow depth reuse interval. Far shadows often change little from frame to frame and can update less often than near cascades. The default (-1) uses the value of r.Shadow.CSMShadowDepthReuse.Interval.

- Skipped ISKM tick by moving LOD logic to the render thread.

- Disabled the dynamic wind subsystem and compute shaders for ES31 platforms.

- Added a Visualize Far Shadow Casters debug view that tints meshes set to cast far shadows green and every other mesh grey, so you can quickly check which objects render into the far shadow cascades. Enable it with the console command ShowFlag.VisualizeFarShadowCasters 1 (not available in Shipping builds).

- Half-edge gather variant for recompute tangents. Single per-vertex compute pass that walks the 1-ring via the asset's half-edge buffer. No atomics, no accumulator. Falls back to scatter if bBuildHalfEdgeBuffers is off on the source asset.

- Added support for 48 / 64 byte structured buffers in the unified buffer memcpy method.

- Skinning scene extension changes to improve batching and support batch instance promotion. Replaced batch skeleton key with a mesh asset and transform provider asset key. This allows batching based on a specific instance of a data asset. For example, a dynamic wind data shared across N meshes would get N batches, but an asset specifically assigned to one mesh gets a unique batch. This distinction is necessary for passing data from the game thread to the provider for controlling track allocations for instance promotion.

- Added a CSM cascade overlay debug view (r.Shadow.VisualizeCSMOverlay 1) that colors each pixel by the shadow cascade it falls into, including far shadow cascades and areas beyond every cascade. It also works when shadow depth reuse is enabled.

- Added a CSM depth buffer debug view (r.Shadow.VisualizeCSMDepthBuffers 1) that shows every cascade's shadow depth buffer, far shadow included, as a row of tiles at the top of the screen. When static and dynamic passes are split, it shows both.

- Added an optional shadow depth reuse system for cascaded shadow maps (CSM) that can cut shadow rendering cost. When r.Shadow.CSMShadowDepthReuse is enabled, a cascade's shadow depth is re-rendered only every N frames (r.Shadow.CSMShadowDepthReuse.Interval); on the other frames the previous result is reused. This works independently of the existing CSM caching and scrolling.

- Added the option to split chosen cascades into separate static and dynamic depth passes (r.Shadow.CSMShadowDepthReuse.SeparateDynamic, with r.Shadow.CSMShadowDepthReuse.DynamicCascadeMask choosing the cascades), so moving objects can update at their own rate(r.Shadow.CSMShadowDepthReuse.DynamicInterval) while static shadows are reused.

Fixes:

- InstanceData:

- Fixed assert/crash when building streaming virtual textures from mobile preview.

- Made MarkCellBoundsDirty accumulate static and dynamic dirty flags instead of overwriting them, so a later mark in the same frame no longer clears an earlier one and leaves static chunk explicit bounds stale.

- Fixed an issue with volumetric cloud rendering in splitscreen with r.VolumetricRenderTarget=0, or when using SceneCaptureCube with bCaptureEveryFrame=false.

- Texture:

New:

- Labeled GPUSkinCache and SubmitBufferUploads segments of Unaccounted in GPU Breakdown for CSV Profiler.

Fixes:

- Fixed race between Pak unmount and ShaderLib unload. Also corrected a leak where detached resources were not cleaned up and corrected tracking when r.ShaderCodeLibrary.ShaderMapResourceRef is active.

- Fixed check triggering with unused interpolator removal active.

- Prevented shader library chunk override when cooking monolithically for DLC as it doesn't apply in that case.

- GFP pak unload now may trigger global component RenderState recreation.

New:

- Added Stochastic PCSS (Percentage-Closer Soft Shadows) as a soft-shadow method for directional light VSM projection. It's faster than SMRT but lower quality. Shadow Quality Low and Medium (ShadowQuality@0 and @1) now use Stochastic PCSS for directional lights by default.

Fixes:

- Fixed a crash in volumetric lightmap voxelization and lightmap GBuffer rendering by giving the reference view family the same lifetime as the reference view, so mesh pass processors no longer resolve a scene through freed stack memory.

- SkyAtmosphere: Emit proper UAV->SRV transition for separated Mie/Rayleigh camera aerial perspective volumes. Stored the Mie/Ray RDG textures in the pending view resources and converted them to external SRV access alongside the main volume so RDG emits the correct barrier.

New:

- Replaced LumenMinimal and replace those raygen traces with inline traces. Ray tracing now requires inline support, which should be already the case given that we require DXR 1.1. This removes LumenMinimal SBT overhead, which is ~1/3rd of hit-lighting shader bindings CPU overhead.

- Various small Lumen Radiance Cache GPU optimizations.

- Removed per Lumen subsystem HWRT CVar toggles. Those CVars were added during the initial HWRT bringup for debugging but they don't make much sense anymore (nor they work well)/ r.Lumen.HardwareRayTracing is now the only CVar to toggle between SWRT and HWRT.

- Added support for including translucency depth during Lumen Reflection screen tracing.

- Various smaller Lumen Scene Lighting GPU performance optimizations.

- Removed the experimental GPU driven Lumen Scene update path (r.LumenScene.GPUDrivenUpdate). It has fundamental issues with GPU readback delay which weren't ever solved. New LumenWorldCache has similar characteristics (fully GPUDriven) and is a more promising approach.

- Replaced FRTLightingData with FForwardLightData in order to unify lighting data. This unifies the behavior of RT Lights with other lights (deferred, MegaLights) and shares work between both lights grids.

- Removed RT miss shaders used for lighting evaluation (a bunch of permutations per light / light function) and replace it with inlined light evaluation. Light function is now evaluated using light atlas. ~10% faster hit-lighting in Lumen Reflections when using Hit-Lighting.

- Disabled unused FLumenHardwareRayTracingShaderBase RGS permutations.

Fixes:

- Disabled global distance field in materials during mesh card capture in order to fix mismatches between raster and Lumen Surface Cache when using distance field sampling nodes. Main view global distance field is setup for a different camera location, so materials sampling it (e.g. DistanceFieldApproxAO) produced wrong results in the surface cache.

- Fixed non-Lumen scene captures discarding pending Lumen Scene buffer updates.

- Fixed energy clamp in Lumen Reflections with strong sky leaking or fog.

- Fixed crash when trying to upload more instance indices than GPUScene can hold (MAX_INSTANCE_ID).

- Fixed Lumen view state release condition.

- Fixed an issue where all recursive rays reuse the same bookmark on certain platforms and GPUs which support bookmarks.

- Fixed view overrides for hit-lighting in Lumen.

- Fixed radiance cache sky visibility path.

New:

- Versioned ShaderConductor and DXC by a declared toolchain version that is the same on every host. Allowed sharing the cached shaders across hosts.

- CustomHLSL now has a Preamble property that is pasted verbatim after the include paths. It is intended for helper functions called by the custom HLSL expression.

- HLSL Code panels now supports Find in text (Ctrl+F, F3 to skip over, etc).

- Hid Enable Exec Wire from material editor (it's deprecated in 5.8).

- Removed material path from shadermap editor only data. This is a source of non-determinism in DDC data and is already misleading since multiple different instances could generate the same shader map; no useful information can be cleaned from storing one of these at random - the friendly name (based on the base material) is good enough for all existing usages of this path field.

- Hooked up shader preprocessor asserts to engine check mechanism; these were previously being compiled out. Hardened against null/short source buffers reaching copy_to_action_point.

- Genericized shader symbol format - commonize the filename + bytecode pairs. Eliminates the need for custom "notify" logic in shader formats, as these were only necessary to unravel each format's custom symbol layout.

- Masked materials and materials that use pixel depth offset (PDO) are now excluded only from hardware VRS, and not from Nanite software VRS. Additionally, the exclusion now checks whether the material actually evaluates PDO at runtime, not whether the PDO pin is connected in the graph.

Fixes:

- Fixed CustomPrimitiveData - Vector4 'default' values from materials are not seeded at runtime.

- Fixed a crash that could occur when deleting a material while its shaders were still compiling.

- Fixed shader preprocessor assert encountered when processing macro args - variadic macros with no fixed parameters have num_parameters==0.

- Fixed a crash that could occur when force-deleting a material alongside other assets while its shaders were still compiling.

- Fixed 1-byte null terminator overflow in preprocessor copy loops; this was causing random rare crashes in the wild.

- Ensured symbol export is shut down correctly in the full editor (so deterministic symbols and zip writer functionality work as they do in cooks).

- Fixed the ShaderConductor error reporting path to not swallow message blobs if the custom error parsing fails (instead reporting the errors verbatim).

New:

- Moved culling based on light energy from MegaLights to a shared LightCulling, so that LumenWorldCache, Lumen hit-lighting and LumenPT can also benefit from it. Renamed r.MegaLights.MinSampleWeight to r.LightCulling.MinSampleWeight. Renamed r.MegaLights.LightAttenuationFalloff to r.LightCulling.LightAttenuationFalloff.

- Removed Global SDF tracing support. Global SDF doesn't have enough resolution to cast proper shadows.

- Skipped the standalone Substrate tile stencil pass when no rasterized lighting pass will read it (all lights use MegaLights and ray tracing).

- Optimized sampling by sorting lights by type instead of SceneLightId. ~10-15% faster sampling pass.

- Reduced rescale random variable epsilon in order to have more bits for light sampling and reduce artifacts when too many lights are being sampled using the same random variable.

- Disabled subsurface transmission for low/medium scalability settings and device profiles which don't even use normal subsurface scattering. Disabling transmission makes pixels with subsurface a bit faster and less noisy which helps a lot when using low spp.

- Small optimization by removing unnecessary guiding hash clears.

Fixes:

- Fixed crash on platforms that don't support dispatch rays on async compute.

- Fixed ray guiding on screen edges caused by casting a negative float2 to uint2 before clamp(x, 0, ...). Also fixed the same uint wraparound in the light complexity visualization's history tile clamp.

- Fixed sky tonemapping in visualizations.

- Fixed volume lighting (volumetric fog and lit translucency lighting) ignoring IES profiles.

- Fixed first person contact shadows. First person always disables cast shadows in PrimitiveSceneProxy.cpp, but MegaLights requires this flag to be set in order for screen traces to pickup weapon geometry.

- Speculative fix for GPU access violating when reading HiddenLightHashBuffer in GenerateLightSamplesCS.

- Fixed temporal denoiser breaking after scene texture extent change.

New:

- Improved Nanite culling performance, especially in large scenes. Culling now runs in multiple passes that split simple and complex work into separate shaders, adapt the traversal fanout to the scene, and store candidate clusters as compact ranges.

- Optimized Nanite compute-shading exports for VRS using write compaction. The speed-up is typically be ~5-20% depending on content and platform.

- Optimization: Set tighter scissor rectangle for Nanite hardware rasterization when using dynamic resolution.

- Added a warning and on-screen message when the max number of visible Nanite Assembly parts has been exceeded.

- Faster scene stencil pass that doesn't need to export depth or fetch the visibility buffer again.

Fixes:

- Fixed Nanite material rendering when more than 2^14 shading bins are registered, and removed some unused SW rasterizer shader permutations.

- Fixed incorrect state for stencil write on the custom depth emit pass when it clears stencil.

- Fixed the creation of redundant raster bins caused by custom interpolators/UVs when there is no programmable pixel shader to use them.

- Fixed undefined behavior issue with Nanite Tessellation on hardware with wavesize>32.

- Fixed some issues with async building of Nanite Assembly skeletal meshes on editor shutdown.

- Fixed Max World Position Offset Displacement working incorrectly when WPO evaluation is enabled at runtime on a Nanite proxy that was created with it disabled.

- Nanite bindless: Disabled unsafe merging of materials that are pixel programmable or use tessellation.

- Fixed bug where Nanite depth block was indexed incorrectly.

- Fixed Nanite Tessellation issue where holes could appear at extreme amplification levels.

- Fixed various issues (asserts, graphical corruption, and others) with Nanite scene proxies that are created with meshes that have no mesh sections.

- Various fixes to Nanite rendering in collision view modes.

- Fixed assertion failures during Nanite build that could happen with Nanite Assemblies that have "Keep Triangle Percent" < 100 or "Trim Relative Error" > 0.

New:

- Niagara Content: Updated module/dynamic input descriptions to include notes on the modes and options available to not only make them clearer but to allow extra context to any agents looking for scripts.

Fixes:

- Fixed various safety issues for Niagara geometry collection data interface.

- Fixed NiagaraDataInterfaceWater's bFindClosestBody, which is unreliable in WP (based on the streaming order of the AWaterBody vs. the Niagara emitter).

Fixes:

- Fixed a crash related to tiling due to driver behavior change, and fix a small memory leak.

- RTPSO precompile now honours r.PathTracing.ShaderExecutionReordering CVar.

- Released memory for VSMs when the path tracer is in use. This saves memory that is not relevant when the path tracer is active.

New:

- Added a Tone Curve setting to Project Settings > Engine > Rendering > Default Settings. Post Process Volumes and cameras now default to Project Default, and can still select a specific tone curve. Existing content keeps Filmic.

Fixes:

- Fixed NaN in tonemapper grain sign calculation.

- Fixed an issue where areas that are heavily out of focus, but contain both fore- and background, would select higher mip levels, which caused colors from different depth layers to mix into neighboring pixels. Fixed an issue where an incorrect clamp could produce NaNs on some platforms. Fixed an issue where blocky artifacts could be produced due to an inconsistency in the circle-of-confusion radius calculation between passes when internal resolution is reduced.

New:

- Printed the material payload under the cursor in ray tracing debug views.

- Reduced FPackedMaterialClosestHitPayload (SUBSTRATE_GBUFFER_FORMAT==0) from 64 to 32 bytes in order to speedup ray tracing.

Fixes:

- Added missing synchronization between SBT and passes running raygen shaders on async compute.

Deprecated:

- Legacy RT shadows are officially deprecated by Megalights. The feature remains available, but will likely be removed for UE6. A new cvar (r.RayTracing.Shadows.Supported) is available to prevent compilation of related raygen shaders for project that know they are not using the feature anymore.

- Legacy RT features are now gated behind .Supported cvars such that they are not compiled in by default. These features are slated for removal. These cvars are set to off by default to decrease the number of raygen shaders that must be built.

New:

- Added PSO precaching to UChaosClothComponent. Override CollectPSOPrecacheData on UChaosClothComponent to delegate to the USkinnedMeshComponent base implementation, then enable bRequireRTDynamicGeometryUpdate on all emitted PSO precache entries, since the cloth simulation rewrites the rendered position buffer every frame regardless of material WPO state.

Fixes:

- Used the scene MSAA sample count when collecting depth pass PSOs for precaching.

- Metal: Fixed out of bounds texture, sampler and buffer binding writes.

- Vulkan no longer reports a false ensure when reading back a mip level other than the first from a GPU texture.
