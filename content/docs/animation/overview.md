---
title: "Animation Pipeline Overview"
description: "End-to-end Unreal Engine 5.9 animation pipeline: FBX and skeletal mesh import, Skeleton, Animation Sequences, Anim Blueprints, montages, Control Rig, retargeting, and Sequencer."
section: animation
order: 1
level: Beginner
tags: [animation, skeletal-mesh, animation-blueprint, sequencer, control-rig, retargeting]
updated: "2026-12-17"
official:
  - title: "Skeletal Mesh Animation System"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/skeletal-mesh-animation-system-in-unreal-engine?application_version=5.9"
  - title: "Animation Blueprints"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-blueprints-in-unreal-engine?application_version=5.9"
  - title: "Sequencer Overview"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-sequencer-movie-tool-overview?application_version=5.9"
  - title: "Skeletal Mesh Editor"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/skeletal-mesh-editor-in-unreal-engine?application_version=5.9"
---

Unreal Engine's animation system is a chain of assets that turn a skinned mesh into moving character. A **Skeleton** defines the bone hierarchy, a **Skeletal Mesh** binds geometry and skin weights to that hierarchy, **Animation Sequences** store bone, curve, and notify data, and an **Animation Blueprint** evaluates those clips at runtime into a final pose. Sequencer and Control Rig add authoring and cinematics on top.

In 5.9 the pipeline still builds on these assets, while two experimental systems point at what comes next: the **Unreal Animation Framework (UAF)** and **GaiA**, AI-assisted pose generation inside Sequencer. On import, the new **Retain Polygons** option preserves quad topology for skeletal meshes. Each stage below links to a detailed guide in this section.

## Pipeline at a glance

| Stage | Primary assets and tools | Output |
| --- | --- | --- |
| 1. DCC export | Maya, Blender, 3ds Max; FBX 2020.2; root bone at world origin | Skinned FBX with skeleton, weights, LODs, morph targets |
| 2. Mesh import | Content Browser import, FBX Import Options, Skeletal Mesh Editor | Skeleton asset, Skeletal Mesh, Physics Asset, materials |
| 3. Animation import | Animation Sequence import, Animation Sequence Editor | `UAnimSequence` assets with curves, notifies, root motion |
| 4. Pose logic | Animation Blueprint, State Machines, Blend Spaces, Anim Montages | Final pose each frame, triggered by gameplay input |
| 5. Rigging and retargeting | IK Rig, IK Retargeter, Control Rig, Modular Control Rig | Procedural pose control and animation sharing between skeletons |
| 6. Cinematics | Sequencer, Level Sequence, Shots, cameras | In-engine cutscenes, cinematics, rendered frames |
| 7. Runtime and debug | `UAnimInstance`, `USkeletalMeshComponent`, Rewind Debugger | Deformed mesh on screen and inspectable animation state |

## 1. Skeletal mesh and animation import

Start in your DCC with a clean skeleton whose **root bone sits at the world origin**, since the Skeletal Mesh pivot is always the root bone. Export joints and mesh together as FBX 2020.2. The importer supports materials and textures, animations, morph targets, multiple UV sets, smoothing groups, vertex colors, and LODs.

During import decide whether the mesh uses a **new Skeleton** or shares an existing one. Meshes sharing a Skeleton can share animations and retarget automatically; mismatched skeletons need the IK Retargeter. Import also creates a **Physics Asset** for ragdolls, collision, and physics-driven secondary motion. In 5.9, enable **Retain Polygons** to keep quad topology — quads can be selected and painted in the Skeletal Mesh Editor and exported back to FBX. See [Skeletal Mesh Pipeline & 5.9 Updates](doc:animation/skeletal-mesh).

Each imported FBX can contain a single animation for a given Skeletal Mesh. Each clip becomes an **Animation Sequence**, where you set root motion, add anim notifies, and edit curves.

## 2. Animation assets

| Asset | Type | Purpose |
| --- | --- | --- |
| **Skeleton** | `USkeleton` | Shared bone hierarchy, sockets, retargeting configuration, and skeleton notifies |
| **Skeletal Mesh** | `USkeletalMesh` | Deforming geometry and weights; references a Skeleton and Physics Asset |
| **Physics Asset** | `UPhysicsAsset` | Bone collision bodies and constraints for ragdoll and physics animations |
| **Animation Sequence** | `UAnimSequence` | A single keyed animation clip with curves, notifies, and root motion settings |
| **Anim Composite** | `UAnimComposite` | Multiple sequences combined into one linear asset |
| **Blend Space / 1D** | `UBlendSpace`, `UBlendSpace1D` | Blends samples along one or two axes (for example speed and direction) |
| **Aim Offset** | `UAimOffsetBlendSpace` | Additive blend space for aiming and look-at poses |
| **Pose Asset** | `UPoseAsset` | Reusable pose or facial pose data driven by curves |
| **Animation Blueprint** | `UAnimBlueprint` | Visual pose logic, state machines, and event graph |
| **Animation Montage** | `UAnimMontage` | Sections and slots for triggered, interruptible actions |
| **Control Rig** | `UControlRig` | Rig elements and solve graphs for animating characters or props |
| **IK Rig / IK Retargeter** | `UIKRigDefinition`, `UIKRetargeter` | Solvers and chain mapping for procedural IK and retargeting |
| **Level Sequence** | `ULevelSequence` | Sequencer timeline of tracks, cameras, and keys |

