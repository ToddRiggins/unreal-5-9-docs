---
title: "Sequencer & Cinematics"
description: "Create cutscenes in UE 5.9 with Sequencer: Level Sequences, tracks, keyframes, camera cuts, spawnables, shots, event tracks, scripting, Movie Render Graph, and GaiA."
section: animation
order: 3
level: Intermediate
tags: [sequencer, cinematics, level-sequence, camera-cuts, movie-render-queue, movie-render-graph, gaia, python]
updated: "2026-12-25"
official:
  - title: "Sequencer Overview"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-sequencer-movie-tool-overview?application_version=5.9"
  - title: "Camera Cut Track"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/cinematic-camera-cut-track-in-unreal-engine?application_version=5.9"
  - title: "Creating Camera Cuts Using Sequencer"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/creating-camera-cuts-using-sequencer-in-unreal-engine?application_version=5.9"
  - title: "Sequencer Tracks"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/sequencer-track-list-in-unreal-engine?application_version=5.9"
  - title: "Event Track"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/cinematic-event-track-in-unreal-engine?application_version=5.9"
  - title: "Python Scripting in Sequencer"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/python-scripting-in-sequencer-in-unreal-engine?application_version=5.9"
  - title: "Movie Render Pipeline"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/movie-render-pipeline-in-unreal-engine?application_version=5.9"
  - title: "Kimodo API Reference (5.9)"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/Kimodo?application_version=5.9"
  - title: "AnimGenOffline API Reference (5.9)"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/AnimGenOffline?application_version=5.9"
---

**Sequencer** is Unreal Engine's non-linear editor for in-engine cinematics, cutscenes, and animated sequences. It combines multi-track keyframing, camera management, character animation, audio, and scripted events so you can block, time, and render scenes without leaving the editor. Its data lives in **Level Sequence** assets, bound to a level through a **Level Sequence Actor**.

## Level Sequence assets and actors

Create a sequence from the Level Editor's **Cinematics** menu with **Add Level Sequence** (or **Add Level Sequence with Shots**), or from the Content Browser with **Add/Import → Animation → Level Sequence**. Place a **Level Sequence Actor** to bind an asset to a level. Opening a sequence from the Content Browser requires a level that already references it; otherwise its contents are unbound.

Key **Level Sequence Actor** properties:

| Property group | Effect |
| --- | --- |
| **Level Sequence** | The bound asset |
| **Auto Play / Loop / Play Rate** | Start on creation, loop indefinitely or for a count, and set speed |
| **Start Offset / Random Start Time** | Delay or randomize start within the range |
| **Restore State / Pause at End** | Restore actors before playback, or hold final positions |
| **Cinematic toggles** | **Disable Movement Input**, **Disable Look At Input**, **Hide Player**, **Hide Hud**, **Disable Camera Cuts** |

Open the Sequencer editor by double-clicking the asset, clicking the actor's **Open Level Sequence** button, or choosing **Window → Cinematics → Sequencer**.

## Tracks, keyframing, and curves

Add an actor with **+ Add → Actor to Sequencer**, then add tracks: **Transform**, **Camera Cut**, **Skeletal Animation**, **Control Rig**, **Audio**, **Event**, **Material Parameter** (including Material Parameter Collection), **Fade**, **Level Visibility**, **Geometry Cache**, and **Shots / Subsequence**.

1. At the starting frame, click **Add keyframe** next to a property (for example Transform → Location).
2. Move the playhead and enable **Auto-Key** (the magnet turns blue). Changing the actor now writes keys automatically.
3. Trim or slide sections in the timeline; double-click the Sequencer slider to zoom out.
4. Open the **Curve Editor** to edit key values, timing, and tangents. Section properties include **Start Frame Offset**, **Time Scale**, and **Can Loop**.

Sequences default to **30 fps**. Set display rate and playback range before animating so keys land on intended frames.

## Camera cuts

The **Camera Cut Track** controls which Cine Camera Actor is active during playback.

- **Create Camera** in the toolbar creates a spawnable Cine Camera Actor, adds its track and a Camera Cut track, and locks the viewport to the camera.
- You can also add **+ Add Track → Camera Cut Track**, or add an existing Camera Actor, which creates a Camera Cut track bound to it.
- To cut, move the playhead, click **Add Camera (+)** on the Camera Cut track, and pick an existing binding or level camera. Each cut becomes a section.
- Camera Cut sections meet edge to edge by default — no gaps or overlaps. Drag section edges to retime.
- Right-click the track and enable **Can Blend** to overlap sections and blend camera transforms and properties such as depth of field and focal length. **Lock Previous Camera** prevents outgoing camera changes during a gameplay blend. Thumbnails can be refreshed or resized from the right-click menu.

