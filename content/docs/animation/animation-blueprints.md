---
title: "Animation Blueprints & State Machines"
description: "Build runtime character animation in UE 5.9 with Animation Blueprints: AnimGraph nodes, State Machines and conduits, blend spaces, montages, notifies, root motion, and C++ hooks."
section: animation
order: 2
level: Intermediate
tags: [animation-blueprint, state-machine, blend-space, montage, anim-notify, root-motion, cpp]
updated: "2026-12-17"
official:
  - title: "Animation Blueprints"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-blueprints-in-unreal-engine?application_version=5.9"
  - title: "Animation Blueprint Editor"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-blueprint-editor-in-unreal-engine?application_version=5.9"
  - title: "Graphing in Animation Blueprints"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/graphing-in-animation-blueprints-in-unreal-engine?application_version=5.9"
  - title: "State Machines"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/state-machines-in-unreal-engine?application_version=5.9"
  - title: "Blend Spaces"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/blend-spaces-in-unreal-engine?application_version=5.9"
  - title: "Animation Montage"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-montage-in-unreal-engine?application_version=5.9"
  - title: "Animation Notifies"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-notifies-in-unreal-engine?application_version=5.9"
  - title: "Root Motion"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/root-motion-in-unreal-engine?application_version=5.9"
  - title: "Rewind Debugger"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-rewind-debugger-in-unreal-engine?application_version=5.9"
---

An **Animation Blueprint (AnimBP)** is a specialized Blueprint that evaluates a Skeletal Mesh's animation during gameplay. It blends clips, poses bones procedurally, reacts to gameplay variables, and outputs one pose per frame. It compiles into a `UAnimInstance` subclass hosted by a `USkeletalMeshComponent`. See [Animation Pipeline Overview](doc:animation/overview) for its assets.

## Editor structure and graphs

Create an AnimBP with **Add (+) → Animation → Animation Blueprint**, choose the target Skeleton, then assign it to a Mesh component by setting **Animation Mode** to **Use Animation Blueprint** and **Anim Class** to the asset.

| Graph / panel | Role |
| --- | --- |
| **AnimGraph** | Evaluates pose logic each frame and ends at **Output Pose** |
| **Event Graph** | Blueprint logic: initialize, update variables, respond to gameplay |
| **State Machine** | A subgraph referenced from the AnimGraph; contains states and transitions |
| **My Blueprint / Anim Preview Editor** | Lists graphs, functions, and variables; previews edits |

Key **Class Settings**: **Target Skeleton**, **Use Multi Threaded Animation Update** (runs native update, blend tree, montages, and asset players on a worker thread and reports thread issues), and **Warn About Blueprint Usage**. **Class Defaults** holds **Root Motion Mode** and linked-instance notify/montage options.

## AnimGraph pose nodes

| Node | Use |
| --- | --- |
| **Blend Poses by bool / int / enum** | Time-based blend between poses selected by a key value; each pose has a Blend Time |
| **Blend / Blend Multi** | Blend two poses by Alpha, or multiple poses across an alpha range |
| **Apply Additive / Apply Mesh Space Additive** | Add an additive pose to a base pose; **Make Dynamic Additive** subtracts a pose |
| **Layered Blend Per Bone** | Per-bone blending via **Branch Filter** (bone name + Blend Depth) or **Blend Mask** assets; supports mesh-space rotation/scale blending and curve blend options |
| **Blend Bone by Channel** | Blend selected translation, rotation, or scale channels on specific bones |
| **Inertialization / Dead Blending** | Transition post-process; the source stops evaluating. Dead Blending is experimental |
| **Blendspace Player / Graph / Evaluator** | Sample a Blend Space, embed an editable one, or drive sample time externally |
| **Aim Offset** | Applies mesh-space additive aim poses from a Blend Space |
| **IK nodes** | Two Bone IK, FABRIK, Look At, CCDIK, Leg IK, Spline IK, plus IK Rig and Control Rig nodes |
| **Slot** | Entry point for Anim Montages; the default slot is `DefaultSlot` |

### Blend Spaces

A **Blend Space** plots animation samples on one or two axes — speed versus direction for locomotion, or angle versus pitch for aiming. Set each axis's **Name**, **Minimum Axis Value**, and **Maximum Axis Value** under **Axis Settings**, then drag Animation Sequences onto the graph.

- Leave **Use Grid** off to use the default triangulation method for more accurate blending.
- **Smoothing Time** and **Smoothing Type** smooth input changes; **Weight Speed** and **Per Bone Overrides** control per-sample interpolation.
- **Notify Trigger Mode** chooses whose notifies fire: *All Animations*, *Highest Weighted Animation*, or *None*.
- The **Blendspace Player** exposes **Coordinates**, **Play Rate**, **Loop**, **Start Position**, and **LOD Threshold**.

Aim Offsets are additive Blend Spaces whose nodes accept an input pose.

### Inertialization

Place an **Inertialization** node after any blend node or state machine that requests inertial blending. Once the blend starts, the outgoing pose is no longer evaluated, so its notifies stop firing. Prefer short blends while the outgoing motion is still moving.

## State Machines