## 3. Driving animation: Animation Blueprints

An Animation Blueprint is assigned to a Skeletal Mesh component: set **Animation Mode** to **Use Animation Blueprint** and pick the Anim Class. Inside, the **AnimGraph** produces the pose, the **Event Graph** updates variables, and **State Machines** branch between locomotion states. Blend Spaces blend clips smoothly, Anim Montages play one-shot actions through slots such as `DefaultSlot`, and Anim Notifies fire gameplay events at exact frames.

For runtime logic, an AnimBP compiles into a `UAnimInstance` subclass. C++ overrides the native update hooks; Blueprint overrides the matching events.

:::tabs
:::tab C++
```cpp
// Assign an Animation Blueprint class to a Skeletal Mesh component.
USkeletalMeshComponent* MeshComp = GetMesh();
MeshComp->SetAnimationMode(EAnimationMode::AnimationBlueprint);
MeshComp->SetAnimInstanceClass(MyAnimBlueprint->GeneratedClass);

// Read live state from the anim instance.
if (UAnimInstance* Anim = MeshComp->GetAnimInstance())
{
    Anim->Montage_Play(AttackMontage, 1.0f);
}
```
:::
:::tab Blueprint
1. Select the character's **Mesh** component.
2. Under **Animation**, set **Animation Mode** to **Use Animation Blueprint**.
3. Set **Anim Class** to your Animation Blueprint asset.
4. Call **Play Anim Montage** (or **Play Montage**) from a character Blueprint to trigger an action.
:::
:::

```blueprint
{
  "id": "character-hookup",
  "graph": "Event Graph",
  "gapX": 56,
  "rowGap": 70,
  "title": "Character Event Graph: Event BeginPlay sets the Mesh component's Anim Instance Class to ABP_Manny, and the IA_Attack Started event calls Play Anim Montage with AM_Attack",
  "caption": "Hooking animation up from the character. Set Anim Instance Class swaps the Animation Blueprint at runtime; normally you just set Anim Class in the Mesh's Details panel. Play Anim Montage plays AM_Attack through the slot its montage track uses, which must exist in the AnimGraph (see the next diagram). It returns the montage length, or 0 if it fails.",
  "nodes": [
    {"id":"bp","type":"event","title":"Event BeginPlay","col":0,"row":0,"outputs":["exec"]},
    {"id":"mesh","type":"variable","title":"Mesh","col":0,"row":0,"dy":30,"outputs":["object"]},
    {"id":"sac","type":"function","title":"Set Anim Instance Class","subtitle":"Target is Skeletal Mesh Component","col":1,"row":0,"inputs":["exec","object:Target","class:New Class=ABP_Manny"],"outputs":["exec"]},
    {"id":"ia","type":"event","title":"EnhancedInputAction IA_Attack","icon":"input","col":0,"row":1,"outputs":["exec:Triggered","exec:Started","exec:Completed"]},
    {"id":"pam","type":"function","title":"Play Anim Montage","subtitle":"Target is Character","col":1,"row":1,"inputs":["exec","object:Target=self","object:Anim Montage=AM_Attack","float:In Play Rate=1.0","name:Start Section Name=None"],"outputs":["exec","float:Return Value"]}
  ],
  "links": ["bp -> sac","mesh.out -> sac.target","ia.started -> pam"],
  "comments": [
    {"title":"Assign the Animation Blueprint (optional at runtime)","nodes":["bp","mesh","sac"],"color":"#3d86c6"},
    {"title":"Trigger a one-shot action","nodes":["ia","pam"],"color":"#3fa35f"}
  ]
}
```

```blueprint
{
  "id": "animgraph-chain",
  "graph": "AnimGraph",
  "gapX": 60,
  "title": "AnimGraph: the Locomotion state machine feeds Slot DefaultSlot so montages can play, then a Control Rig node (CR_FootIK) adjusts the pose before Output Pose",
  "caption": "A typical AnimGraph order: the state machine makes the base locomotion pose, Slot 'DefaultSlot' lets montages override it, and a Control Rig node runs procedural fixes such as foot IK on the final pose before Output Pose.",
  "nodes": [
    {"id":"sm","type":"anim","title":"Locomotion","subtitle":"State Machine","col":0,"outputs":["pose"]},
    {"id":"slot","type":"anim","title":"Slot 'DefaultSlot'","col":1,"inputs":["pose:Source"],"outputs":["pose"]},
    {"id":"cr","type":"anim","title":"Control Rig","subtitle":"CR_FootIK","col":2,"inputs":["pose:Source","float:Alpha=1.0"],"outputs":["pose"]},
    {"id":"out","type":"anim","title":"Output Pose","subtitle":"Animation Graph","col":3,"inputs":["pose:Result"]}
  ],
  "links": ["sm.out -> slot.source","slot.out -> cr.source","cr.out -> out.result"]
}
```

