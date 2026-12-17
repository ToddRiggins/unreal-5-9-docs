# Unreal Engine 5.9 Release Notes — clean extraction


## What's New?

The release of Unreal Engine 5.9 brings further improvements to the UE5 toolset. This release focuses on bringing your workflows into the editor, with improvements to AI integrations with the Unreal MCP server, expanded Python scripting, and asset generation using Unreal Canvas.

This release includes improvements submitted by our community of Unreal Engine developers on GitHub. Thank you to each of these contributors to Unreal Engine 5.9:

connorhollis-meta, Eric2-Praxinos, ErikGoldman, ffoieoi, JaidenEkgasit-TF, MadDevX, mfgoleleka, mugenmelon, nedmain101, NRG-Nad, PICO-XR, Pyromains, sebasti1a, tntnkn, whalemenace

## Rendering



### Gaussian Splats (Experimental)

With Unreal Engine 5.9, we introduce experimental support for Gaussian Splats, an efficient option for displaying photorealistic 3D content in a scene. You can import Gaussian Splats authored in other applications as PLY or SPZ data and add them to the world.

Niagara integration provides for creative manipulation of Gaussian Splats.

## Character and Animation



### GaiA Animation Generation in Sequencer (Experimental)

With Unreal Engine 5.9, we introduce the GaiA plugin, which brings AI-assisted animation generation into Sequencer. NVIDIA's Kimodo is the first pose generator available.

You can generate animations directly in Sequencer using high-level guidance. For example, you can make characters follow a spline, describe the style in text, or provide key poses at specific frames, and Kimodo generates the animation. You can also write your own generators to plug into the system.

### Skeletal Mesh Modeling Tools Updates

For Unreal Engine 5.9, we updated the Skeletal Mesh Modeling Tools with support for quad meshes and a new approach to mesh element selection.

The updates include:

- You can now import meshes with quad topology by using the new Retain Polygons option during import.

- We updated most tools that support mesh element selection to use a GPU-based selection backend. The new backend supports edge loop selection, live marquee selection preview, and crisp rendering of vertices and edges.

### Unreal Animation Framework (Experimental)

With Unreal Engine 5.9, we introduce the Unreal Animation Framework (UAF), a new node-based animation runtime that gives developers an early look at the next generation of character animation in Unreal Engine.

UE 5.9 delivers:

- Motion Matching, Choosers, State Tree, Montages, and Layer Stacks rebuilt on the new runtime

- RigLogic support for MetaHuman facial animation

- A new Anim Tree editor

- Deeper Rewind Debugger integration

- A Variable Watch window for authoring and debugging animation on the new framework

- A new graph view for StateTree.

## MetaHuman



### MetaHuman Animator, Driven By Agents

In Unreal Engine 5.9, every stage of MetaHuman Animator can be run by an AI agent or a Python script, not only by hand in the editor. That covers bringing footage in, processing performances from video, depth or audio, and exporting the animation. Now a studio can ask an agent to “process every take from today’s shoot onto this MetaHuman”, or script the whole pipeline and run it in batch. Artists spend their time on the performance, not on the processing.

### Markerless Motion Capture, More Accurate From A Single Video

Markerless Motion Capture, the free MetaHuman Animator plugin on Fab, turns video from a single camera into full-body animation, with no suits or markers. In Unreal Engine 5.9, we’ve made improvements so the animation is more accurate. A new tilt correction fixes the camera angle so the performer stands upright, as they did in real life, particularly against texture-less backgrounds. The plugin’s performer skeleton now uses the SMPL-FN representation, staying closer to what was captured, with better-aligned finger joints, so motion transfers more cleanly onto MetaHumans and other characters like the Game Animation Sample UEFN skeleton. The result is animation from everyday video that needs less clean-up before it’s usable.

Key features:

- Tilt correction. A new model corrects the camera pitch and roll estimated from the image, so performers no longer appear to lean when the background has little texture and camera estimation fails. It is controlled by Enable Tilt Correction on the MetaHuman Performance asset, applies to mono footage, and is on by default.

- SMPL-FN performer skeleton. When you process onto the performer, the plugin now outputs an SMPL-FN skeleton in place of an SMPL-X body. It stays closer to the captured motion, has better-aligned finger joints, and retargets more cleanly onto MetaHumans and other characters. The default retargeter is RTG_SMPLFN_MH.

- Preview on UEFN characters. Selecting MHA_UEFN_preview as the Visualization Object on the Performance asset shows the motion on the Fortnite skeleton without a custom retarget.

Markerless Motion Capture is in Beta. It supports one performer, a static camera, and Windows only.

## Framework



### Mass Animation and Movement (Experimental)

With Unreal Engine 5.9, Mass representation supports layered animation on instanced skinned meshes. Large groups of agents can now blend and layer animation instead of playing a single clip each.

Blend spaces and manual layers are both supported. Movement parameters also gain optional minimum speed clamps for slowing down and speeding up, which are off by default.

### StateTree Completion and Transition Control

In UE 5.9, StateTree reports the completion status of each state and task at runtime, and a forced transition jumps directly to a state without evaluating its entry conditions.

The completion API also reports whether a given task counts toward its state completing, which makes the status readable rather than simply present. Global evaluators and tasks now keep their data across a root-to-root transition instead of restarting, so a tree that switches roots behaves predictably.

### DebugDraw Plugin (Experimental)

With Unreal Engine 5.9, we introduce the DebugDraw plugin, which draws debug shapes and text after tonemapping through a lock-free pipeline. This keeps heavy debug visualization legible and inexpensive at high volume.

The plugin is built for cases that draw very large numbers of lines and shapes, such as crowd and AI debugging. Because drawing happens after tonemapping, debug shapes keep their colors instead of being altered by post-processing.

The Rewind Debugger's Visual Logger track draws through DebugDraw. The Visual Logger window can as well, behind a console variable that is off by default.

### Mass Characters Plugin (Experimental)

With Unreal Engine 5.9, we introduce the Mass Characters plugin, which brings replicated character support to the Mass entity framework. A crowd of replicated characters can run at a scale that one Pawn per character does not reach.

Replication is driven by significance. For each client, the few most significant characters replicate as full Pawns, and the rest replicate as lightweight Mass entities drawn with instanced skeletal meshes.

The plugin includes:

- A Game Feature setup action

- Animation handling

- Level-of-detail and significance handling

- Debug tools

The plugin's console variables can be driven from scalability settings.

### Common UI and Input Routing (Beta)

In UE 5.9, activatable widgets change which Enhanced Input modes are active as they come and go, so input routing follows the UI state instead of being managed alongside it.

Additional improvements include:

- Editor Keybind Pass-Through: Projects choose which editor keybinds still pass through while a session is playing.

- Menu Mode Input: The player controller can keep receiving input while the game is in menu mode.

- Input Type Locks: Console commands manage input type locks.

- Focus Diagnostics: Blueprints can read why a widget received focus.

- Gamepad Input Thread: An optional dedicated input thread for gamepads is available and is off by default.

### UMG View Models and In-World Widgets (Experimental)

With Unreal Engine 5.9, we improve view model support and in-world widgets in UMG. View models declared on a parent widget class are now available to child Widget Blueprints, so a binding is written once and inherited rather than repeated down the hierarchy.

Improvements include:

- Shared View-Model Context: Unrelated widgets can share a single view-model context.

- Bind Widget Toggles: BindWidget and BindWidgetOptional can be toggled directly on Blueprint widget variables.

- In-World Widget Compositing: In-world widget components output depth and velocity and carry separate world size, resolution, and layout size, so a widget rendered in the scene composites with the rest of the frame instead of sitting flat on top of it.

## Developer Iteration



### Lore Plugin for Unreal Engine

With Unreal Engine 5.9, the Lore plugin, previously available only in UEFN, brings Lore, Epic’s open-source version control system, into Unreal Engine. Developers can track and manage project changes directly in the editor.

The plugin connects the editor to a local or self-hosted Lore server, so changes can be tracked and submitted without leaving Unreal Engine. Through Python and Unreal MCP integration, you can also script source control workflows, automate repetitive tasks, and give AI agents the ability to manage project changes.

For more information on getting started, visit Lore.org.

### Memory Snapshot Actor Attribution

With Unreal Engine 5.9, memory snapshots in Unreal Insights report every actor that references a package, directly or indirectly. The full set of owners for a cost is now visible, rather than only the nearest owner on each reference path.

The previous resolver stopped at the first actor it found along a reference path, which hid shared ownership. The new resolver runs faster on large maps and is on by default, with a console variable to switch back. Memory Insights query rules are also available through a public API.

### Performance Toolsets for Unreal MCP (Experimental)

With Unreal Engine 5.9, performance toolsets connect profiling data to the assets that produced it, so a performance problem points to the asset to change rather than to a number.

The PerfToolset plugin exposes CPU cycle statistics and the GPU profiler to Unreal MCP, which maps the telemetry back onto the project's own assets. This enables an AI-assisted workflow for artists and designers, whose performance work has historically meant handing a capture to someone who reads profilers for a living.

### Unreal Insights MCP (Experimental)

With Unreal Engine 5.9, we introduce an MCP server for Unreal Insights that gives AI clients a method to start and stop traces on a running client and analyze them. A profile can now be captured and read without driving Insights by hand.

Through the MCP server, an AI client can control capture on a live session, list recent traces, and keep loaded traces across reconnects. The server also uses less memory than the previous implementation.

## Platform



### Web Platform (Experimental)

With Unreal Engine 5.9, we introduce experimental support for building and running projects in the browser on WebAssembly and WebGPU. Projects ship to the web from the same editor and with the same content as every other platform.

UE 5.9 delivers:

- The web platform (Wasm) as a target in the editor, alongside the other platforms

- A page template for hosting the build, and deployment tools for publishing it