Create one from the AnimGraph with **right-click → State Machines → Add New State Machine**, then connect it to **Output Pose**. Double-click the node to edit it.

1. Drag from the **Entry** node and choose **Add State** for the default state, typically `Idle`.
2. Each state holds its own animation graph; connect an Animation Sequence or Blend Space Player to the state output.
3. Drag from a state's output pin to another state and choose **Add Transition**.
4. In the transition graph, return `true` when the transition should fire. A transition can also define a **Can Enter Transition** graph, evaluated when another transition tries to enter the destination state.

Transition details include **Blend Logic** (*Standard* or *Inertialization*), **Blend Duration**, and **Blend Profile**; inertialization requests need an Inertialization or Dead Blending node later in the AnimGraph.

**Conduits** are graph-less states that only route transitions. Use them as shared junctions so one rule replaces duplicated exits. Enable **Allow Conduit Entry States** on the State Machine node if conduits may be entry points.

## Event Graph, variables, and thread safety

| Blueprint event | C++ override point | Thread |
| --- | --- | --- |
| `Blueprint Initialize Animation` | `NativeInitializeAnimation()` | Game thread |
| `Blueprint Update Animation` | `NativeUpdateAnimation(float DeltaSeconds)` | Game thread |
| `Blueprint Thread Safe Update Animation` | `NativeThreadSafeUpdateAnimation(float DeltaSeconds)` | Worker thread |
| `Blueprint Post Evaluate Animation` | `NativePostEvaluateAnimation()` | Game thread |

Epic's header recommends gathering data from components and actors in `NativeUpdateAnimation`, then doing the bulk of the work in `NativeThreadSafeUpdateAnimation`, which runs on a worker thread just before the graph update. In Blueprint, mark variables read by the thread-safe update as **Thread Safe** and only read thread-safe data there.

```cpp
// MyAnimInstance.h
#pragma once

#include "CoreMinimal.h"
#include "Animation/AnimInstance.h"
#include "MyAnimInstance.generated.h"

UCLASS()
class MYGAME_API UMyAnimInstance : public UAnimInstance
{
    GENERATED_BODY()

public:
    virtual void NativeInitializeAnimation() override;
    virtual void NativeUpdateAnimation(float DeltaSeconds) override;
    virtual void NativeThreadSafeUpdateAnimation(float DeltaSeconds) override;

    UPROPERTY(BlueprintReadOnly, Category = "Locomotion")
    float GroundSpeed = 0.0f;

    UPROPERTY(BlueprintReadOnly, Category = "Locomotion")
    bool bIsFalling = false;

private:
    UPROPERTY(Transient)
    TObjectPtr<AActor> OwningActor;

    FVector CachedVelocity = FVector::ZeroVector;
};
```

```cpp
// MyAnimInstance.cpp
#include "MyAnimInstance.h"
#include "GameFramework/Character.h"
#include "GameFramework/CharacterMovementComponent.h"

void UMyAnimInstance::NativeInitializeAnimation()
{
    Super::NativeInitializeAnimation();
    OwningActor = GetOwningActor(); // GetOwningComponent() returns the mesh
}

void UMyAnimInstance::NativeUpdateAnimation(float DeltaSeconds)
{
    Super::NativeUpdateAnimation(DeltaSeconds);
    // Game thread: gather data from gameplay objects.
    CachedVelocity = OwningActor ? OwningActor->GetVelocity() : FVector::ZeroVector;

    if (const ACharacter* Character = Cast<ACharacter>(OwningActor))
    {
        bIsFalling = Character->GetCharacterMovement()->IsFalling();
    }
}

void UMyAnimInstance::NativeThreadSafeUpdateAnimation(float DeltaSeconds)
{
    Super::NativeThreadSafeUpdateAnimation(DeltaSeconds);
    // Worker thread: only touch plain members prepared on the game thread.
    GroundSpeed = CachedVelocity.Size2D();
}
```

## Montages and slots

An **Animation Montage** is a triggered animation asset built from **Sections**, **Slots**, and **Slot Groups**. Place a **Slot** node (default `DefaultSlot`) in the AnimGraph before Output Pose; the montage plays into the matching slot and overrides the pose beneath it. Use separate slot groups when upper- and lower-body actions must play together.

- **Play Anim Montage** is the simple Blueprint entry; **Play Montage** adds **On Completed**, **On Blend Out**, **On Interrupted**, **On Notify Begin**, **On Notify End**, and **Notify Name**.
- C++ playback lives on `UAnimInstance`:

```cpp
if (UAnimInstance* Anim = GetMesh()->GetAnimInstance())
{
    Anim->Montage_Play(AttackMontage);                            // returns float play length
    Anim->Montage_JumpToSection(TEXT("Combo2"), AttackMontage);
    Anim->Montage_SetPlayRate(AttackMontage, 1.25f);
    Anim->Montage_Stop(0.2f, AttackMontage);
}
```

Verified `UAnimInstance` methods include `Montage_Play` (returning a float play length), `Montage_Stop`, `Montage_JumpToSection`, `Montage_SetPlayRate`, `Montage_IsPlaying`, and `Montage_GetPosition`.