The full graph reference, C++ subclass, montage API, notifies, root motion, and debugging are in [Animation Blueprints & State Machines](doc:animation/animation-blueprints).

## 4. Framerate, root motion, and time

Animation assets and Sequencer sequences have their own frame rates; **Level Sequences default to 30 fps**. Keep source clip rates consistent with your project and Sequencer to avoid resampling surprises.

**Root motion** lets the skeleton's root bone drive character movement instead of the movement component. It is a two-sided setup:

1. On the **Animation Sequence** or Montage, enable **Enable Root Motion**. Related options include **Root Motion Root Lock** (Ref Pose, Anim First Frame, Zero), **Force Root Lock**, and **Use Normalized Root Motion Scale**.
2. On the **Animation Blueprint Class Defaults**, choose **Root Motion Mode**: *No Root Motion Extraction*, *Ignore Root Motion*, *Root Motion from Everything*, or *Root Motion from Montages Only*.

:::warning Root motion and threading
Root Motion from Everything or from Montages Only updates the animation graph on the game thread instead of a worker thread, costing performance. **Root Motion from Montages Only** is the usual choice for networked games because montage root motion can be replicated.
:::

## 5. Retargeting overview

Retargeting lets one set of clips drive multiple characters.

- **Compatible skeletons:** Meshes sharing a Skeleton or compatible hierarchy play shared animation directly; the Skeleton Tree holds retargeting settings.
- **IK Rig + IK Retargeter:** For different bone names, hierarchies, or proportions, build source and target IK Rigs with a Retarget Root and Retarget Chains, map them in an IK Retargeter, and export with the `_Retargeted` suffix.
- **Runtime retargeting:** IK Retargeting can run at runtime through Animation Blueprint nodes for character swapping.
- **MetaHuman 5.9:** Markerless Motion Capture outputs an SMPL-FN performer skeleton and uses the default retargeter `RTG_SMPLFN_MH`.

See [Control Rig, MetaHuman & GaiA](doc:animation/control-rig-metahuman) for rigs and retargeting setup.

## 6. Cinematics with Sequencer

Sequencer is Unreal's non-linear editor. A **Level Sequence** asset holds tracks for transforms, skeletal animation, cameras, audio, events, and sub-sequences, while a **Level Sequence Actor** binds that asset to a level. You can keyframe actors directly, animate Control Rig controls, cut between cameras with the **Camera Cut Track**, add **Shots** for multi-camera sequences, and script events through the Director Blueprint.

Final output runs through the Movie Render Pipeline: **Movie Render Queue** for preset-based batch renders and **Movie Render Graph**, now the graph-based path with 5.9 additions such as multilayer Photoshop PSD output, 180-degree panoramas, and Quick Render presets. See [Sequencer & Cinematics](doc:animation/sequencer).

## 7. What is new for animation in 5.9

| Feature | Status | What it does |
| --- | --- | --- |
| **Unreal Animation Framework (UAF)** | Experimental | Node-based runtime with Motion Matching, Choosers, State Tree, Montages, and Layer Stacks rebuilt; RigLogic for MetaHuman facial animation; new Anim Tree editor; deeper Rewind Debugger integration; Variable Watch window; StateTree graph view |
| **GaiA** | Experimental | AI-assisted animation generation in Sequencer; NVIDIA Kimodo is the first pose generator; spline, text-prompt, or key-pose guidance; custom generators can plug in |
| **Retain Polygons** | Import option | Preserves quads on skeletal mesh import; select and paint quads in the Skeletal Mesh Editor and export them back to FBX |
| **GPU selection backend** | Modeling tools update | Edge-loop selection, live marquee preview, and crisp vertex and edge rendering |
| **MetaHuman Animator automation** | New in 5.9 | Every stage can run through an AI agent or Python, including ingest, processing, calibration, and export |
| **Control Rig** | Update | New `a.AnimNode.ControlRig.LODThreshold` console variable caps the Control Rig anim node's LOD threshold |

:::experimental UAF and GaiA are experimental
Do not build production systems on UAF or GaiA yet. Animation Blueprints remain the supported path and are expected to coexist with UAF for a prolonged period. See [What's New in Unreal Engine 5.9](doc:release/whats-new-5-9).
:::

## Where to go next

- [Skeletal Mesh Pipeline & 5.9 Updates](doc:animation/skeletal-mesh) — import, LODs, Physics Assets, sockets, and the 5.9 quad workflow.
- [Animation Blueprints & State Machines](doc:animation/animation-blueprints) — graphs, blend spaces, montages, notifies, C++ hooks, and debugging.
- [Sequencer & Cinematics](doc:animation/sequencer) — tracks, cameras, shots, scripting, and Movie Render Graph.
- [Control Rig, MetaHuman & GaiA](doc:animation/control-rig-metahuman) — rigs, retargeting, MetaHuman 5.9, and GaiA.
- [Gameplay Framework](doc:gameplay/framework) — characters, components, and movement around the animation system.
