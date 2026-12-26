---
title: "Control Rig, MetaHuman & GaiA"
description: "Rig, retarget, and animate characters in UE 5.9: IK Rigs and Retargeters, Control Rig solves and Modular Rigs, MetaHuman Animator 5.9, and the experimental GaiA plugin."
section: animation
order: 4
level: Advanced
tags: [control-rig, ik-rig, retargeting, modular-rig, metahuman, metahuman-animator, gaia]
updated: "2026-12-25"
badge: "5.9"
official:
  - title: "IK Rig Editor"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/ik-rig-in-unreal-engine?application_version=5.9"
  - title: "IK Rig Retargeting"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/ik-rig-animation-retargeting-in-unreal-engine?application_version=5.9"
  - title: "Retargeting Bipeds with IK Rig"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/retargeting-bipeds-with-ik-rig-in-unreal-engine?application_version=5.9"
  - title: "Rigging with Control Rig"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/rigging-with-control-rig-in-unreal-engine?application_version=5.9"
  - title: "Control Rig Solve Directions"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/control-rig-forwards-solve-and-backwards-solve-in-unreal-engine?application_version=5.9"
  - title: "Controls, Bones, and Nulls in Control Rig"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/controls-bones-and-nulls-in-control-rig-in-unreal-engine?application_version=5.9"
  - title: "Modular Control Rigs"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/modular-control-rigs-in-unreal-engine?application_version=5.9"
  - title: "MetaHuman 5.9 Release Notes"
    url: "https://dev.epicgames.com/documentation/metahuman/metahuman-5-9-release-notes-in-unreal-engine?lang=en-US"
  - title: "Scripting and Automating MetaHuman Animator"
    url: "https://dev.epicgames.com/documentation/metahuman/scripting-and-automating-metahuman-animator-in-unreal-engine?lang=en-US"
  - title: "ControlRigPhysics API Reference (5.9)"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/ControlRigPhysics?application_version=5.9"
  - title: "Kimodo API Reference (5.9)"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/Kimodo?application_version=5.9"
  - title: "AnimGenOffline API Reference (5.9)"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/AnimGenOffline?application_version=5.9"
---

Above the core animation pipeline sit three workflows: **IK Rig and Control Rig** for rigging, retargeting, and procedural posing; **MetaHuman Animator** for capturing facial and body performance; and **GaiA**, the experimental 5.9 plugin that generates animation inside Sequencer. All build on assets from [Animation Pipeline Overview](doc:animation/overview).

## IK Rig and IK Retargeting

An **IK Rig** wraps a Skeletal Mesh with goals, solvers, and retarget chains. Create it with **Add (+) → Animation → IK Rig** and pick a mesh. The editor holds the Hierarchy (bones, goals, settings), Solver Stack, Viewport, Output Log, Details, Asset Browser for previewing sequences, and an **IK Retargeting** panel.

| Concept | Purpose |
| --- | --- |
| **IK Goal** | Chain effector; exposes **Position Alpha**, **Rotation Alpha**, **Preview Mode** (*Additive* or *Absolute*), and **Expose Position / Rotation** pins |
| **Solvers** | Executed in stack order: **Limb IK**, **Pole Solver**, **Set Transform**, **Full Body IK (FBIK)** |
| **FBIK settings** | **Iterations**, **Mass Multiplier**, **Allow Stretch**, **Root Behavior** (*Pre Pull*, *Pin to Input*, *Free*), plus per-bone **Stiffness**, **Limits**, and **Preferred Angles** |
| **Retarget Root** | Bone carrying proportional root motion between characters, usually pelvis or hips |
| **Retarget Chain** | Start bone, end bone, and optional goal; single-bone chains are valid |

### Retargeting workflow