## Anim Notifies, Notify States, and Events

| Type | Behavior | C++ override |
| --- | --- | --- |
| **Notify** | Fires once at its keyframe | `UAnimNotify::Notify(USkeletalMeshComponent*, UAnimSequenceBase*, const FAnimNotifyEventReference&)` |
| **Notify State** | Spans a range with begin, tick, and end | `UAnimNotifyState::NotifyBegin(..., float TotalDuration, ...)`, `NotifyTick(..., float FrameDeltaTime, ...)`, `NotifyEnd(...)` |
| **Skeleton Notify** | Named notify stored on the Skeleton; handled as a Notify Event in AnimBP Event or Transition graphs | Notify Event node |
| **Montage Notify / Window** | Routes to Play Montage's On Notify Begin/End outputs | Play Montage node |
| **Sync Marker** | Aligns cycles through Sync Groups | — |

In C++, subclass `UAnimNotify` or `UAnimNotifyState` and override the virtual hooks above (`Notify` for single events; `NotifyBegin`/`NotifyTick`/`NotifyEnd` for states). In Blueprint, subclass the same classes and implement **Received Notify**, **Received Notify Begin**, **Received Notify Tick**, or **Received Notify End**.

Notify keyframes expose **Trigger Weight Threshold**, **Notify Trigger Chance**, **Should Fire in Editor**, **Trigger on Dedicated Server**, and **Notify Filter Type** (for example by LOD). Montage notifies add **Montage Tick Type** — *Queued* (cheaper, less exact) or *Branching Point* (synchronous and frame-accurate) — and a **Link Method** for trimmed segments.

## Root motion in Animation Blueprints

Enable **Enable Root Motion** on the sequence or montage, then choose **Root Motion Mode** in Class Defaults:

| Mode | Behavior |
| --- | --- |
| **No Root Motion Extraction** | Root motion stays on the root bone and is not applied |
| **Ignore Root Motion** | Extracted but not applied to the character |
| **Root Motion from Everything** | Extracts from every contributing asset, weighted by blend; avoid in multiplayer |
| **Root Motion from Montages Only** | Extracts only from montages; usual choice for networked movement |

Sequence settings **Root Motion Root Lock** (*Ref Pose*, *Anim First Frame*, *Zero*), **Force Root Lock**, and **Use Normalized Root Motion Scale** control extraction. Modes other than No Root Motion Extraction force the animation graph onto the game thread.

## Debugging with the Rewind Debugger

Enable the **Animation Insights** plugin, then open **Tools → Debug → Rewind Debugger**.

1. Start PIE, record gameplay, pause, and eject the camera; the recording stops when simulation pauses.
2. Select the character in the **Object Outliner** or with the dropper, then select the **Animation Blueprint** component to populate tracks for variables, states, notifies, and montages.
3. Double-click the AnimBP component to open an attached AnimBP Editor window; scrub the timeline to inspect states and node weights.
4. Enable **Pose Watch** on nodes *before* recording to compare their contribution during playback.

Recordings are stored under `AppData\Local\UnrealEngine\Common\UnrealTrace\Store\001`. In 5.9, UAF adds deeper Rewind Debugger integration and a Variable Watch window.

## Performance and common pitfalls

- Keep **Use Multi Threaded Animation Update** on and move non-graph math into **Blueprint Thread Safe Update Animation** or `NativeThreadSafeUpdateAnimation`.
- Enable **Warn About Blueprint Usage** and remove Blueprint calls from AnimGraph nodes; set **LOD Threshold** on expensive nodes.
- Prefer **Inertialization** over long crossfades, and use the **Animation Budget Allocator** or **Animation Sharing** for crowds; profile with [Unreal Insights](doc:build/profiling-insights).

| Symptom | Likely cause and fix |
| --- | --- |
| Montage never plays | No **Slot** node in the active AnimGraph, wrong slot name, or slot placed after Output Pose |
| Montage plays, character stays put | Root motion disabled on the montage, Root Motion Mode set to Ignore, or the slot is in an inactive state |
| Notifies don't fire | Weight below the trigger threshold, filtered by LOD, Play Anim Montage used instead of Play Montage, or the source was consumed by Inertialization |
| Thread-safety crash | Reading an actor or component in `NativeThreadSafeUpdateAnimation`; cache data on the game thread |
| State Machine flickers | Transition rules return true both ways; tighten a **Can Enter Transition** rule and add blend time |
| Blend Space snaps | Input exceeds the axis range without **Wrap Input**, or samples aren't looping / play rate is 0 |

## Where to go next

- [Animation Pipeline Overview](doc:animation/overview) — sequences, skeletons, and retargeting that feed the AnimBP.
- [Sequencer & Cinematics](doc:animation/sequencer) — playing Anim Blueprints and Control Rigs in cutscenes.
- [Control Rig, MetaHuman & GaiA](doc:animation/control-rig-metahuman) — procedural rigs and retargeting.
- [Blueprints Language Fundamentals](doc:blueprints/language-fundamentals) and [C++ Architecture & Lifecycle](doc:cpp/architecture-and-lifecycle) — supporting concepts.