- Two rendering tiers, targeting desktop (Unreal Engine's "mobile deferred") and mobile ("mobile forward") devices

- Mouse and keyboard, controller, and touch support

- Web builds on Windows, Mac, and Linux

Full "desktop deferred" support is now under investigation. As an experimental feature, the web platform currently supports only code-based projects.

### OpenXR Extensions Support (Beta)

With Unreal Engine 5.9, you can build mixed reality experiences with persistent spatial anchors using OpenXR (Beta), so that content remains anchored to real-world locations.

We also introduce the experimental OpenXR Render Model plugin, which displays 3D controller models at runtime for accurate in-game representation.

## Editor



### Doodle - Viewport Annotation (Experimental)

With Unreal Engine 5.9, we introduce Doodle, a sketch mode in the editor viewport that draws over the scene with a mouse or stylus, so you can share a note about the scene with collaborators and AI agents.

Drawings are saved and loaded as world bookmarks, so a marked-up view can be returned to or handed on. The tool offers pen size, shape, and color controls, an eraser, and shape brushes. To use this feature, enable the Doodle plugin in the editor.

### Expanded Python Scripting in the Editor (Experimental)

When using Unreal Engine 5.9, you can do more of the editor's work from Python without the editor UI. Python scripting now covers more of the tasks developers perform in the editor UI across many engine domains.

AI agents connected through the Unreal MCP can use the same functions. Long-running operations can be awaited, so a script doesn't freeze the editor while it waits.

### External Agents in Unreal Assistant (Experimental)

With Unreal Engine 5.9, Unreal Assistant can connect to an external agent over the Agent Client Protocol, so developers can bring the agent they already use and run agentic workflows in the editor.

This mode is off by default and is selected under Editor Preferences. Agents are supported once they pass the integration suite. Because the suite checks protocol behavior, capabilities still vary by harness. For example, image replay isn't supported everywhere.

### Production Toolsets for Unreal MCP (Experimental)

In Unreal Engine 5.9, Unreal MCP gains toolsets for the editor systems that production work runs through, so it can read and change project data instead of only describing how.

The new toolsets reach:

- Source control

- World setup through World Partition and Data Layers

- Game Features

- Input

- Navigation

- MetaSounds

- Texture graphs

- Media

- The editor's own data storage

Each toolset exposes the operations that the system already supports, so the agent connected through Unreal MCP works through the same paths a developer would.

### UI Toolsets for Unreal Assistant (Experimental)

With Unreal Engine 5.9, Unreal Assistant can now author and debug UMG, MVVM, and Common UI. It builds widget trees, view-model bindings, and widget animations, and it diagnoses focus, navigation, and input-routing problems in a running session.

Unreal Assistant and unreal-mcp can:

- Build widgets and editor utility widgets from a description or design document, including layout, data connections, and animations

- Explain how an existing widget works, including where its values come from and what each element is connected to

- Drive the UI with input in a running game and track where focus and input go, to reproduce a reported bug and point to the fix

### Fab Agent API and MCP (Experimental)

With Unreal Engine 5.9, Fab exposes search, asset details, library, and downloads to agents, so an assistant can find an asset and bring it into a project without the developer leaving the editor.

The API covers searching the catalog, reading an asset's details, and downloading free assets, with license acceptance handled as part of the flow. A companion Fab toolset makes the same operations available inside the editor and adds the ability to search your library and to download and install previously purchased items.

### Unreal Canvas (Experimental)

With Unreal Engine 5.9, we introduce Unreal Canvas, a card-based generative workspace where artists create images, videos, meshes, and more with help from their AI agents. Unreal Canvas is available directly in Unreal Editor or as the standalone Unreal Canvas App.

Unreal Canvas uses a developer's own model provider keys and CLI agents. Epic does not supply or subsidize models and agents, and generation does not route through Epic services, so the cost and the choice of provider rest with the developer.

## Production Rendering Pipeline



### nDisplay (Beta)

This release includes additional nDisplay features to improve rendering workflows.

- Render nDisplay ICVFX content in Movie Render Graph: Prerender nDisplay-based ICVFX shots for playback of the Inner Frustum, Light Cards, and more in an LED volume. Use the Render Layer capabilities in Movie Render Graph to support external compositing work on Unreal Engine renders before deploying them for a live-action shoot.

- Seamless Bloom: Bloom now renders consistently across viewports, removing the visible seams that appeared at viewport boundaries in previous versions.

### Movie Render Graph

This release brings workflow enhancements and Photoshop support to Movie Render Graph.

- Unreal Assistant and MCP support for faster graph setup and the ability to start render jobs

- Per-render memory statistics to help you optimize content and avoid bottlenecks

- In-editor Photoshop PSD render output with full multilayer support, so you no longer need to transcode.

- 180 degree Panoramic renders in addition to 360 degree.

- Quick Render support for a built-in Basic configuration, enabling fast iteration without complex configurations

## Virtual Production



### Composure (Beta)

Updates to Composure and Media IO focus on faster workflows and better image quality:

- Improved Python and MCP integration for faster compositing setup.

- New passes include Resample, Sharpen, Chromatic Aberration, Segmentation, and Render Target Extraction.

- Direct pass editing, a Transform 2D viewport gizmo, and live editing in PIE.

- Preprocess depth textures with passes for more control over the projected depth mesh.

- Improved keying, blur, and holdout edges.

- 4:4:4 SDI video support for AJA and Blackmagic devices.

## Platform SDK Upgrades

- Windows

- IDE version used for engine builds

- GDK

- Linux

- macOS

- iOS / tvOS / iPadOS / visionOS

- Android

- EOS

- Steam

- Switch

- Switch 2

- PS4

- PS5

- ARCore

- ARKit

- OpenXR

- Web (Wasm):

## Release Notes



### AI/ML

New:

- Added support for indexing PCG Graph assets in the experimental Semantic Search plugin. PCG graphs are described from their structure (nodes and edges) instead of a thumbnail.

New:

- The MCP server now streams "tools/call" progress over "text/event-stream" in every protocol version when the client accepts Server-Sent Events (SSE) and sends a progress token. Other calls still return a single JSON response.

- Added a local stdio transport to the experimental MCP Client Toolset plugin. The editor launches a local executable and talks to it over stdin/stdout (newline-delimited JSON-RPC 2.0), with no network endpoint or authentication. The server process stops when the editor closes.

- Grouped the MCP server settings under a single "MCP Server" category. Fields that don't apply to the selected transport are now hidden.

Fixes:

- Fixed a crash that could occur on editor exit while the MCP client toolset was waiting for a server to acknowledge initialization.

### Animation

New:

- Added socket support as the warp point offset in motion warping. EWarpPointAnimProvider::Bone now accepts a bone or socket name in WarpPointAnimBoneName, matching the game-side warp target which already accepts either. Previously a socket name silently resolved to no bone and the warp point offset fell back to identity. Also fixes an issue in URootMotionModifier_AdjustmentBlendWarp where duplicate root bones could be added to the target bone container.

- MotionWarping:

Fixes:

- AnimBlueprintToolset: Refused a singleton anim node written into the wrong kind of graph.

- Fixed control rig pose dialog using virtual asset paths when generating asset which could cause the creation to fail.

- Fixed motion warping notifies that overlap on different tracks being ignored.

- Changed Codec to a weakobjptr to avoid a potential crash on editor shutdown due to Codec having already been marked for gc.

New:

- Added a button to swap the child and parent selections in the Snapper tab.

Fixes:

- Fixed the Toggle Motion Paths hotkey doing nothing until motion paths were turned on from the viewport toolbar, and not updating the toolbar button.

- Curve Editor:

- Fixed the Time Offset tween tool flattening the curve when the offset exceeded the selection's length, and not keeping the curve's shape on sparsely keyed curves.

- The Filter Asset By Skeleton toggle in the Control Rig asset pickers is now saved between editor sessions and shared by all pickers, and it's available under Editor Preferences > Control Rig Editor > Asset Picker.

- Fixed the Animation Outliner collapsing all its nodes when a level sequence with spawnables was saved.

- Fixed the Snapper tool losing spawnable actors picked as children when the level was saved.

- Constraints:

- Added the missing documentation comments to the MovieScene constraint channel helpers and SAnimSegmentsPanel.

- Fixed motion trails coloring the current time incorrectly when they showed only part of the sequence's range.

- Fixed an assert when the Control Rig tween overlay was created.

- Fixed right-click dragging not panning the Snapper tab.

New:

- Mutable: Upgraded the Mutable plugin, which upgrades Mutable, and the Mutable plugins that depend on it. Mutable leaves Beta, and MutablePopulation is removed.

Fixes:

- Mutable:

New:

- Added the a.AnimNode.ControlRig.LODThreshold console variable, which caps the Control Rig anim node's LOD threshold through scalability settings.

- RigVM: Dropping a variable from the graph explorer onto an output pin now adds a Set node for it, wired to that pin.

- The Rig Hierarchy, Animation Outliner and Modular Rig hierarchy search boxes now support AND, OR and NOT expressions, like the Content Browser.

- Added FControlRigEditMode::OnExtendTabMenu, a delegate that lets plugins append their own entries to the level viewport TAB menu. The menu now also opens when only extenders contribute entries.

Fixes:

- RigVM:

- Fixed a crash when the IK Rig or Control Rig asset editor closed while its Import Hierarchy dialog was still open.

- Fixed duplicate Sequencer curves and broken control selection after a renamed control's old name was reused by a new control.

- Included nested function names in generated bytecode callstack. This allowed the correct entry in the execution stack window to be selected when an inline nested function is selected within a graph.

- Partial forward port of 58902002 which was dead ended in 5.8. This change ensures that rigvm editor asset subobjects that were created prior to 54682335 have their RF_Public flag cleared on postload.

- Fixed control limits being ignored when editing vector and Euler transform values in the details panel, and transform animation channels showing empty Value fields.

- Fixed the Anim Sequence "Bake To Control Rig" menu listing different rigs than Sequencer's and missing rigs that have no Blueprint.

- Fixed duplicated and pasted rig hierarchy elements losing their settings, such as control limits and rotation order.

- Fixed animation channel values not scrubbing in the details panel after their Min/Max limits were disabled.

- Fixed false "already depends on" tick dependency warnings from the Control Rig Component when several mapped bones came from the same component.

- Fixed the mesh deforming incorrectly at leaf bones spawned during construction when Construction Mode was enabled.

- Fixed Control Rig edit mode box and frustum selection ignoring the InSelect parameter, so callers can now use them to deselect.

- Fixed control shapes with a rotated Shape Transform stretching along the wrong axis when the control was scaled on a single axis.

- Fixed a space-switched control and its children jumping to the bottom of the Control Rig track in Sequencer, for example when undoing Key Control Rig Space.

- Fixed pinned viewport commands in the Control Rig and Persona editors disappearing when the editor was reopened.

- Fixed debug drawing disappearing from the Control Rig editor viewport after compiling the rig during PIE.

- Fixed the viewport's Direct Manipulation list not updating when array elements were added to or removed from the selected node until the node was selected again.

- Fixed the Set Default Parent node doing nothing when the new default parent was already one of the item's parents.

- Fixed dropping a variable onto a pin in a Blueprint-based rig doing nothing and triggering an ensure.

- Fixed connectors disappearing from the hierarchy of a rig module when they were dragged onto another connector.

- Fixed bones added in the Rig Hierarchy panel not being drawn in the Control Rig editor viewport when no preview mesh was set.

- Fixed modular rigs keeping stale connections after a module's connector was deleted or changed from an array connector back to a single connector.

- Fixed modular rigs still showing a connector that had been deleted from a rig module, even after saving and reloading.

- Updated HandleGetSelectedClicked and HandleBrowseClicked so they can deal with pin custom widget types for expected rig element types. Also added OnGetSelectedClicked and OnBrowseClicked support for curve pin widgets.

- Fixed edits to an array connector's targets in a modular rig being rejected after an empty target row was moved to the top of the list.

- Fixed bones and controls resolved by a connector missing from the Bone and Control dropdowns in rig graphs.

- Fixed a connector's Use Selected button skipping connection rule checks, and made it resolve only the selected elements the connector supports.

- Fixed marquee selection not selecting sockets in the Control Rig viewport, and clicking not selecting nulls.

- Fixed the Get Pose Influences node returning empty results unless the pose asset's skeletal mesh had also been imported into the rig hierarchy.

- Fixed Get Interaction staying false while an animation channel's value slider was dragged in the details panel.

- Fixed several problems editing Nulls and Bones in Construction Mode, including gizmo drift, transform edits not sticking, broken undo and stale selection.

- Fixed duplicating or mirroring a modular rig module sometimes resetting its Vector and Transform values to the module defaults.

- Fixed controls sometimes using the default shape on first open because Set Shape Library from User Data couldn't load a shape library that wasn't already in memory.

- Fixed Select Spawner Node in the Rig Hierarchy doing nothing for elements spawned from a public function in another asset.

- Fixed the Swap Function dialog showing full internal paths instead of plain function names for functions in blueprint-independent rigs.

- Fixed the Align options in the Rig Hierarchy's drag-and-drop menu failing with a Python error and the "All" entry missing from the Align submenu.

- Fixed false "Found invalid queued notification" errors in Compiler Results when a construction event removed, renamed or reset hierarchy elements.

- Fixed a modular rig module variable's binding menu showing or hiding "Remove Binding" incorrectly until the rig was recompiled.

- Fixed Set Bone Reference Pose in the Rig Hierarchy context menu doing nothing and logging a Python error.

- Fixed selected controls being drawn unselected in the viewport after compiling a modular rig.

- Fixed Rotator, Scale and Scale Float controls snapping to the new parent's origin after a space switch.

- Fixed the first Available Spaces entry on a control with no parent being impossible to rename, remove or reorder.

- Fixed Copy Python Script in Class Settings leaving out controls' available spaces.

- Fixed Bake To Control Rig and Load Animation Into Section losing the animation's timecode attributes.

- Fixed compiling a blueprint-independent rig resetting its pose and Anim Details values to defaults in a level sequence until Sequencer next evaluated.

- Fixed integer controls and animation channels that use an enum ignoring their Min/Max limits.

- Fixed Control Rig Blueprints saved before 5.7 not being added automatically as a Default Animating Rig when their actor was added to a level sequence.

- Fixed the Apply Multiple Poses node collapsing every bone to the origin when all pose weights were set to zero.

- Fixed mirroring a modular rig module leaving it connected to the original side's elements when the element names used a different case from the search text.

- Fixed control names in Sequencer not updating after a control override was disabled.

- Fixed element name pins showing as invalid (red) after their element key was set, until the name dropdown was opened.

- The Available Spaces section of a control's details now also lists the parents it can switch to, including those created by the Create Parent Relationship node.

- Fixed dropping rig elements onto empty space in the Rig Hierarchy not unparenting them.

- Fixed renaming a modular rig module reporting its own current name as already in use.

- Fixed the Compiler Results tab opening as a floating, empty window every time a blueprint-independent modular rig was opened.

- Fixed blueprint-independent rigs not being selectable as the Default Animating Rig on a skeletal mesh component.

- Fixed undoing a preview mesh change on a blueprint-independent modular rig not restoring the previous mesh and leaving modules unresolved.

- Fixed Reset All Transforms in the Rig Hierarchy skipping nulls and sockets.

- Fixed the floating Pick Space window sometimes staying open after you clicked away from it.

- Fixed duplicated rig elements getting a lower number than the original, for example TestControl_5 becoming TestControl_2 instead of TestControl_6.

- Fixed the Select Control Blueprint node selecting nothing on FK Control Rigs when given a control name as it appears in Sequencer or the Animation Outliner.

- Fixed a comment node's tooltip in rig graphs not updating after its Details text was edited.

- Fixed sockets and connectors in the modular rig viewport overlay appearing offset from their elements when the editor's Application Scale wasn't 1.0.

- Fixed undo not restoring the size of a resized comment box in rig graphs.

- Fixed the viewport gizmo flickering between modes when selecting controls that support different gizmo modes, such as a Float and a Rotator control.

- Fixed string pins that contain line breaks or quotes flooding the log with "Bad quoted string" warnings.

- Fixed a crash when assigning a Pose Asset to a connected Get Pose Cache node when the rig had more bones than the pose asset's skeleton.

- Fixed the scale lock on a control's Shape Transform turning itself off whenever the Details panel refreshed.

- Fixed compile errors after renaming or retyping a variable created from a function's local variable when the function was promoted to a collapse node or expanded.

- Fixed duplicating or pasting a variable in a blueprint-independent rig dropping its description, category and other settings.

- Fixed Ctrl+dragging an already selected element from the Rig Hierarchy into the graph not creating a Get node.

- Remapped the Control Rig layer instance source anim instance on Blueprint reinstancing UControlRigLayerInstance::HandleObjectsReinstanced forwarded OldToNewInstanceMap to the control rig nodes only. It never followed the replacement of the source anim instance, so recompiling the source Animation Blueprint left the layer instance driving the old instance, and then with no input pose at all once that instance was collected. Re-point the input pose at the replacement. This goes through the proxy, not UControlRigLayerInstance::SetSourceAnimInstance, because the reinstancer already remaps the component LinkedInstances array.

- Fixed assert in FUObjectArray::IndexToObject when a Control Rig layer instance outlives its source anim instance FAnimNode_ControlRigInputPose cached a raw FAnimInstanceProxy pointer and a raw UAnimInstance pointer for its source instance. Nothing told the node when that instance went away, so recompiling the source Animation Blueprint left both pointers dangling: the proxy is deleted by UAnimInstance::BeginDestroy and the instance is then purged. The next tick read the destroyed instance through FScopeCycleCounterUObject and asserted on InternalIndex == INDEX_NONE. Hold the source instance weakly and gate every use of the proxy on it, so the node drops the link by itself.

- Fixed actors snapping back to where the drag started when moved with the screen-space or planar translate gizmo, whether or not they were constrained.

- Fixed ControlRig concurrent initialization crash.

- Fixed heap corruption when multiple ControlRig instances of the same class initialize concurrently UControlRig::InitializeFromCDO reads the shared source hierarchy (the class CDO or runtime asset) while also writing to it: it registers a listening hierarchy and toggles the cache validity flag. Nothing serialized this, so N rig instances initializing on anim worker threads corrupted the source hierarchy ListeningHierarchies array.

- Fixed an EnginTest issue (1424171) where ControlRig.Modules.OverrideSerialization was missing expected error logs.

- Guarded UControlRig::GetDataSourceRegistry NewObject with FGCScopeGuard.

- Fixed editor World memory leak from auto-owned RigVM world-transform data source.

- Fixed ImportSkeleton not working when used on control rigs played via Verse.

- Fixed two heap-use-after-free bugs at ControlRig import from text and connect connector to elements functions.

- Fixed Float variables not being mappable to anim curves on the Anim Blueprint Control Rig node.

Fixes:

- Routed the Deformer graph scripted default value and component binding edits through the action stack to prevent undo issues.

- Fixed Deformer graph editor crash when undoing a variable, resource or component binding added from the scripting subsystem.

- Fixed Deformer Graph editor crash when duplicating a graph whose data interface object is owned by the graph instead of the node.

New:

- AI agent and python support added for the full ML Deformer and its models.

Fixes:

- Fixed a Pose Driver crash when the current LOD strips a source bone. A LOD can strip a source bone that the mesh still has. The bone reference then has a valid mesh index (HasValidSetup is true) but its compact pose index is INDEX_NONE. - GetRBFTargets with Eval From Ref Pose checked only the upper bound of the compact pose index, so it called GetRefPoseTransform(-1) and asserted. - The additive DrivePoses path in Evaluate_AnyThread wrote to Pose[-1] with no check. Both sites now skip a source bone with an invalid compact pose index.

- Fixed issue in root motion extraction methods where a start position that's greater than the length of the sequence will cause us to hang indefinitely. Root motion extraction methods now wraps to sequence duration to prevent this. A similar change has been added to notify sampling. This change also modifies the sequence evaluator node so that it always clamps the internal time accumulator each frame so it can't exceed the duration of the clip which is inline with the behaviour in the sequence player node.

- Full fix for FEncounteredStateMachineStack::StateStack using mem stack allocator when it's data can persist outside of the stack which resulted in invalidated memory. As a result, also bumps state stack inline allocation to 8 to avoid more heap allocations. A hotfix compatible workaround was previously implemented at 57738922 and dead-ended in 5.8.3.

- Animation Recorder: Fixed rebaking onto an existing anim sequence at a new frame rate keeping the old frame rate and stretching the animation's length.

- AnimSequence: Exposed looping flag to the asset registry.

- Fixed an issue where creating a new notify from a blueprint function library did not call the creation callback.

New:

- Sequencer / Anim Mixer: Python and MCP Toolset support enhancements for Sequencer.

- AnimMixer: Added a UAF anim node form of the mix The mixer currently builds its result as an FAnimNextEvaluationTask program. This adds a second form, a tree of UAF anim nodes and ops, so the mixer can drive the new animation runtime. Sequencer.AnimMixer.UseAnimOps chooses which form is published and defaults to the program, so nothing changes until it is turned on. Sections that only write an evaluation task, including third-party ones, are wrapped in a node.

- Added UnregisterChannelInterface to ISequencerModule. Allowed a module to remove a channel interface it registered, so a module that restarts can register again.

- Improved editor idle performance with large sequence hierarchies by caching the unsaved-changes state behind the Save button icon.

- AnimMixer: Bound a mixer tree's per-frame values to UAF variables, and resolve a UAF target's route from the system asset, taking over the system output when no other route exists.

- UAF: Added an asset that plays a node description tree built in code.

- LevelSequenceEditor: Added RestorePreAnimatedState and a native GetCurrentSequencer to the Level Sequence Editor Blueprint Library.

- Exposed IsPlayableDirectly and SetPlayableDirectly to Blueprint and Python through UMovieSceneSequenceExtensions.

- Cvar to disable autothumbnails: Sequencer.DisableSaveAutoThumbnail.

- The "Stop Playback when Jumping to Start or End" preference is now "Stop Playback when Scrubbing or Jumping to Start or End". When it's on, scrubbing during playback pauses playback instead of resuming it.

- Removed redundant event handler Unlink calls from FSectionOutlinerModel destructor. TNonIntrusiveEventHandler and TIntrusiveEventHandler both unlink in their own destructors, so the explicit Unlink calls in the FSectionOutlinerModel destructor were redundant. The OnConstruct unlink-before-link guards are retained since OnConstruct can run again on view model recycling.

- Routed every section add/remove path through the UMovieSceneTrack wrappers so lifecycle hooks always fire.

- Added a GetSequencer() function to FLevelSequenceEditorSpawnRegister.

Fixes:

- Fixed a crash on editor exit when the editor was closed right after a selection change between Sequencer and the Curve Editor.

- Fixed client crash from null SequencePlayer in ALevelSequenceActor::InitializePlayer under Iris.

- Fixed replicated level sequences restarting from the beginning for clients that joined mid-playback.

- Fixed a cook crash caused by subsequence or shot sections with an infinite range. These sections are now skipped and reported as errors.

- Fixed clients sometimes getting stuck in cinematic mode, with the HUD hidden and input disabled, when a replicated sequence stopped.

- Property tracks now refuse to bind to a property whose type doesn't match the track.

- Fixed duplicating a level sequence that has a director blueprint renaming the original sequence's director class, which broke the original on reload.

- Sequencer Anim Mixer:

- Fixed Alt+marquee deselect clearing every selected key instead of only the keys inside the marquee.

- Outliner scripting locks, mutes and deactivates rows the way the outliner columns do.

- Fixed pasting a section onto a blendable track deleting any existing section it only partly overlapped, along with that section's keys outside the pasted range.

- Respected ForcePrePostTask when a scheduled entity task has no required components.

- Anim mixer layers keep the actor-selection behaviour their child track registers.

- Anim Mixer bone matching can take its rotation from the root motion, and yaw matches no longer flip or depend on bone axes.

- Fixed objects jumping when attached with an Attach track to a socket on a component that isn't the actor's root component.

- Fixed assert opening a template sequence containing a track with no supported track editor.

- Fixed a crash when dragging an animation onto a skeletal mesh binding with the Sequencer Anim Mixer plugin enabled.

- UAF: Stopped a completed dead blend transition reinstating its extrapolation op.

- Fixed anim mixer root motion bakes evaluating at the wrong time in sub-sequences.

- Fixed a crash when deleting a section whose curves were open in the Curve Editor.

- Fixed an ensure, and curves showing the wrong channel, when a channel shown in the Curve Editor was removed, for example by undoing a space switch or constraint.

- Fixed selection expanding the Curve Editor tree when Auto Expand Curve Editor on Selection was disabled.

- Fixed a fatal world leak error when changing maps in the editor after a Sequencer camera shake had been previewed.

- Fixed opening Sequencer switching the level editor out of its current mode.

- Fixed changing a skeletal animation section's range from script not recalculating the transitions next to it.

- Anim Mixer: Added FBX export and the Map Skeletal Motion to Root option to Anim Mixer tracks, matching the Skeletal Animation track.

- Fixed the Sequencer filter bar treating newly added filters and custom text filters as failed additions.

- Sequencer Simple View:

- Fixed the inline key value editors in the Sequencer tree sometimes editing the wrong channels after the tree refreshed, and fixed a possible crash.

- UMG Sequencer: Fixed a possible crash when widget animations were torn down while Sequencer was evaluating.

- Fixed the + button on an Anim Mixer modifier row adding unrelated modifiers. It now only adds more sections of that row's own modifier.

- The preserve-ratio toggle in the Sequencer tree is now hidden on tracks where no channel supports it, leaving more room for track labels.

- Fixed a crash when keying an element of an object reference array, and fixed soft object references to unloaded assets being keyed as empty.

- Gave several Sequencer, Control Rig filter and Cinematic Viewport command contexts readable names in the Keyboard Shortcuts editor.

- Fixed crashes in Sequencer when deleting object bindings, undoing, or rebuilding the tree.

- Fixed a rare crash when a widget animation stopped after it had already been torn down.

- Fixed setting a view range bound to frame 0 being silently ignored, and resizing the track area not keeping the zoom level.

- Fixed the Data Layer track's asset picker listing External Data Layers from inactive Game Feature Plugins that can't be used.

- Fixed a crash on editor shutdown caused by Sequencer updating Details panels.

- Fixed isolating a curve in Sequencer limiting manual keying to the isolated channels. Isolation now only affects what's shown.

- Cleanup: Removed unused local variable in UMovieSceneCVarTrack.

- Fixed deleted custom filters coming back when a level sequence was reopened.

- Fixed UMovieSceneSequencePlayer::GetEndTime() returning the wrong end time for sequences whose duration ends partway through a frame.

- Fixed the playhead's time display showing the subsequence's local frame number instead of the parent's when the sequences had different frame rates.

- Fixed marquee-selecting keys not clearing the marked frame selection.

- Creating a camera now only makes it a spawnable when the sequence supports a spawnable binding type.

- Fixed moving a marked frame clearing the current selection.

- Fixed undoing a marked frame clearing the selection in the viewport and Sequencer.

- Fixed a popped-out Transport tab reopening as a floating window instead of where it was docked.

- Ease Curve Tool: Fixed the Ease Curve Presets window cutting off presets because of where it opened on screen.

- Clicking or scrubbing the timeline during playback now keeps playing from the new position instead of stopping.

- Snap to Frame now snaps keys to the displayed time, matching Set Key Time and Rekey. This only changes results for keys in sections that start between frames.

- Sequencer no longer re-evaluates on undo by default.

- Fixed the time warp key editor not updating after the time warp curve type was changed.

- Fixed pasted keys on float and double channels not having their auto tangents recalculated.

- Fixed New Take creating malformed shot names when the take separator wasn't the default underscore.

- FBX Import: Fixed key tangents being scaled incorrectly when importing FBX animation into Sequencer.

- Sequencer Control Rig ECS Fix Control Rig losing its skeletal mesh binding when toggling AutoBake under ECS.

- Fixed an empty band below the pinned items in the Sequencer tree when every item was pinned.

- Fixed use-after-free in FPreAnimatedStateExtension::RemoveMetaData.

- Fixed crash resolving the editor for a detached outliner item.

- Fixed key editor value box overwriting keys on focus loss.

- Fixed client crash tearing down a DaySequence during GC or seamless travel.

- AnimMixer: Fixed looped root motion jumping sideways at loop boundaries when a Yaw/Roll offset is set.

- Fixed the editor viewport keeping a camera's roll after being unlocked from a camera cut.

- Anim Mixer: Fixed mix layer reorder leaving section outliners missing under affected layers.

- Added option to recache InitialValue used by entities.

- Fixed crash when creating binding endpoint outside of sequencer.

- Fixed the undo stack getting locked when creating a key was interrupted, for example by moving the mouse off the track during the click.

- Fixed an ensure when using Auto Size on a skeletal animation section that had been shortened below the animation's length.

- Fixed a Sequencer crash with null SequencerEdMode, for headless builds.

- Fixed section bars and tree rows not refreshing after a section was dragged between layers in an Anim Mixer track.

- Fixed the object binding menus holding a strong reference to Sequencer, which could keep a closed Sequencer alive or cause a crash.

- Fixed a Control Rig staying bound to its object after its section finished when the Anim Mixer was producing the pose.

- Fixed keying, moving and naming sections hosted by a track decoration, such as the Anim Mixer's root motion target section.

- Showed channel keys when collapsing a decoration row.

- Mirroring decoration fixes for Animation Mixer Make the mirroring decoration show up properly in the Sequencer outliner with an asset picker for the MirrorDataTable, and fix the backwards-compatibility path that was stomping the decoration value.

New:

- Morph Target Sculpt Tool: Move sculpt brush now honors Strength. At Strength 0.1 the surface moves a tenth of the cursor movement.

### Audio

New:

- Added logic for a platform that disables threading, but can still create a single audio rendering thread (needed for Wasm).

New:

- Removed option to delete control bus sections directly.

- Bulk audio attach actor also offers component/socket pickers. Changing the bound actor on multiple selected audio sections at once now chains the same component and socket popups that the single-key path uses, applying the chosen component and socket to every selected section.

Fixes:

- Sound assets now update both a section's UI and their own audio playback when saved.

Fixes:

- Fixed a bug that would alias subtitle queue timers, potentially causing them to get stuck onscreen.

### Editor

New:

- Retired 3.11 Python and packages.

- Subscribed to OnElementReplaced such that any element with a ITedsTypedElementBridgeInterface can replace a stale TEv1 handle. Also adds that interface to Actor Components.

- Added delegates firing when an actor is locked to the viewport.

- Proxy Table:

- Allowed users to extend Map_Check with python/blueprint via delegate. There are two new dynamic delegates to do this.

- Improved both the static and skeletal mesh UV visualization.

- Added a virtual GetContainerName() method to the Chooser parameter interface, which returns the display name of the bound context type.

- TEDS:

- Vertex snapping now snaps to the skinned (posed) vertex positions of Skeletal Meshes. This is on by default and controlled by the console variable "Editor.VertexSnapping.UseSkinnedPositions".

Fixes:

- Don't assert when the editor loses focus while a rename action was in progress in the Content Browser.

- Fixed the property ratio lock leaving components at zero unchanged, and compounding the result when editing several selected Actors or assets together.

- A typed edit with the ratio lock on is now a single undo step.

- Fixed a crash on editor shutdown that occurred when the Pixel Inspector panel was still alive after its editor dependencies had shut down, such as when quitting with a script. The panel now releases its resources once before engine teardown.

- Fixed TRS gizmo losing its visual at some extreme camera positions.

- Fixed FSoftComponentReference and FComponentReference not working when referencing a component on the actor owning it, in various places (details view, serialization, physic).

- Fixed an issue where the scale gizmo's delta label showed a value that didn't match the scale shown in the Details panel.

- Fixed the UKismetStringTableLibrary public API. It was unintentionally turned 'private' in a previous release.

New:

- The default USD Pregen submit script will now launch a temporary controller process if one is not available.

Fixes:

- Fixed MaterialX materials being shared across targets on USD Pregen editor imports.

- Fixed GeomPropValue and shader texture nodes implicitly needing to be produced in the same order for primvar baking to work when importing USD stages via Interchange.

- Fixed USD Pregen worker submissions not working with asset layers that lack defaultPrim.

- Fixed MaterialX materials never being produced when doing Interchange async imports.

- Fixed duplicated mesh sockets when reimporting a Static Mesh using Legacy FBX importer.

New:

- Upgraded Python to 3.13.17 (CY2026 VFX Reference Platform).

- Added support for adding additional sys.path entries via IPythonScriptPlugin.

New:

- Have the spacer above the scrollbar show with a continuing header color when using SHeaderRow.

- Added keyboard shortcut to toggle between Designer and Graph views.

- Implemented correct occlusion culling for viewport highlighting overlays.

- Implemented a maximize/restore viewport system for the Entity Prefab Editor viewport.

Fixes:

- Fixed expanded items of an array variable collapsing in the Details panel when an item was added or removed, or when the variable was selected again.

- Fixed reopening an asset editor docked in the main window doing nothing after the editor layout was reloaded.

- Fixed duplicating an asset with Duplicate, Copy Here or Save As losing its captured thumbnail, which left copied Control Rig poses blank.

- Fixed Control Rig assets, and other assets whose editor edits a sub-object, not appearing in the Recent Assets list.

- Fixed structure details views ignoring FDetailsViewArgs::bShowHeaders, so they can now hide category headers like SDetailsView.

- Fixed animation editor modes drawing gizmos when they weren't needed.

- Fixed popped-out tabs, such as Sequencer's Transport tab, resizing a floating window that also held other tabs.

- Duplicated class names in the class picker are now disambiguated by their path.

- EditorUsability:

- Fixed the perspective viewport camera jumping to the world origin when ejecting from a camera piloted from Sequencer.

### Foundation

Fixes:

- Fixed deprecation warnings from ENUM_RANGE.

- Fixed warnings seen with Clang 23.

- When IOStore is enabled, -createchunkinstall does not exclude non-chunk-0 .utoc/.ucas/.sig/.uondemandtoc files from the final package.

New:

- LazyObjectPtr Deprecation: Commandlet that parses project data through the asset registry to generate a mapping of GUID -> soft object path that can be ingested through ini for conversion on load.

- SavePackage: Changed the default error handler for SavePackage to be GWarn rather than GError, so that errors reported from SavePackage do not assert. The Editor IDE should never crash except in cases where data loss is possible, and those should use local assertions rather than relying on the error handler. Cook saves (and other procedural saves) should rely on errors being logged rather than on crashing the cook. Added LogSavePackage category to the log messages written to the SavePackage Error output, to follow the best practice for logging in engine (log messages should be categorized).

- Updated minimum supported Visual Studio 2022 version to 17.14.

- Increased maximum size of generated UStructs from 64K to 12MB. The bitfields are used to take advantage of padding that was already there to ensure that sizeof(UECodeGen_Private::FStructParams) remains unchanged. Renamed FStructParams::SizeOf to make it clear that it's now an unpadded size, got from DataSizeOf. Fixed typos in FVerseEnumParams::QaulifiedName and FVerseStructParams::QaulifiedName.

- Improved asset analytics performance by moving a good part of it out of the game thread - 1s to 120ms during boot.

- Added TStringLiteral<CharType, N> to operate on string literals at compile time.

- Added FManualPipe where launched tasks are queued in the pipe when ready but requires manual pumping to execute.

- Added FTickingPipe which additionally will pump itself at every tick from the game thread.

- Added SetShuttingDown() and WaitForIdle() to the DDC ICache. Use these to migrate away from WaitForQuiescence().

- Made delegates with payloads save as unbound if the object is stale. Non-payload delegates still save as before, to avoid patch bloat.

- Moved TDereferencingIterator into the correct header and brought it up to spec with the operators available in TIndexedContainerIterator.

- Updated DDC cache stores to be natively async to avoid the hierarchy creating an async wrapper.

- Added UE_FOR_EACH_IN_TUPLE and UE_FOR_EACH_IN_TUPLE_WITH_SEPARATOR which are like their corresponding variadic macros, but take a single bracketed tuple argument instead. Added tests for this.

- Added UE_ADD_OPTIONAL_PARENS which optionally wraps its arguments in parentheses, the opposite of UE_REMOVE_OPTIONAL_PARENS. Added support for this to UE_FOR_EACH, so a unary macro can be used with UE_FOR_EACH without having to wrap each variadic argument in parentheses.

- Added concept to check if all types in a variadic list are unique. Updated TVariant to use this concept.

- Allowed for finding other platforms' DPs in their config system, so for instance -game -dp=SomeNDAPlat.

- Added UE::CTSoftClassPtr and UE::CTWeakObjectPtr concepts. Added some rules for how we should be writing concepts.

Fixes:

- Fixed root cause of several ensures when FAppTime::Get is used by render commands issued from the game-thread (valid), but by another a delayed task triggered from another thread (i.e. without a time context). Details:

- Fixed crashes caused by a response in DevHttp being destroyed during SendAsync when it is canceled before its Begin command is queued.

- Fixed FName hash collisions between adjacent name numbers.

- Counted DDC replication requests in the hierarchy as outstanding work to fix an editor shutdown crash.

- Always stage movies as NonUFS files, even for file-server or zen-streaming runs without paks. Several movie streamers open their source with native OS/media APIs rather than through IPlatformFile, so a movie that only exists as a UFS file served over the network can never be played by them.

- Fixed potential assert during shutdown on certain platforms.

- Fixed TObjectBuilder::SetParam array detection (TIsArray -> TIsTArray_V).

- Only get the MTAccess TLS reader once - more efficient and can watch it in the debugger.

- Shut down the loader before the UObject system to avoid race conditions that could happen otherwise.

- Fixed potential use-after-free when multiple piped tasks have the same prerequisites.

- Fixed serialization function thread-safety.

- Added a comment to StaticEnum<T>() to guide users to the correct solution if they call it with a forward declaration of the enum instead of including the header defining the UENUM.

- Fixed ImportText of unbound delegate properties, which are exported as (null).None, where the parser expected to find a period inside the parentheses.

- Fixed possible linkage errors on the undefined exported copy constructors/assignment operators of container allocators being reported by licensee.

- Fixed TMap::GetKeys(TArray&) which was not honoring the KeyFuncs of the map.

- Fixed FormatStringSan to catch TEnumAsByte used as an integer argument.

- Fixed template object class check when dealing with native CDO.

- Fixed UE_STRINGIZE which was sometimes not fully expanding its arguments before stringizing.

- Fixed UE_STRINGIZE to work even when there are commas.

- Fixed FormatStringSan to reject scoped enums when used as an int argument.

- Made all EnumClassFlags.h functions accept enums only. Added an EnumToUnderlyingType overload for TEnumAsByte.

- Constrained TEnumAsByte to unscoped enums. Added EnumAsByteFwd.h and used it where necessary. Updated IWYU to use it instead of forward declarations.

- Added NAME_ClassProperty and NAME_SoftClassProperty to UnrealNames.inl, and added some clarification to the notes about PropertyClass->GetName() vs. Property->GetID(). Fixed TPropertyTypeToFName mapping for FClassProperty and FSoftClassProperty.

Deprecated:

- Added a deprecation warning when using the FileSystem DDC.

- Deprecated TIsArray, TIsBoundedArray and TIsUnboundedArray, and the Templates/IsArray.h header.

- Removed file system cache redirection from DDC.

- Removed DDC.MountPak and DDC.UnmountPak console commands.

- Deprecated GetUtf8Format and SetUtf8Format on FLogRecord. Use GetFormat and SetFormat.

New:

- UnrealAssetStringify now separates json output (stdout) from diagnostic output (stderr), allowing users to read json from stdout without searching through diagnostic messages. The "Asset printed by UnrealAssetStringify" diagnostic has been removed.

New:

- Horde dashboard - Job Step Ref telemetry emissions on skip.

- Horde dashboard - FilterId shortcut is now possible as a URL query param.

Fixes:

- Perf Report Tool - Payload metadata command line option for telemetry flow.

- Horde Server - Issue Step incorrectly valued as span id. Adding span ID for issue span referential bounds and fixing step id.

- Horde dashboard - Project Filter search field reset on close.

- Horde dashboard - Fixing up admin access for installed variants and fixing clipboard related copy context issues.

- Horde dashboard - Project filter search context should work now.

- Horde dashboard - Job Telemetry ID Fix.

New:

- Added initial public release for UnrealInsightsMCP.

- Better support for long descriptions in annotations:

Fixes:

- Fixed $Trace.NewTrace being dispatched after the important events, for traces from runtimes that emit it as a normal event. This broke "Trim and Save As" functionality in UnrealInsights and TraceTrimmer.

- Fixed TraceTrimmer (and also the trace trim functionality in UnrealInsights) dropping the on-connect events and the thread info events emitted before the start time, so trimmed traces had no thread names. The trimmer now also reports the trace writer errors.

- Only highlight a range annotation when double-clicked in its own track row.

Deprecated:

- Disabled UE_INSIGHTS_BACKWARD_COMPATIBILITY_UE54 and UE_INSIGHTS_CORE_BACKWARD_COMPATIBILITY_UE54.

New:

- Added UBACloud (Experimental), which runs Unreal Build Accelerator helpers in your own Google Cloud or AWS account. Use it to move C++ compiles to the cloud when your local cores are not enough, without buying or maintaining build machines. UBACloud starts helper Spot VMs only when a build needs cores and removes them after 5 idle minutes, so you pay for helpers only while you build. One person sets up an install with Engine\Extras\UBACloud\UBACloud.bat setup gcp or setup aws. Each developer then only needs the BuildConfiguration.xml that UBACloud.bat token add prints. UBACloud works with UnrealBuildTool as shipped. Its broker is Horde-compatible, so no engine changes are needed.

- Added r.UbaController.UseTraceChannel which when true uses a per-process-named channel (using the multiprocess ID) when autolaunching visualizers. This allows running visualizer instances on these channels to auto-attach to new sessions when they begin, and prevents tons of visualizer windows from spawning during long-running cooks. Modified naming of traces to use the PID of the host process and a per-process counter instead of a GUID for easy identification/cross referencing with profiling tools.

- Modified UBA visualizer launch mechanism to attach to existing listener on a given channel if one exists.

### Framework

New:

- Disabled Clear Analysis while the analyzed session is recording.

- The Rewind Debugger Visual Logger filter toolbar now overflows into a dropdown when the panel is too narrow to show every control. The Rewind Debugger Visual Logger toolbar has a new Settings menu, replacing the "Open settings..." entry of the Scalability menu. It links to three settings panels: Rewind Debugger - Visual Logging (User), VisualLogger (User), and VisualLogger (Project).

- VisualLogger:

- Added the experimental DebugDraw plugin (UE::DebugDraw), a shader-based debug shape renderer drawn after post-processing, with wire and solid shapes, world-space line thickness, and per-shape depth testing (always on top, or occluded by world geometry).

New:

- Added UNavigationSystemV1::GetProjectSettingsNavigationSystemCDO(), which returns the default object of the navigation system class set in Project Settings.

- Added UNavigationSystemV1::GetSupportedAgentNames(), which returns the agent names set in the project's Navigation System settings. Use it with UPROPERTY(meta (GetOptions="NavigationSystem.NavigationSystemV1.GetSupportedAgentNames")) on an FName property to pick an agent name from a dropdown instead of typing it.

New:

- Added a Blueprint-callable Set Cast Far Shadow function to Primitive Components, so you can turn a component's Far Shadow Setting on or off at runtime.

- Added Browse to Blueprint command to details panel actor's header.

Fixes:

- Detected issue with overridden function from a BP still pointing to the original parent function after a reparenting. Now a note is displayed.

New:

- Added MinimalAPI to UCLASS() on USimpleWalkingMode and USimpleSpringWalkingMode to allow subclassing.

- Moved trajectory and spring movement code to engine New Mass Traits: - USpringMovementTrait: adds spring-damped movement - UTrajectoryTrait: adds trajectory generation - UTrajectoryMovementTrait: overrides movement to follow trajectory, sets FMassCustomMovementTag.

Fixes:

- Instanced Actor classes with static mesh components with non-identity relative transforms are now correctly previewed in editor.

- Fixed an issue where a stackable Gameplay Effect with Overflow Effects triggered them on its first application. With bDenyOverflowApplication enabled, the first application was also rejected.

- Fixed a bug where the DebugCameraController set on the cheat manager was ignored when the debug camera was enabled.

- Added bIgnoreBaseAttachedActors to UCommonLegacyMovementSettings in the experimental Mover plugin. When enabled, a Mover actor on a moving kinematic base ignores actors attached to that base during based movement.

- Added bIgnoreBaseAttachedActors to CharacterMovementComponent. When enabled, a character on a moving kinematic base ignores actors attached to that base during based movement, which prevents the character from getting stuck on them. Also fixed the physics-base ignore list never matching for regular primitive bases.

- Fixed a bug where looping GameplayCues could sometimes persist even when the GameplayEffect supplying their tag was removed.

- Deferred ActiveInputConfig cache write until ApplyUIInputConfig commits

New:

- Mass debugger breakpoint checks on deferred commands no longer copy the command's entity and fragment data. FMassCommandDestroyEntities and FMassCommandAddFragmentInstances CheckBreakpoints now take their parameters by const reference.

- Mass debugger breakpoints now cover every typed command pushed through FMassCommandBuffer (add/remove elements, fragment instances, shared fragments, tag swap, entity build and destroy). The break happens at push time, so the callstack shows the processor that issued the command.

New:

- Added cvar "net.SupportsListenServers" to handle platforms/configs that cannot host server sockets.

- NetBitArray - Added WordOp variant of GetSetBitIndicies.

- QueuedActorChannel. A new channel type that allows queueing reliable bunches instead of overflowing the reliable buffer.

- Added CollectNetReferences implementation to ObjectNetSerializer based serializers to simplify handling for user implemented serializers.

- Bound dual-stack IPv6-any when net.DisableIPv6=0. Binding dual-stack IPv6 is the simplest way to support both IPv6 and IPv4. Game servers bind a single socket; this way they don't need changes to poll multiple sockets. IPv4 connections are accepted and receive IPv4-mapped-IPv6 addresses like ::ffff:192.0.2.1. No change when net.DisableIPv6=1 (default). Game servers now bind a dual-stack (IPv6 and IPv4) socket when net.DisableIPv6=0.

- NetRootObjectFactory dynamic config support for INetRootObjectFactoryExtensions. This allows standalone interfaces to be implemented for object classes instead of having the object itself implement the interface.

Fixes:

- Fixed a cull distance clamping issue in NetObjectGridFilter.

### Level Design and Art Tools

New:

- GeometryScript:

Fixes:

- GeometryScript:

New:

- Landscape foliage snapping improvements:

- Added ULandscapeEditorSubsystem, a Python-callable API for managing edit layers. New editor subsystem in LandscapeEditor that lets Python create, rename, delete, move, show/hide, lock and select edit layers, and set their heightmap/weightmap alpha. Each property gets its own getter, and the API adds no new script-visible types. The class is tagged as experimental to avoid deprecation issues. Edit layers are addressed by name. Every mutating call is one undo transaction, except SetActiveEditLayer. If a call fails, it raises a script error and leaves the landscape unchanged. Called from C++, the error goes to LogLandscapeTools instead. The subsystem wraps the existing ALandscape and ULandscapeEditLayerBase functions and adds the same checks the Edit Layers panel makes. When Landscape mode is open, selection goes through the mode so its target list stays in sync.

- Added Keep Source UV method for Mesh Partition channel UV layout.

- Exposed Simplify as a mode in the remesh modifier and spline remesh modifiers. Refactored the static mesh transformer's simplify method out so the modifiers can use the same core logic.

- Landscape Editor - Added "No tool" selection mode to the landscape editor.

Fixes:

- Fixed landscape grass disappearing/flickering when toggling mobile preview on/off while in PIE: Also fixed for a regression where RegenerateGrass can now be called while a FGlobalComponentReregisterContext is in flight.

- Fixed landscape shortcut keys (comma, period, escape) being detected when editing a text box.

- Fixed race condition crash between texture streaming PollMips and FLandscapeGroup::UnregisterComponent.

- Fixed landscape layer blend material expression: The new blending behavior is now optional per material expression. This fixes existing content relying on the legacy behavior while new materials can use the new improved behavior. This also adds an optional Default pin that users can use to specify their own default when the layer weights sum is < 1 (resolving the ambiguity from the previous behavior, where it was blending from zero, no matter the material attribute's actual default).

- Fixed DDC-related crash (FShader_VirtualTextureCopy, FShader_VirtualTextureCompress).

- Protected landscape spline tools against the world being cleaned up (e.g. the landscape mode being kept active while changing the active world: this should likely deactivate the editor mode anyway, but this provides an additional protection).

- Fixed landscape subsystem assert when a level holding a guid-less landscape is removed from the world.

- Allowed Escape key to deselect actors in landscape mode when no tool mode is active.

- Fixed Smooth/Flatten/Noise tools losing their target layers in landscape paint mode.

- Don't take into account Nanite skirts in Nanite landscape component's streaming bounds, in order not to artificially inflate the landscape proxies bouds, which leads them to get promoted to a higher WP cell when the cell bounds are aligned with landscape streaming proxies (typical use case).

- Fixed "locking" where height smooth fails to smooth a non-smooth configuration, by changing it to always use cotan weights. Remove the 'preserve UV flow' toggle which previously controlled this.

New:

- PCG:

- When using levels with sub levels, PCG Editor Mode tools now spawn their working actor in the current level instead of the PersistentLevel.

- New node created that allows for executing python script, automatically passing the input and output data collections as internal values.

- The Execute Python Script node has had a complete overhaul and now allows for dynamically created inputs and outputs.

Fixes:

- Refreshed the embedded subgraphs panel on GraphCustomization changes.

Fixes:

- Fixed a server crash when a Data Layer track in a sequence started during level streaming, for example from an OnLevelAddedToWorld delegate. The fix can be turned off with MovieScene.DataLayer.SkipFlushDuringLevelStreamingUpdate.

### Localization

Fixes:

- CoreUObject: Fixed serializing issue when saving assets without FTexts that have localized text.

### Media

New:

- TMV transcodes in the editor no longer stall the editor: The transcoder's media player now runs on its own media clock and decodes on a background thread. Code can also create its own media clock and run a media player on it; players keep the global clock by default.

- Updated OpenAPV, the Advanced Professional Video (APV) library behind Tiled Mipmap Video (TMV), to 1.1.3 with added support for decoding selected tiles. TMV playback now decodes the mip levels it needs from a frame in a single pass and reads tiles in place from the file in memory. The settings "r.TmvMedia.ApvBatchMipDecode", "r.TmvMedia.ApvStageTileOutput" and "r.TmvReader.MapAccessUnits" turn these off.

- Advanced Professional Video (APV), the codec used by Tiled Mipmap Video (TMV), now decodes on Linux and Mac, in TMV files and in MP4 files. Also fixed a TMV decoding thread that could stop responding, which caused playback stalls.

- Added a Media Metadata Component that passes the metadata a media player receives to Blueprint.

- Media I/O:

- NDI:

- Added a warning when the input signal does not match the requested pixel format.

- Enabled the runtime modules on iOS, and exposed the resolved leaf media output to Blueprint.

- Added 10-bit RGB 4:4:4 SDI input and output using DeckLink r210. The RGB10_444 source and PF_10BIT_RGB_444 output options are now available. Fill and Key output is not supported with r210.

- Added support for 10-bit RGB (r210) media samples, with shader conversion that uses SMPTE video levels, to support RGB 4:4:4 capture with Blackmagic cards.

- Added the CVar r.Media.HDR.PrecisionMode, which sets the precision of ST2084 and HLG conversion intermediates. Mode 0 uses PF_FloatRGB and mode 1 uses PF_FloatRGBA. Texture Quality Low, Medium, and High select mode 0, and Epic and Cinematic select mode 1.

- Behavior change: Electra, AJA, and Blackmagic HDR-tagged 10-bit input at Epic or Cinematic Texture Quality now uses twice the intermediate memory on RHI paths where PF_FloatRGB is R11G11B10.

- Added support for playing back unsigned BC6H-compressed DDS image sequences as HDR. Frames stay on the GPU and the hardware decodes them at sample time, which allows instant seeking and reduces footage size by roughly 6x compared to EXR. Signed BC6H is not supported.

Fixes:

- Fixed the TMV Transcoder failing on a single very large frame, such as one 16K image, and encoding it on only a few CPU cores. The transcode commandlet also no longer times jobs from engine start, which made "-JobTimeoutSeconds" cancel the first job right away.

- Fixed Tiled Mipmap Video (TMV) transcodes of EXR images losing precision before encoding, which made 12-bit output less accurate and larger. HDR values above full scale are now clamped instead of causing artifacts in highlights.

- Tiled Mipmap Video (TMV) files and APV MP4 files now include the decoder configuration that the Advanced Professional Video (APV) file format requires, so other applications that follow the format can open them.

- Fixed Tiled Mipmap Video (TMV) playback of clips using the Advanced Professional Video (APV) codec: clips small enough to fit in one tile caused a fatal error, and monochrome clips showed false colors. When the shared tile pool reaches its 4 GB limit, the error is now logged once and playback no longer stalls retrying.

- Fixed a Level Sequence freezing for about 10 seconds when a media section playing through Protron was paused and played again within the same frame.

- Fixed Tiled Mipmap Video (TMV) on D3D11: Transcoding could lose the graphics device, and playback showed blank or outdated frames.

- Fixed the Protron player ending playback before its last frame was shown. Also fixed H.264 and H.265 playback on D3D11 after a seek, when frames could be copied to a texture created for the previous decoder.

- The TMV Transcoder now fails a job as soon as the media player finds no video track it can decode, for example a VP9 WebM file without the VPx decoder plugin enabled. The error names the source and suggests enabling a decoder plugin, instead of a timeout after about 15 seconds.

- The Thumbnail button in the media source editor no longer writes a black thumbnail for tiled or mipmapped sources, such as EXR image sequences and Tiled Mipmap Video (TMV) files, and media source thumbnails use less memory. On Linux, the TMV Transcoder can now write EXR image sequences.

- Fixed Tiled Mipmap Video (TMV) clips of about 8K and up rendering black on Vulkan. Smaller clips were not affected.

- Fixed color conversion of 10-bit YUV samples by applying matrices and offsets that match the sample packing while preserving the source colorimetry.

- Blackmagic:

- Fixed color conversion of 10-bit YUV sources, including v210 and NDI P216/PA16, by using correct 10-bit narrow-range matrices.

- Media I/O:

- NDI Media no longer reports an error when the NDI runtime library can't load, for example on a Linux machine without the Avahi runtime. NDI is reported as unavailable with a warning, so commandlets and automated builds on those machines no longer fail, and NDI sources no longer risk a crash in that state.

Fixed crashes when a TMV transcode was canceled, timed out or failed while frames were still being encoded. A canceled job now finishes its work in progress before the next job starts.

Fixed separate interlaced fields, alpha, PA16 color, and HDR conversion selection, and added support for interleaved input frames.

Fixed a crash when the output device is null.

Fixed stream teardown, worker synchronization, and CUDA resource lifetime issues.

Deprecated:

- Removed the Process EXR panel from the Img Media plugin. To make tiled EXR image sequences with mips, right-click a media source and choose Transcode to EXR, which sets up the job in the TMV Transcoder.

- Removed support for building mip pyramids from multi-folder image sequences. Image sequences now need a format with embedded mips, such as TMV, multi-mip EXR, or DDS.

Legacy multi-folder mip sequences still load at base resolution, and now log a one-time warning.

Fixes:

- The Editor Viewports group in the Media Viewer library no longer flickers or crashes when several viewports are open.

### MetaHuman

Fixes:

- MHC:

- Fixed an issue in the MetaHuman Identity editor where facial tracking markers could appear out of alignment when selecting a promoted frame in Free Camera mode.

### Mobile Rendering

New:

- Added support for disabling GPU compaction for virtual texture feedback (r.VT.FeedbackCompaction).

Fixes:

- Fixed quantization artifacts in the ETC texture compression shader by using full precision for the Linear to sRGB conversion.

- Fixed the editor viewport enabling screen percentage when the view family does not support it (e.g. mobile LDR or tonemap subpass in Game View).

- Fixed PSO precaching on mobile with the depth pre-pass enabled, and removed the UAV flag from the velocity target to enable lossless compression.

- Fixed spline mesh uniform buffers being created on the wrong thread, causing asserts in the OpenGL RHI.

- Fixed incorrect primitive WorldToLocal transforms and object bounds on mobile when GPUScene data is accessed through uniform buffers.

- Fixed the way discard instructions are emitted in GLES shaders, fixing a crash on Adreno GPUs.

Fixes:

- Fixed reflection capture over-brightening with a static skylight in the mobile deferred renderer.

- Fixed invisible TranslucentColoredTransmittance materials compiled as legacy with blendable GBuffer.

Fixes:

- Fixed specular highlights reaching extremely large values on the mobile renderer, by increasing the precision of the camera vector, NoL/VoL and the tangent-to-world transform.

Fixes:

- Fixed the Material Editor not generating shader source code for mobile platforms.

New:

- Optimized mobile eye-adaptation histogram accumulation, reducing shared memory from 32 KB to 256 bytes.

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

### Online

New:

- Allowed users to override which actor channel type is used for a BeaconClient.

New:

- Populated the offer LongDescription field with the system-provided Description string for the App Store (iOS).

- Populated the offer LongDescription field with the system-provided Description string for Google Play.

Fixes:

- Respected the default [OnlineSubsystemGoogle] bEnabled=false ini setting when the OnlineSubsystemGoogle plugin is enabled. This currently isn't the case and yields a JNI error loading accessing the com.epicgames.unreal.GoogleLogin Java class as this Java source gets excluded by the plugin's Android UPL script.

Fixes:

- Fixed a black screen in UE Remote caused by signalling server CORS filtering, and fixed RemoteSession Pixel Streaming connections falling back to MJPEG in the editor and standalone PIE.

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

### Platform Mobile

New:

- Added an addNamespace node to UPL so that plugins can declare custom XML namespaces in the Android manifest.

- Added Android native gesture API integration, including a rotation detector with an adjustable angle slope (default 10) to control sensitivity. Input.EnableNativeGestureRecognition is now read-only at runtime.

- Added additionalJavaSrcDirs node to UPL to opt into using module java files directly in gradle.

Fixes:

- Fixed a Vulkan crash on Android PowerVR GPUs by disabling the custom CPU allocator there. Platforms can now opt out of the custom allocator at runtime.

- Fixed a crash on Mali-G68 MP5 (Galaxy A54) with changes to the Android SPIR-V pipeline.

- Better logging of Gradle errors for Android.

- With UBT platform validation now happening earlier, we need to refresh platform validation after AndroidSDK settings are loaded. In this case, only refresh validation if the AndroidSDK settings contain values that would override the Editor's inherited environment.

- Redefined UE's definition of LandscapeRight and LandscapeLeft to match that of Apple (based on Home Button location). Ensured that Android implementation is consistent with this definition. Adjusted Android LandscapeLeft and LandscapeRight mapping to adhere to this same definition.

New:

- Pseudo hardware cursor for iOS. Implemented as a set of UIImageView/Hotspot/Size handles. This reduces latency of cursor on iPad/iPad (Designed for Mac) comparatively to using a software cursor.

Fixes:

- [WKWebsiteDataStore dataStoreForIdentifier:] is only available on iOS 17+. Refactor to provide a fallback to [WKWebsiteDataStore defaultDataStore] on older iOS versions.

- Fixed iOS mobileprovisioning loading. The .mobileprovision DeveloperCertificates section contains DER public certifications and not PKCS#12 private keys. As such LoadPkcs12 was failing due to invalid format. Replaced LoadPkcs12 with LoadCertificate to resolve the issue. This resolves failure of iOS builds from Windows.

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

### Simulation

New:

- Added the ability to create a clothing data from a cloth asset from a utility blueprint.

Fixes:

- Reloading a Cloth Asset or Skeletal Mesh in the editor, or rebuilding a Cloth Asset, now updates the Skeletal Meshes using it.

- Fixed an ensure on missing skin weights when using the InpaintWeights method of the Transfer Skin Weights node.

- Fixed old cloth and outfit asset rendering being culled by stale serialised bounds.

- Fixed collision bone orientations when using the SKM Clothing Data integration.

- Fixed DrawLocalSpace, DrawVelocityScale and DrawPointNormals debug visualizations.

- Allowed the Cloth Component bSimulateInEditor and Asset transient properties to be edited when using the component inside a Blueprint.

- Fixed out of bound crash when solver config is built from a piece with fewer LODs.

- Fixed sim-only bones not being marked as active.

New:

- Added test case for prevention of box / triangle mesh ghost collisions.

Fixes:

- Removed ghost collisions with triangle meshes by preventing undesired sideways contact normals on internal triangle edges. To disable this fix use "p.Chaos.MeshContactGenerator.GuaranteeEdgeContactClassification 0".

New:

- Moved SkeletalMeshToMesh node to the DataflowNodes module.

- Renamed the extra set array properties in the StripUserAttributes Dataflow node for clarity.

- Added a cvar to control deprecated node filtering in Dataflow: p.Dataflow.FilterDeprecatedNodes (true by default).

Fixes:

- Fixed assert when changing the Dataflow construction view mode while the selection tool is active.

- Fixed Dataflow Skeletal Mesh Terminal writing incorrect skin weights data to the output mesh asset.

- Fixed editor crash on undo after the Dataflow editor is closed.

- Fixed crash in Dataflow editor when adding an optional pin on a selection containing a comment node.

- Fixed a crash when saving a cloth asset that has an embedded Dataflow.

- Fixed a crash when a Dataflow node evaluation completes after the graph editor is gone.

- Fixed an editor freeze when a Dataflow asset with a subgraph call node loaded on a parallel loading worker.

- Fixed redo crash happening after undoing deleting a Dataflow node.

- Fixed Dataflow weight map paint tools mishandling interrupted brush strokes Fixed game thread / render thread race on the Dataflow debug draw scene proxy.

- Fixed Dataflow scene outliner showing duplicated construction/simulation rows when editing several Dataflows based assets Fixed Dataflow node error/warning badges not clearing once the node becomes valid Made sure we do not show the comment bubble when the graph comes from a cooked package.

- Fixed Dataflow Log messages not always showing up when emitted by the node details Fixed copy paste issue for snapshot based Dataflow nodes Fixed construction components remaining in the outliner after certain operations (Close Editor, Delete Node) Fixed a crash and an ensure in the Cloth Mesh Selection tool after a construction view mode change.

- Added missing Dataflow input to Remap sampler Dataflow node Hid unused filter widget in the animation timeline Fixed the Dataflow Members panel going dead after the graph is embedded or replaced.

- Dataflow Cloth Caching is now properly updating the simulation viewport.

- Fixed saving issues when embedding a dataflow in an asset for the Dataflow Editor.

- Fixed Dataflow transform gizmos not always showing in construction viewport.

- Added more thorough checks to map painting node to decide when to do weight map transfer.

- Fixed geometry collection not properly rendering color attributes in Dataflow construction viewport.

Fixes:

- Destruction fields Linear force and Angular torque fields are now properly waking up sleeping particles properly and do not disturb the ones they are not affecting.

- Made sure the Geometry collection root proxy transforms are built once the final root node exists to prevent issues with rotated source geometry.

- Fixed the Destruction memory optimizing project setting not being passed down to the proxy.

- Fixed crash in Fracture Editor happening when closing the editor while processing tasks were still running.

- Fixed crash in Fracture Editor happening when cluster-merging a single bone hierarchy.

Fixes:

- Fixed Groom editor crash when previewing a binding that has no target skeletal mesh.

### UI

New:

- WidgetFinder:

- Added new WidgetHelper plugin that contains the ref cache that will be used by WidgetFinder, SlateInspector to avoid circular dependency between them. - Refs are FName(Prefix, N), so they now print as b_3 / q_3 instead of b3 / q3 and are not reassigned during the session. - The cache is game thread only, checked on every entry point: MCP tool calls, SlateInspector observers and WidgetFinder all run there, and WidgetFinder already ignores the loading screen thread's paint and invalidation events.

Fixes:

- SlateInspectorToolset:

- WidgetFinder:

- Fixed a crash in SViewport::OnPaint when the render target is freed in the same call.

- Changes required for slate automation tool to improve widget metadata extraction and identification (see WidgetFinder) - Added missing getters to retrieve widget attribute data, setter is present but getter is not - Added missing GetResources in widget style type to allow brushes to be searchable - Added ParentClassData in slate widget class descriptor to walk class hierarchy at runtime.

New:

- UMG/Slate - ListView - Proximate entry navigation, Nested nav, scrollintoview - item selection math fix / no deferral.

- Correction to undo/redo of animations that could lead to loss of work and an empty animation after a save.

- New debugging tools for activation and focus routing (Experimental).

- Decoupled world size, render target resolution, and slate widget layout size.

Fixes:

- Fixed deprecation not working properly when async loading thread was activated.

- Fixed a crash in Slate when the UProgressBar was garbage-collected while its SProgressBar was still painted by an invalidation root.

- Fixed crash in UMG Designer when setting a style on EditableTextBox and ScrollBar.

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

## Upgrade Notes



### AI/ML

API Change:

- MCP clients that send a progress token with a "tools/call" request and accept "text/event-stream" now get an SSE stream instead of a single JSON body. Clients that don't accept "text/event-stream" are unaffected.

### Editor

Upgrade Notes:

- To snap to reference-pose vertex positions as before, set "Editor.VertexSnapping.UseSkinnedPositions" to 0.

### Foundation

Upgrade Notes:

- Some boot time optimizations.

- Fixed potential assert during shutdown on certain platforms.

- Shut down the loader before the UObject system to avoid race conditions that could happen otherwise.

- Fixed potential use-after-free when multiple piped tasks have the same prerequisites.

- Fixed some serialization functions thread-safety.

- Migrated file system caches to Unreal Zen Storage Server or Unreal Cloud DDC. The deprecation warning can be disabled in config for now.

- Removed file system cache redirection in favor of direct references to Unreal Zen Storage Server caches.

API Change:

- The best way to mount pak file caches is by including a ReadPak node in the cache graph, generally before any read/write caches. This approach ensures these fast local read-only caches are queried first, and avoids writing data from the pak file cache(s) into the read/write caches. An arbitrary number of ReadPak nodes can be included, referencing files that may not exist.

- Added FManualPipe where launched tasks are queued in the pipe when ready but requires manual pumping to execute.

- Added FTickingPipe which additionally will pump itself at every tick from the game thread.

### Framework

API Change:

- FActiveGameplayEffectsContainer::HasReceivedEffectWithPredictedKey is deprecated. Use HasReceivedEffectOfClassWithPredictedKey instead, which also takes the GameplayEffect class to match, so a received effect of a different class that shares the same prediction key no longer counts.

### Media

Upgrade Notes:

- The Process EXR panel and its "ImgMedia.ProcessEXR.ProgressTimeoutSeconds" setting are removed. Use Transcode to EXR in the media source context menu, or the TMV Transcoder, to write tiled EXR image sequences with mips.

### Rendering

Upgrade Notes:

- We encourage projects to adopt Megalights for ray traced shadows from lights.

- Any projects which relied on the following passes and are not able to upgrade to Lumen based passes should set the following cvars as needed: r.RayTracing.AmbientOcclusion.Supported r.RayTracing.Translucency.Supported r.RayTracing.Skylight.Supported Note that these legacy passes will be removed in future releases of the engine.