1. Create a **source IK Rig** and a **target IK Rig**, each for its own Skeletal Mesh.
2. In both, right-click the pelvis or hip bone and choose **Set Retarget Root**.
3. Select each limb chain from start to end bone, right-click, choose **New Retarget Chain from Selected Bones**, confirm the name, and choose **No Goal** unless IK adjustment is needed. Typical chains: Spine, Left/Right Arm, Neck, Head, Left/Right Leg.
4. Create an **IK Retargeter** with **Add (+) → Animation → IK Retargeter**, pick the source IK Rig, then set the target IK Rig.
5. In **Chain Mapping**, verify source and target chains match, and ensure both characters share a matching reference pose (T-pose versus A-pose otherwise needs adjustment).
6. Preview sequences in the Asset Browser, then click **Export Selected Animations**. Output assets receive the `_Retargeted` suffix.

IK Retargeting handles different bone counts, names, orientations, and proportions. Add IK Goals and Limb IK solvers to keep feet planted, then tune the retarget root's **Scale Horizontal** and **Translation Offset Z** for bounce.

Python automation uses `unreal.IKRigController.get_controller(ikr)`: `apply_auto_generated_retarget_definition()` and `apply_auto_fbik()` for bipeds, `add_solver(unreal.IKRigFBIKSolver)`, `set_retarget_root("pelvis")`, and `add_retarget_chain("LeftArm", "upperarm_l", "hand_l", "hand_l_goal")`.

## Control Rig

Create a Control Rig by right-clicking a Skeletal Mesh and choosing **Create → Control Rig** (asset suffix `_CtrlRig`), or with **Add (+) → Animation → Control Rig** and **Import Hierarchy**.

### Rig elements

- **Controls** drive bones and carry animatable attributes. **Animation Type** can be *Animation Control*, *Animation Channel*, *Proxy Control*, or *Visual Cue*. **Value Type** includes Bool, Float, Integer, Vector 2D, Position, Scale, Rotator, and Euler Transform; spatial controls support **Transform Limits**, shapes, and colors.
- **Bones** act as auxiliary or end-effector bones; **Nulls** group elements for organization and mirroring.
- Elements use **Initial**, **Current**, and — for Euler Transform controls — **Offset**. Initial is the starting value, Current is the live animatable value, and Offset shifts the control's zero position.

### Solve directions

| Solve direction | Direction | Use |
| --- | --- | --- |
| **Forwards Solve** | Controls → bones | Default; drives the skeleton in Sequencer and Animation Blueprints |
| **Backwards Solve** | Bones → controls | Required to bake animation and to use layered Control Rig tracks |
| **Construction Event** | Setup | Initializes variables/offsets and spawns rig elements (controls, bones, nulls, animation channels) |
| **Backwards and Forwards** | Both | Previews and debugs baking behavior |

Add **Backwards Solve** from the rig graph's right-click **Events** menu. Spawned elements are editable only through their spawn nodes, and **Procedural Element Limit** defaults to 128. Viewport outlines indicate the preview mode: yellow (Backwards Solve), red (Construction Event), blue (Backwards and Forwards).

### Animating and baking

- Drag a Control Rig asset into a level to create a sequence, or add **Control Rig → Control Rig Classes** to an existing Skeletal Mesh track.
- Select a control and press **S** to key its transform at the playhead.
- A **Layered Control Rig** track requires a working Backwards Solve graph. Default **Order** is `100`, and tracks evaluate in descending order — higher numbers layer later on top of lower ones. Keep layered tracks above the base animation or non-layered rig track. Weight can be keyed.
- Right-click a character track → **Bake To Control Rig** to convert an animation into rig keys. Options: **Export Transforms**, **Export Curves**, **Record in World Space**, **Evaluate All Skeletal Mesh Components**, **Warm Up Frames**, **Delay Before Start**, **Reduce Keys**, and **Tolerance**.

In C++, Control Rig runs through `UControlRig` (derived from `URigVMHost`) or `UControlRigComponent`; enable the Control Rig plugin and add its module dependency before using those APIs. 5.9 adds the `a.AnimNode.ControlRig.LODThreshold` console variable and supports AND, OR, and NOT expressions in Rig Hierarchy, Animation Outliner, and Modular Rig hierarchy searches.