For longer multi-camera sequences, Epic recommends **Shots** so each shot owns one camera and one Camera Cut.

## Bindings, spawnables, and hierarchy

| Binding | Meaning |
| --- | --- |
| **Possessable** | Actor or component existing in the level; the sequence owns its animatable properties |
| **Spawnable** | Actor that exists only while the sequence plays, such as a shot camera or prop |

Convert actors with `convert_to_spawnable(binding)` in Python or the binding context menu. When a root sequence, shot, and sub-sequence reference the same actor, **Hierarchical Bias** arbitrates: the root defaults to `0`, sub-sequences to `100`, and bias compounds per layer (`100 + 100 = 200`). The highest cumulative bias wins; equal bias evaluates and blends sources. Shots and sub-sequences also support **Origin Overrides** and **Time Warp** (a fixed Play Rate Curve or an animated Time Warp Curve).

## Event Tracks and the Director Blueprint

**Event Tracks** run Blueprint logic on specific frames. Add one with **Add Track (+) → Event Track**:

- **Trigger** — evaluates once, on its keyframe.
- **Repeater** — evaluates every frame for its section's duration.

Each keyframe or section binds to an **Event Endpoint** in the Level Sequence's **Director Blueprint** (double-click the keyframe to open it). Endpoints accept parameters whose values are supplied per keyframe under **Payload**. Event Tracks added beneath an actor binding pass that bound object to the endpoint; **Pass Bound Object To** selects the parameter. Event properties include **Call In Editor**, **Fire Event when Forwards / Backwards**, and **Event Position** (*At Start Of Evaluation*, *End Of Evaluation*, *After Spawn*).

To call into the Level Blueprint, implement a Blueprint Interface on the Director Blueprint and Level Blueprint, call the interface function from the event, and bind the keyframe target so the interface falls back to the Level Blueprint.

## Shots, sub-sequences, and takes

A **Shot** is a Level Sequence asset nested in a parent sequence through the **Shots Track**. **Cinematics → Add Level Sequence with Shots** can generate a root sequence, a number of shot assets, and optional sub-sequences with settings for naming, prefix/suffix, base path, duration, and FBX import mappings.

- Add shots to an existing sequence with **Tracks (+) → Shots Track → (+) Shot → Insert Shot**, or drag sequences onto the track.
- Shots appear as sections with thumbnails. Double-click one to open it within the root sequence's context, where trimmed and playable ranges are shown.
- **Takes** are alternate shot versions: right-click a shot → **New Take**; the active take is starred.
- **Evaluate Sub Sequences In Isolation** in the Playback menu disables surrounding context for the current shot.

## Blueprint and Python scripting

Play a sequence at runtime with `ULevelSequencePlayer`:

```cpp
#include "LevelSequence.h"
#include "LevelSequenceActor.h"
#include "LevelSequencePlayer.h"

ALevelSequenceActor* OutActor = nullptr;
ULevelSequencePlayer* Player = ULevelSequencePlayer::CreateLevelSequencePlayer(
    GetWorld(), IntroSequence, FMovieSceneSequencePlaybackSettings(), OutActor);

if (Player)
{
    Player->Play(); // also Pause(), Stop(), PlayReverse(), SetPlayRate(float)
}
```

Python automation uses the Sequencer Scripting plugin and `LevelSequenceEditorBlueprintLibrary`:

```python
import unreal

level_sequence = unreal.load_asset("/Game/Sequences/LS_Intro")
unreal.LevelSequenceEditorBlueprintLibrary.open_level_sequence(level_sequence)

asset_tools = unreal.AssetToolsHelpers.get_asset_tools()
seq = asset_tools.create_asset("LS_New", "/Game/Sequences",
                               unreal.LevelSequence, unreal.LevelSequenceFactoryNew())

seq.set_display_rate(unreal.FrameRate(numerator=60, denominator=1))
seq.set_playback_start(20)
seq.set_playback_end(200)

ls_system = unreal.get_editor_subsystem(unreal.LevelSequenceEditorSubsystem)
actor_system = unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
for binding in ls_system.add_actors(actor_system.get_selected_level_actors()):
    anim_track = binding.add_track(unreal.MovieSceneSkeletalAnimationTrack)
    section = anim_track.add_section()
    section.set_range(seq.get_playback_start(), seq.get_playback_end())
    section.params.animation = unreal.load_asset("/Game/Characters/Anims/Walk")

unreal.LevelSequenceEditorBlueprintLibrary.refresh_current_level_sequence()
```

