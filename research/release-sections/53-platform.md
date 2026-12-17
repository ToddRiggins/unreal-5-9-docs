### Platform

Fixes:

- Fixed clang 21 error for insufficient sized bitfield for signed enum. Making enum type unsigned and keep minimum bit allocation.

Fixes:

- Replaced deprecated AppKit APIs in UnrealEditorServices.

- Fixed stride calculation causing FMacCursor::CreateCursorFromRGBABuffer to result in corrupted mouse image. Additionally, fix channel swizzling from FColor's RGBA to ARGB required for an NSBitmapImageRep configured with RGB + NSBitmapFormatAlphaFirst.

New:

- Upgraded Agility SDK from 1.618.5 to 1.619.3.

- Enabled named pipe logging for non-Shipping builds.

Fixes:

- Fixed crash that could occur when processing displays for D3D11 and D3D12.

- Set up ClipCursor to lock the mouse cursor every frame for only two seconds after transition to reduce overhead for subsequent frames.

- Fixed get computer name on Windows cutting off names longer than 15 characters, new limit is 63.

New:

- OpenXR extension plugins can now create fully custom composition layers through the new IOpenXRExtensionPlugin hooks IsCustomCompositionLayerSupported() and OnCreateCompositionLayer(), storing custom layer structs with FXrCompositionLayerUnion::SetExtensionLayer<T>(). OnPostCreateCompositionLayer() can chain extension structs onto layers UE creates.

- FBFoveation CVars (xr.OpenXRFBFoveationLevel, xr.OpenXRFBFoveationDynamic, xr.OpenXRFBFoveationVerticalOffset) can now be changed at runtime.

- Split EnumerateViews from LocateViews in OpenXRHMD. EnumerateViews no longer calls LocateViews. It always populates Views with recommended FOV (or the previous default) and identity poses, with no Session or frame-state dependency. This removes the check(bXrFrameStateUpdated) assert that fired when OnStereoStartup re-ran via OnStartGameFrame between OnBeginSimulation_GameThread clearing the flag and xrWaitFrame restoring it. LocateViews is now called directly from OnBeginSimulation_GameThread after xrWaitFrame, and guards against a null Session. Frame-synthesis config also skips zero-sized motion-vector rects.

Fixes:

- MultiView Consistent Deferred Specular Highlights and Cubemap Reflections Mobile deferred lighting unprojected screen positions with PrimaryView, so the right eye used the left eye's matrix under mobile multi-view. Used ResolvedView and the per-eye light grid index instead. A follow-up change will fix the remaining right-eye lighting errors.

- Fixed an issue where exposure was ignored when the mobile tonemap subpass is used. Only fixed exposure is supported, auto-exposure remains unsupported. Mobile tonemap subpass is used when Mobile HDR and Mobile Multi-View are active, or when r.Mobile.TonemapSubpass=1.

- Fixed stereo layer editor preview: Upright texture, correct front face, follow component rotation/scale.

- OpenXR:

- BugHawk of HeadMountedDisplay

- Two OpenXR swapchain crash fixes.

- Fixed reflection captures in the right eye under instanced stereo. ReflectionEnvironmentPixelShader had two reflection-capture grid lookups (the Substrate and non-Substrate paths) that both passed a hardcoded EyeIndex of 0 to ComputeLightGridCellIndex. Under instanced stereo the right eye therefore read the left eye's culled reflection-capture grid cells. Both call sites now pass View.StereoPassIndex so each eye indexes its own half of the culled grid buffer. ComputeLightGridCellIndex only applies the per-eye buffer offset under INSTANCED_STEREO / MOBILE_MULTI_VIEW, so this is a no-op for mono rendering and carries no risk to the non-stereo path.

- Stereolayers with Supports Depth wobble: Prevented dangling next-chain pointers in CompositionDepthTestLayers Pre-size PipelinedLayerStateRendering.CompositionDepthTestLayers (and the 1:1 NativeOverlays / NativeUnderlays / NativeLayerSwapchains arrays) to the exact total header count via new FOpenXRHMD::GetNumHeaders() and FOpenXRLayer::GetNumHeaders() helpers, so AddUninitialized() never reallocates while &Last() addresses are stashed into Header.next via XR_FB_composition_layer_depth_test.

- Fixed Scene Depth sampling in Vulkan Mobile Forward with Multi-View enabled.

- Fixed shadows for vulkan vr preview.

- Null StereoCullingFrustum on FViewInfo snapshot after Memcpy. ViewSnapshotCache::Create bitwise-copies the source FViewInfo into the snapshot block. FSceneView::StereoCullingFrustum is a TSharedPtr, so the copy aliases the source FReferenceControllerBase without AddRef. The snapshot block is recycled without running destructors, so the alias never decrements, but any path that assigns through the snapshot slot later drops the refcount below the genuine owner count and frees the controller early. Zeroing the slot after the Memcpy leaves the snapshot with a null TSharedPtr and keeps ownership solely with the source view.

- Fixed color attachment initialLayout spec violation on frame 0 When a color render target uses loadOp=CLEAR, the render pass attachment description was hardcoding initialLayout=COLOR_ATTACHMENT_OPTIMAL. On frame 0 (or after texture reallocation), the image may actually be in UNDEFINED or TRANSFER_DST_OPTIMAL. The fix sets initialLayout=UNDEFINED when loadOp is CLEAR, since clear discards prior contents anyway. This matches how depth attachments already handle the same case. The render pass full hash already includes initialLayout, so caching produces separate VkRenderPass objects for clear vs load automatically.

- Fixed an issue where volume-domain meshes and particles in volumetric fog would not appear in secondary views when Instanced Stereo or Mobile Multi-View were enabled.

Deprecated:

- Removed deprecated multiviewport from view and view aspects.

- Removed oculus shaders.

- Removed deprecated third-party LibOVR and OVRPlugin Oculus modules.
