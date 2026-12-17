### Movie Render Pipeline

New:

- Added PSD output (single and multi-layer) to the graph. The PSD nodes are part of a new MovieRenderGraphPSD plugin ("Movie Render Graph PSD Support"), which must be enabled to use the nodes. Only Windows is supported initially.

- Graph evaluation got a significant performance boost when the graph declares many variables. Evaluating a ~40-variable graph went from 231 ms (457 ms with every variable wired) to 7-8 ms.

- The Movie Render Graph APV TMV node now has Quality and QP settings. A new APV MP4 node writes Advanced Professional Video (APV) to an .mp4 file that other applications can open; its default file name ends in .apv.mp4 so it doesn't overwrite the H.264 MP4 node's file. When a render writes one file per shot, the APV nodes now number each file's frames from its own first frame and take the start timecode from the render.

- Updated the Collection node to include the ability to paste the names of the currently-selected actors into the "Actor Name" collection condition.

- Updated the queue UI to include a new button that opens up the job's map and level sequence. Several other minor UI changes make accessing the map and level sequence easier throughout the queue.

- Added an "Initializing" UI to the Render Preview window that shows up while the level is loading, shaders are compiling, etc.

- Added a "RHI Resource Snapshot" feature to the Debug node in MRG. This allows you to generate a snapshot of the VRAM usage for a specific frame, then load it up in the Render Resource Viewer. A snapshot can also be generated upon VRAM OOM, rather than a specific frame. Added the ability to generate a memreport on a specific frame via the Debug node.

- Added support for string-based cvars in the graph (int, float, bool, and string are now fully supported).

- Updated the Console Variable node to accept multiple cvars, rather than a single one.

- Updated the queue/graph so graph variables can be marked as excluded from shot overrides (variables now have a "Restrict to Job" property).

- Updated the graph so nodes with connected properties show those properties as connected (disabled w/ a connection icon) in the details panel.

- Added the ability to render 180* panoramas, in addition to 360* panoramas, to the Deferred Panoramic Renderer node.

- Updated logging to include an end-of-shot and end-of-frame memory summary (system and GPU).

- Added the queue into the main graph editor. Queue management, rendering, and graph modification can now all be done in the same window.

- Added additional memory statistics (system and GPU) to EXR metadata.

- Quick Render now reliably shows Control Rig gizmos when the "Editor Only Actors" Viewport Look flag is enabled.

- Updated Quick Render to include "Basic" configuration support, the ability to separately specify the Custom Start/End Frames (rather than needing to specify both), and two new properties (Author and Comment, which work the same way as they do in the normal queue).

Fixes:

- Fixed a bug that caused the graph visibility modifier to always set visibility state regardless of override state. This could lead to the graph incorrectly overriding visibility state set by other engine systems like Sequencer.

- Fixed a crash that could occur when using Write All Samples with Accumulation DOF.

- Fixed a crash that occurred when trying to save a Basic config as a graph, and saving on top of an existing asset with a different type which is already loaded into memory.

- Updated ADOF functionality in MRG to write out samples if requested via the Deferred Renderer node's "Write All Samples" feature.