Other verified calls include `create_camera(spawnable=True)`, `convert_to_spawnable`, `convert_to_possessable`, `copy_bindings` / `paste_bindings`, `copy_tracks` / `paste_tracks`, and `set_track_filter_enabled("Skeletal Mesh", True)`. Example scripts live in `Engine/Plugins/MovieScene/SequencerScripting/Content/Python`.

## Rendering: Quick Render, MRQ, and Movie Render Graph

Three interfaces share the Movie Render Pipeline:

1. **Quick Render** — Sequencer's clapperboard button exposes Movie Scene Capture (legacy) and, with the plugin enabled, Movie Render Queue. 5.9 adds a built-in **Basic** configuration for quick iteration.
2. **Movie Render Queue (MRQ)** — enable the Movie Render Queue plugin, then open **Window → Cinematics → Movie Render Queue**. Add sequences with **+ Render**, configure **Settings**, and choose **Render (Local)** or **Render (Remote)**. Job lists save as Queue Preset assets.
3. **Movie Render Graph (MRG)** — from Movie Render Queue choose **Movie Render Graph (Beta)** in the Settings column and create a graph asset. MRQ presets and MRG graphs interoperate.

MRG uses nodes: Global Output Settings, Sampling Method (temporal samples), Renderer (spatial samples, anti-aliasing, tone curve, post-process materials), output file types (PNG, JPG, EXR, multilayer EXR, movies), Deferred / Path Traced / Panoramic renderers, Collections and Modifiers for per-layer visibility, Burn-In, UI Renderer, and Subgraphs. Properties can be promoted to variables so one graph serves many shots, and the graph evaluates from Output backwards.

**5.9 additions to Movie Render Graph:**

- **Photoshop PSD** single and multilayer output via the new **Movie Render Graph PSD Support** plugin (`MovieRenderGraphPSD`); Windows only initially.
- **180-degree panoramic renders** in addition to 360-degree.
- **APV MP4** and **APV TMV** output nodes with Quality and QP settings; APV MP4 files end in `.apv.mp4`.
- **Per-render memory statistics**, Unreal Assistant and MCP support for graph setup and starting render jobs, and a large graph-evaluation speedup for graphs with many variables.
- **nDisplay ICVFX prerendering** and Render Layer support in MRG for LED-volume workflows.

## GaiA: experimental animation generation in Sequencer

Unreal Engine 5.9 introduces **GaiA**, an experimental system that brings AI-assisted animation generation into Sequencer, with **NVIDIA Kimodo** as the first pose generator. You give high-level guidance — a spline or procedural path for a character to follow, a text description of the style, or key poses at specific frames — and Kimodo generates the animation in Sequencer for hand refinement. You can also plug in custom generators.

### Plugins, settings, and model authentication

The installed plugins are **AnimGenOffline** (`Engine/Plugins/Experimental/Animation/AnimGenOffline`) and **Kimodo** (`Engine/Plugins/Experimental/Animation/Kimodo`, depending on `AnimGenOffline` and **Python ML Package**).

- **Per-user settings & Hugging Face token (`UKimodoSettings`):** Open **Editor Preferences → Plugins → Kimodo** (stored in `EditorPerProjectUserSettings.ini` so each developer keeps their own credentials out of shared project config). Enter a Hugging Face read token (`https://huggingface.co/settings/tokens`) with access to the gated **`meta-llama/Meta-Llama-3-8B-Instruct`** text encoder, which downloads automatically on the first Generate. Leave the field blank to fall back to the `HF_TOKEN` environment variable or `~/.cache/huggingface/token`.
- **Compute & memory placement (`EKimodoModelPlacement`, `EKimodoTextEncoderPlacement`, `EKimodoTextEncoderPrecision`):**
  - **Model placement:** **GPU (CUDA)** (far faster) or **CPU** (works without a CUDA GPU, much slower, computes in `fp32` because CPU `bf16` is unreliable, while a quantized text encoder retains packed storage).
  - **Text encoder placement (when running on GPU):** **GPU (VRAM)**, **System RAM (encode on GPU)**, or **CPU (encode on CPU)**.
  - **Text encoder precision:** **Full (bf16 or fp32)** or **4 bit (NF4)** (quantizes the 8B Llama decoder linear layers while leaving token embeddings and norms untouched).
- **Cache & worker lifecycle:** The worker caches the merged, quantized Llama 3 text encoder weights and prompt encodings on disk; clear them with `ClearTextEncoderCache`. Idle worker unloading is controlled by `GetIdleUnloadSeconds()` (`0` disables idle unloading).

