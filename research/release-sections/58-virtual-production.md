### Virtual Production

New:

- AJA media sources and outputs now support 10-bit RGB 4:4:4 over SDI, with the same settings as Blackmagic: SMPTE levels and a linear to sRGB option. The conversion runs on the GPU in both directions and works with GPUDirect. Supported layouts are a single 3G link (Level A or B), 6G or 12G on cards with 12G routing, dual link (SMPTE 372) and four 3G links for UHD and 4K.

Fixes:

- Fixed Media Viewport captures freezing during Play In Editor (PIE), which froze the Media Profile preview and the media output.

- Fixed a crash when one of two media captures using GPUDirect stops. Changing "MediaIO.EnableGPUDirect" during an AJA capture also no longer makes every frame fail: the capture keeps the choice it made when it started.

- Fixed AJA output with GPUDirect failing on every frame when a viewport capture starts.

- Fixed 10-bit YUV video inputs not using GPUDirect, which logged errors on every open and close and fell back to the normal path. With GPUDirect, inputs with widths such as 1280 and 2048 also keep their last pixels.

- GPUDirect video transfers now work on current NVIDIA professional GPUs, such as RTX Ada and RTX PRO Blackwell. Before, only GPUs named "RTX A4000" to "RTX A6000" or "Quadro" used it. Other GPUs are skipped right away instead of waiting over a second for the GPUDirect library to refuse them. Set "MediaIO.GPUDirectProfessionalGPUCheck" to 0 to let the library decide.

New:

- Composure:

Fixes:

- Composure:

Fixed Depth Mesh grid vertices so they align to depth texture pixel centers, which corrects nearest-neighbor sampling of the depth texture. Replaced automatic grid mesh regeneration with a Generate Grid Mesh button on the Depth Mesh component. Generated grid meshes are now named SM_DepthGrid_X_Y.

Deprecated:

- Deprecated GetDefaultSecondInput and bIsFirstPass. Layer inputs are now passed explicitly through layer proxies and Processing chains, and the deprecated members remain for compatibility.

Fixes:

- StereoVideoIngest: Derive component names from filename stem, not filename with extension.

Fixes:

- OpenColorIO:

Fixes:

- TakeRecorder: Fixed Timecode Estimation to prevent PIE recording from failing due to a timecode rollover or the playhead jumping back and forwards in time. Take Recorder Performance: Moved the check if a sequence supports spawnables to PreRecording and out of every tick. Take Recorder Performance: Removed multiple per tick allocations for component comparisons in the Take Recorder Actor Source. Take Recorder Performance: Actors cached if they are being recorded or not by a Take Recorder Actor source on the UTakeRecorderSources object to prevent iterating over all sources every frame.

Fixed lens calibration data being lost when importing .ulens files, and fixed focal intrinsics in millimeters not being normalized on import. Fixed metadata strings not keeping their identity across .ulens round trips, and fixed Lens File focal samples losing their stored precision and calibration flags when reconstructed. Fixed distortion parameter interpolation regressions in single-focus zoom blends and Coons patch edge blends. Fixed derived state, such as aspect ratio, not refreshing when Python edits a Lens File's camera-feed dimensions. Added Python access to fully author Lens File encoder keys, read stored calibration curve attributes, and query STMap derived-map readiness.