### Modular Control Rigs

**Modular Control Rigs** (Experimental) combine pre-built Control Rig assets called **Modules** — Spine, Neck, Leg, Foot, Shoulder, Arm, Finger — using **Connectors** and **Sockets** in a Schematic Overlay.

1. Enable the optional **Control Rig Modules** plugin for the prebuilt modules.
2. Create a Control Rig asset, choose **ModularRig** in the creation dialog, and assign the Skeletal Mesh.
3. Drag modules onto unresolved sockets; connectors auto-resolve or can be assigned manually. Right-click modules in the Module Hierarchy to **Mirror**.
4. Fix unresolved connectors (red or `none`) with **Use Selected**, the hierarchy dropdown, or **Auto Resolve**.

Modules execute sequentially from root to leaf on one thread; the modular rig has no VM of its own and is somewhat more expensive than a single inlined Control Rig. Python exposes `rig_blueprint.modular_rig_model` and `rig_blueprint.get_modular_rig_controller()`; C++ uses `UModularRig`, `FModularRigModel`, and `UModularRigController`.

### ControlRigPhysics API (Experimental)

The **ControlRigPhysics** plugin (`Engine/Plugins/Experimental/ControlRigPhysics`, depending on Control Rig and Physics Control) exposes four rig-hierarchy physics component structs and a suite of RigVM `FRigUnit_*` nodes in the official 5.9 C++ API reference:

| Component struct | Role in the rig hierarchy | Key fields |
| --- | --- | --- |
| `FRigPhysicsSolverComponent` | Coordinates physical simulation for bodies attached beneath it | `FRigPhysicsSolverSettings`, `FRigPhysicsSimulationSpaceMotion`, `FRigPhysicsTeleportDetectionSettings` |
| `FRigPhysicsBodyComponent` | Attaches a physical body to a joint/element | Construction-time `Collision` (`FRigPhysicsCollision`: Box, Capsule, Sphere, Convex) and `Dynamics` (`FRigPhysicsDynamics`); runtime `BodyData` (`FPhysicsControlModifierData`), `KinematicTarget`, `ForceAndTorques`, `NoCollisionBodies` |
| `FRigPhysicsJointComponent` | Articulation constraint between two body components | `ParentBodyComponentKey`, `ChildBodyComponentKey`, `JointData` (`FRigPhysicsJointData`), `DriveData` (`FRigPhysicsDriveData` motor), plus `FRigPhysicsConeLimit`, `FRigPhysicsLinearLimit`, and `FRigPhysicsTwistLimit` |
| `FRigPhysicsControlComponent` | Drives a child body toward a target relative to a parent body | `ParentBodyComponentKey`, `ChildBodyComponentKey`, `bUseParentBodyAsDefault` (walks up the hierarchy for a parent body), `ControlData`, `ControlTarget`, `ControlMultiplier` |

- **Solver configuration (`FRigPhysicsSolverSettings`):** chooses `SimulationSpace` and `CollisionSpace` via `ERigPhysicsSimulationSpace` (`World`, `Component`, or `SpaceBone` referencing `SpaceBone`), world overlap filtering via `ERigPhysicsWorldCollisionType` (`None`, `Static`, `Dynamic`, `All`), fixed timestep and iteration counts (`FixedTimeStep`, `MaxTimeSteps`, `PositionIterations`, `VelocityIterations`, `ProjectionIterations`), `bUseLinearJointSolver`, `bAllowCCD`, `bAutomaticallyAddPhysicsBodyComponents`, and automatic reset thresholds (`PositionThresholdForReset`, `KinematicSpeedThresholdForReset`, `KinematicAccelerationThresholdForReset`, `EvaluationIntervalThresholdForReset`).
- **RigVM nodes (`FRigUnit_*`):** construction units add or import components (`FRigUnit_AddPhysicsSolver`, `FRigUnit_AddPhysicsBody`, `FRigUnit_AddPhysicsJoint`, `FRigUnit_AddPhysicsControl`, `FRigUnit_AddPhysicsComponents`, `FRigUnit_HierarchyInstantiateFromPhysicsAsset`, `FRigUnit_HierarchyImportCollisionFromPhysicsAsset`, `FRigUnit_HierarchyAutoCalculateCollision`), while runtime units apply forces, update control targets/strengths, toggle collisions, blend simulation weights, and read simulated transforms/velocities (`FRigUnit_HierarchyAddPhysicsBodyForce`, `FRigUnit_HierarchySetControlTarget`, `FRigUnit_HierarchyUpdateControlTarget`, `FRigUnit_HierarchySetPhysicsBodyPhysicsBlendWeight`, `FRigUnit_HierarchyDisableCollisionBetween`, `FRigUnit_HierarchyGetPhysicsBodyTransform`).