### Sequencer workflow, trajectories, and generator channels

- **Sequencer entry point:** `FAnimGenOfflineMenuActions` backs the Sequencer toolbar's **AnimGenOffline** dropdown (including `AddCharacter` and `Delete Selected`). Framework behavior is configured in `UAnimGenOfflineEditorSettings` (`Allow Posing in View Mode`, `bAddTransformTrackForNewCharacter`, `bAutoAdjustPlayRange`, `bAutoFocusSequencer`, `bAutoRewindAfterGenerate`).
- **Trajectory generators:** Built-in movement sources include straight (`UAnimGenOfflineStraightTrajectoryGenerator`), circular (`UAnimGenOfflineCircularTrajectoryGenerator`), in-place turn (`UAnimGenOfflineTurnTrajectoryGenerator`), waypoint (`UAnimGenOfflineWaypointTrajectoryGenerator`), and imported (`UAnimGenOfflineImportedTrajectoryGenerator`) trajectories.
- **Kimodo channels & parameters (`UKimodoPoseGenerator`):** Supports `AnimDescriptionChannel` / `AnimDescriptionOverride`, full-body `TargetPoseChannel`, 2D position + yaw `TargetTransformChannel`, pelvis `HipsTargetChannel`, and per-limb effector channels (`LeftHandTargetChannel`, `RightHandTargetChannel`, `LeftFootTargetChannel`, `RightFootTargetChannel`), plus `QualityMode` / `QualityLevel`, `NumVariations` (1–8, `MaxNumVariations`), `RandomSeed`, `bPostProcessing` (pins target-pose keyframes and resolves foot contacts), and `FootContactThreshold` (`0.0–0.99`). Segments longer than `MaxPromptSegmentFrames` are automatically split to avoid quality degradation, and `MaxTargetKeysPerChannel` caps constraint density per segment.
- **Python & Unreal MCP automation:** `UAnimGenOfflineScriptingSubsystem` drives the canonical pipeline (`AddCharacter` → `SetPoseGeneratorProperties` → `SetMovementSource` → `SetAnimDescription` or `SetAnimDescriptionKeys` → `GetAnimDescription` → `GenerateAnimationsAsync`). `UKimodoScriptingSubsystem` implements `IToolsetProvider` so every method (`GetSettings`, `SetSettings`, `GetModelStatus`, `LoadModel`, `UnloadModel`, `ClearTextEncoderCache`) is both `PythonCallable` and an Unreal MCP tool (`AICallable`), returning compact `snake_case` JSON. Note that `UnloadModel()` stops every inference worker (including other pose generators) and cancels queued or running generations.

:::missing Can't find information
While the 5.9 `Kimodo` and `AnimGenOffline` C++ API references document the settings, Hugging Face `meta-llama/Meta-Llama-3-8B-Instruct` token setup, GPU (CUDA) / CPU / 4-bit NF4 placement options, Sequencer dropdown actions, and Python/MCP scripting APIs above, Epic has not yet published a dedicated narrative UI walkthrough with screenshots or minimum VRAM figures for GaiA. Note also that the release notes call it the "GaiA plugin" while the installed plugins are named `AnimGenOffline` and `Kimodo`.
:::

## Workflow tips and pitfalls

- **Use Shots for multi-camera work** so each shot owns one camera and Camera Cut; hierarchical bias resolves duplicate actor references.
- **Turn Auto-Key off** after blocking to avoid accidental keys; set rate and range before keying.
- **Prefer bindings over duplication:** possessables for gameplay actors, spawnables for sequence-only props and cameras. MRG Collections identify spawnables by actor tag or `Is Spawnable` condition.
- **Bind every Event Track keyframe** to an endpoint; unbound keys do nothing.
- **Use hard cuts unless blending is needed**; enable **Can Blend** only where transitions are required.
- **Treat GaiA as experimental:** review generated motion for foot sliding and contact, and do not depend on it in shipping builds yet.

## Where to go next

- [Animation Pipeline Overview](doc:animation/overview) — Sequencer's place in the full animation pipeline.
- [Animation Blueprints & State Machines](doc:animation/animation-blueprints) — runtime logic under the cinematic.
- [Control Rig, MetaHuman & GaiA](doc:animation/control-rig-metahuman) — rigging, retargeting, MetaHuman animation, and GaiA details.
- [Virtual Production & Movie Render Graph](doc:world/virtual-production) — production rendering and MRG in depth.
- [Editor Automation with Python](doc:editor/python-scripting) — general scripting setup for the examples above.