:::missing Can't find information
While the `ControlRigPhysics` C++ API and RigVM units are published in the 5.9 API reference above, Epic has not yet published a dedicated narrative walkthrough for authoring physics modules in Modular Control Rigs (a community forum thread in December 2026 asked when it will arrive).
:::

## MetaHuman 5.9

### MetaHuman Animator driven by agents and Python

Every stage of MetaHuman Animator can now run through an AI agent or Python script: footage ingest, processing from video, depth, or audio, calibration, and animation export. The release notes add full Python API coverage of footage ingest, MetaHuman Animator, Calibration, and Depth for the AI assistant and MCP clients, and state that the toolsets are now built into MetaHuman Animator. The Preview plugins `MetaHumanAnimatorToolset`, `MetaHumanCalibrationProcessingToolset`, `MetaHumanDepthGeneratorToolset`, and `MetaHumanToolsetCore` are removed.

Use **Editor Utility Blueprints** for artist-supervised queues (asynchronous, with progress and completion events) and **Python through UnrealEditor.exe** for batch runs (blocking). Both expose the same functionality. Example plugin scripts include `process_monocular_performance.py`, `process_performance.py`, `export_performance.py`, and `calibration_example.py`.

### Markerless Motion Capture (Beta)

The free **Markerless Motion Capture** MetaHuman Animator plugin on Fab turns single-camera video into full-body animation without suits or markers. 5.9 changes:

- **Tilt correction** — corrects camera pitch and roll so performers stand upright, especially against texture-less backgrounds. Controlled by **Enable Tilt Correction** on the **MetaHuman Performance** asset, applies to mono footage, and is **on by default**.
- **SMPL-FN performer skeleton** — replaces SMPL-X when processing onto the performer, closer to the captured motion with better-aligned finger joints. The default retargeter is `RTG_SMPLFN_MH`.
- **Preview on UEFN characters** — set **Visualization Object** on the Performance asset to `MHA_UEFN_preview` to preview on the Fortnite skeleton without a custom retarget.

Limits: one performer, a static camera, and Windows only. Earlier SMPL-X body solves onto the performer must be reprocessed, and SMPL-FN performer animation is in the performer's proportions and must be retargeted to a MetaHuman or other character. Body tracking requires the Markerless plugin; setting it without the plugin has no effect.

5.9 also adds experimental MetaHuman facial rigs on **UAF** through **RigLogic**.

## GaiA: AI-assisted animation in Sequencer

UE 5.9 introduces **GaiA** (Experimental), a plugin bringing AI-assisted animation generation into [Sequencer](doc:animation/sequencer), with **NVIDIA Kimodo** as the first pose generator and support for custom generators.

Workflow examples from the release notes: guide a character along a **spline**, describe the motion style in **text**, or place **key poses** at specific frames, and let the generator fill in the animation in Sequencer for refinement with normal keyframing.

The installed generator is the experimental **Kimodo** plugin (`Engine/Plugins/Experimental/Animation/Kimodo`), depending on **AnimGenOffline** and **Python ML Package**. The 5.9 API reference documents `UKimodoPoseGenerator` (DisplayName `"Kimodo"`, extending `UAnimGenOfflinePoseGenerator`), `UKimodoSettings`, and `UKimodoScriptingSubsystem`:

- **Authentication & model download (`UKimodoSettings`):** Configure under **Editor Preferences → Plugins → Kimodo** (stored per-user in `EditorPerProjectUserSettings.ini`). Provide a Hugging Face read token (`https://huggingface.co/settings/tokens`) with access to the gated **`meta-llama/Meta-Llama-3-8B-Instruct`** text encoder, downloaded on the first Generate (leaving it blank falls back to `HF_TOKEN` or `~/.cache/huggingface/token`).
- **Compute & memory options:** `EKimodoModelPlacement` selects **GPU (CUDA)** (recommended) or **CPU** (slower, `fp32`). When running on GPU, `EKimodoTextEncoderPlacement` places the 8B Llama text encoder in **GPU (VRAM)**, **System RAM (encode on GPU)**, or **CPU (encode on CPU)**, and `EKimodoTextEncoderPrecision` chooses **Full (bf16 or fp32)** or **4 bit (NF4)** quantization. Cached weights and prompt encodings can be cleared via `ClearTextEncoderCache`.
- **Python & Unreal MCP scripting:** `UAnimGenOfflineScriptingSubsystem` handles `AddCharacter` → `SetPoseGeneratorProperties` → `SetMovementSource` → `SetAnimDescription` / `SetAnimDescriptionKeys` → `GetAnimDescription` → `GenerateAnimationsAsync`. `UKimodoScriptingSubsystem` implements `IToolsetProvider`, exposing `GetSettings`, `SetSettings`, `GetModelStatus`, `LoadModel`, `UnloadModel`, and `ClearTextEncoderCache` to both Python (`PythonCallable`) and Unreal MCP (`AICallable`).

Limitations and gaps:

- **Experimental.** Do not treat output as production-final without review; `UnloadModel()` stops every inference worker across pose generators and cancels queued or running generations.
- **Naming.** The release notes refer to "GaiA", while the installed plugins and Sequencer toolbar dropdown use **AnimGenOffline** and **Kimodo**.

:::missing Can't find information
While the 5.9 `Kimodo` and `AnimGenOffline` C++ API references document the per-user Hugging Face `meta-llama/Meta-Llama-3-8B-Instruct` setup, GPU (CUDA) / CPU / 4-bit NF4 placement options, and Python/MCP scripting APIs above, Epic has not yet published a dedicated narrative Sequencer UI walkthrough with screenshots or minimum VRAM specifications for GaiA.
:::

## Pitfalls checklist

- **IK Retargeter:** set the retarget root on both rigs, match reference poses, verify chain mapping, and preview clips before export.
- **Control Rig:** add Backwards Solve before baking or layered tracks; spawned elements work only from the Construction Event; raise the Procedural Element Limit for large rigs.
- **Modular Control Rig:** resolve every connector, expect sequential single-thread execution, and treat physics modules as undocumented.
- **MetaHuman Animator:** reprocess old SMPL-X body solves, enable the Markerless plugin for body tracking, and note tilt correction is mono-only.
- **GaiA:** enable Kimodo/AnimGenOffline, configure the model and token, and review output before export.

## Where to go next

- [Animation Blueprints & State Machines](doc:animation/animation-blueprints) — driving Control Rig and IK at runtime.
- [Sequencer & Cinematics](doc:animation/sequencer) — keying rigs, rendering, and the GaiA workflow in context.
- [Skeletal Mesh Pipeline & 5.9 Updates](doc:animation/skeletal-mesh) — meshes, skeletons, sockets, and quad topology for rigging.
- [Editor Automation with Python](doc:editor/python-scripting) — running MetaHuman and IK Rig scripts from the command line.
