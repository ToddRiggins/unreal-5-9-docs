---
title: "Mover: Modular Character Movement"
navTitle: "Mover"
description: "Learn Unreal Engine 5.9's experimental Mover plugin: set up a movable Pawn, choose movement features, debug simulation, and migrate C++ and Blueprint code."
section: gameplay
order: 14
level: Intermediate
badge: "Experimental"
tags: [mover, movement, character, pawn, networking, rollback, migration]
updated: "2026-12-30"
official:
  - title: "Mover in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/mover-in-unreal-engine?application_version=5.9"
  - title: "Mover Features and Concepts in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/mover-features-and-concepts-in-unreal-engine?application_version=5.9"
  - title: "Mover Examples in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/mover-examples-in-unreal-engine?application_version=5.9"
  - title: "Comparing Mover and Character Movement Component in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/comparing-mover-and-character-movement-component-in-unreal-engine?application_version=5.9"
  - title: "Mover 01 Project and Character Setup"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/mover-01-project-and-character-setup?application_version=5.9"
  - title: "Upgrade to Mover Plugin 5.9 in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/upgrade-to-mover-plugin-5-9-in-unreal-engine?application_version=5.9"
  - title: "Mover Debugging Reference for Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/mover-debugging-reference-for-unreal-engine?application_version=5.9"
---

**Mover** is Unreal Engine's modular movement plugin. Instead of putting all locomotion into one Character Movement Component, you assemble movement modes, temporary movement effects, and transitions around a [UMoverComponent](../../../api/classes/UMoverComponent/index.html). Mover supports rollback networking through Network Prediction and physics-based movement through Chaos Networked Physics.

Mover works on actors that are not based on [ACharacter](../../../api/classes/ACharacter/index.html), which makes it useful for custom traversal and non-humanoid creatures. Start with the example content in the **Mover Examples** plugin to see a working character before building your own.

:::experimental Experimental plugin
Epic marks Mover as **Experimental** in Unreal Engine 5.9. Its APIs, properties, and data formats can change, so evaluate it carefully before shipping a game with it. Epic plans to keep supporting the Character Movement Component for the foreseeable future.
:::

## Choosing between Mover and Character Movement

| Consideration | Mover | Character Movement Component |
| --- | --- | --- |
| Owning actor | Not tied to a Character | Requires [ACharacter](../../../api/classes/ACharacter/index.html) |
| Root component | Any root SceneComponent; collision is optional | Vertical capsule |
| Extending movement | Compose modes, layered moves, modifiers, transitions, and instant effects | Adjust or subclass [UCharacterMovementComponent](../../../api/classes/UCharacterMovementComponent/index.html) |
| Input | Your project combines inputs into commands for simulation ticks | Controller and Pawn provide the basic movement inputs |
| Network state | Clients send inputs; state is corrected through rollback and resimulation | Clients send inputs and state; the server sends corrections |

Use Character Movement when you need the long-established system. Try Mover when you want to compose custom movement or build a networked character whose movement must roll back cleanly. See [Gameplay Framework](doc:gameplay/framework) for Pawns and Characters, and [Networking](doc:gameplay/networking) for replication basics.

With Mover and Network Prediction, clients simulate slightly ahead on a timeline shared with the server. A client sends only the inputs for a simulation time. The server simulates the movement and broadcasts the resulting state, and clients roll back and resimulate if their prediction differs. Several game frames of player input can contribute to one simulation tick, depending on project settings.

## How Mover represents movement

| Element | What it does | Example |
| --- | --- | --- |
| **Mover component** | Drives movement, exposes the current state, and accepts requests to change movement | [UMoverComponent](../../../api/classes/UMoverComponent/index.html), [UCharacterMoverComponent](../../../api/classes/UCharacterMoverComponent/index.html) |
| **Movement mode** | Decides how input moves the actor; exactly one mode is active | Walking, falling, flying, swimming, wall running |
| **Transition** | Optionally decides when to switch modes; can belong to one mode or apply globally | Switch from walking to falling when leaving the ground |
| **Movement modifier** | Changes simulation parameters without itself producing movement | Sprinting or crouching |
| **Layered move / instanced modifier** | Adds temporary movement on top of the active mode and can persist across mode changes | Dash, knockback, root motion |
| **Instant effect** | Changes simulation state immediately, without taking simulation time | Teleport or forced velocity |
| **Shared settings** | Lets several modes use one instance of the same settings | Maximum walkable slope angle |

The default character movement set provides modes similar to Character Movement and assumes a vertical capsule. You can replace any of these modes if your actor needs different behavior.

The controlling owner produces **inputs**: a move direction, a jump request, or path information. **Sync states** are snapshots containing location, orientation, velocity, and the active mode. You cannot directly set a Mover actor's velocity at an arbitrary time. Queue the change through a mode, an instant effect, or another Mover mechanism so the simulation applies it during a tick.

In 5.9, **instanced movement modifiers** unify modifiers and layered moves. Each [UMovementModifierLogic](../../../api/classes/UMovementModifierLogic/index.html) holds shared behavior, while a separate data struct stores the state of each activation. Mover replicates that data and includes it in rollbacks.

## Enable Mover and try the examples

:::steps
1. Open **Edit → Plugins**, search for **Mover**, and enable **Mover** and **Mover Examples**.
2. Restart Unreal Editor.
3. Open **Edit → Project Settings** and search for **Network Prediction**. Epic recommends **Preferred Ticking Policy** set to **Fixed**, **Simulated Proxy Network LOD** set to **Interpolated**, and **Enable Fixed Tick Smoothing** enabled.
4. In the Content Browser, browse to **All → Engine → Plugins → Mover Examples**.
5. Open a sample level such as **L_CharacterMovementBasics** to explore terrain and extended character movement, or **L_PhysicsSimulatedCharacter** to see physics-based movement.
:::

The Mover Examples content is intended for learning, not for shipping unchanged in a product.

## Set up a Mover Pawn

### Enable Mover in a C++ project

Add these modules to your game module's `PublicDependencyModuleNames` alongside its existing dependencies:

**`MyFirstGame.Build.cs` (fragment inside the constructor)**

```csharp
PublicDependencyModuleNames.AddRange(new string[] {
    "Mover",
    "GameplayTags"
});
```

`GameplayTags` is used internally by `UCommonLegacyMovementSettings`. If you draw a cable, such as the rope for a grappling hook, also add `CableComponent` for [UCableComponent](../../../api/classes/UCableComponent/index.html). See [Plugins & Modules](doc:cpp/plugins-modules-architecture) for module rules.

#### On Windows

Close the editor or disable Live Coding when changing reflected types. Open `Source/<ProjectName>/<ProjectName>.Build.cs` in Visual Studio 2022, save the change, and use **Tools → Refresh Visual Studio Project** in Unreal Editor. Rebuild the project with MSVC.

#### On Linux

Edit the same `Source/<ProjectName>/<ProjectName>.Build.cs` file, regenerate project files, and rebuild with Epic's bundled v26 clang 20.1.8 toolchain. Follow the Linux build steps in [Unreal Engine 5.9 on Linux](doc:build/linux-development).

### Create and play with a sample Pawn

:::steps
1. In **All → Engine → Plugins → Mover Examples → Pawns**, duplicate **AnimatedMannyPawnExtended**.
2. Move your copy into a folder under your project's **Content** folder and name it, for example, `BP_MoverPawn`. Save and compile it.
3. Create a Blueprint derived from your project's Game Mode and set its **Default Pawn Class** to `BP_MoverPawn`.
4. In **Edit → Project Settings → Maps & Modes**, set **Default GameMode** to that Game Mode. Check the level's **World Settings** as well: a **GameMode Override** there takes precedence for that level. Set the override to **None** to use the project default.
5. Play the level and test movement and jumping.
:::

A plain [APawn](../../../api/classes/APawn/index.html) has no built-in movement component, so it is a good starting point for Mover. The sample Pawn uses **ExtendedCharacterMoverComponent** and includes Blueprint logic for movement, double jumping, and dashing. If your first-person character should face the camera, enable **Should Strafe** and **Use Controller Rotation Yaw** on the Pawn. For editing input mappings, see [Enhanced Input](doc:gameplay/enhanced-input); for camera setup, see [Cameras & Cine Camera](doc:gameplay/cameras-cine-camera).

## Switch movement modes

Before requesting a custom mode, open the Pawn Blueprint, select its Mover component, and expand **Mover → Movement Modes** in the **Details** panel. Add a map entry whose name matches the name your code or graph will use, then choose the mode class. The examples below request a custom mode registered as `WallRun`.

### The C++ way

The following Pawn requests the mode when its `StartWallRun` function is called. Add a Mover component to a Blueprint derived from this Pawn, and give the Pawn a root SceneComponent.

**`MyMoverPawn.h`**

```cpp
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Pawn.h"
#include "MyMoverPawn.generated.h"

UCLASS(Blueprintable)
class MYFIRSTGAME_API AMyMoverPawn : public APawn
{
    GENERATED_BODY()

public:
    UFUNCTION(BlueprintCallable, Category = "Mover")
    void StartWallRun();
};
```

**`MyMoverPawn.cpp`**

```cpp
#include "MyMoverPawn.h"
#include "MoverComponent.h"

void AMyMoverPawn::StartWallRun()
{
    if (UMoverComponent* Mover = FindComponentByClass<UMoverComponent>())
    {
        Mover->QueueNextMode(FName(TEXT("WallRun")));
    }
}
```

Replace `MYFIRSTGAME_API` with your module's API macro.

### The Blueprint way

1. Open the Pawn Blueprint and go to the **Event Graph**.
2. Right-click the graph and create a **Custom Event** named `StartWallRun`, or start from an existing input event.
3. Drag the Mover component from the **Components** panel into the graph. The diagram shows this reference as **ExtendedCharacterMover**; use the name of your own component.
4. Drag from that component reference and add **Queue Next Movement Mode**.
5. Connect the execution output of the event to **Queue Next Movement Mode**, set **Desired Mode Name** to `WallRun`, and compile.

```blueprint
{
  "id": "mover-queue-wallrun",
  "graph": "Event Graph",
  "gapX": 60,
  "title": "Request another Mover movement mode",
  "caption": "The StartWallRun custom event queues the WallRun mode. Register that name in the Mover component's Movement Modes map first. Gate this event with your own gameplay conditions.",
  "nodes": [
    {
      "id": "ev",
      "type": "event",
      "title": "StartWallRun",
      "subtitle": "Custom Event",
      "col": 0,
      "outputs": [
        "exec"
      ]
    },
    {
      "id": "mc",
      "type": "variable",
      "title": "ExtendedCharacterMover",
      "col": 0,
      "dy": 150,
      "outputs": [
        "object"
      ]
    },
    {
      "id": "q",
      "type": "function",
      "title": "Queue Next Movement Mode",
      "subtitle": "Target is Mover Component",
      "col": 1,
      "dy": 30,
      "inputs": [
        "exec",
        "object:Target",
        "name:Desired Mode Name=WallRun"
      ],
      "outputs": [
        "exec"
      ]
    }
  ],
  "links": [
    "ev -> q",
    "mc.out -> q.target"
  ]
}
```

## Add temporary movement effects in 5.9

First check whether a built-in modifier already does what you need. Examples include `ULinearVelocityModifierLogic`, `ULaunchModifierLogic`, `UMoveToModifierLogic`, `UJumpToModifierLogic`, and `UStanceModifierLogic`. For crouching, 5.9 characters use `UStanceModifierLogic`; look up an active crouch modifier with `FindInstancedMovementModifierByLogicClass<UStanceModifierLogic>()`.

### The C++ way

To write a custom modifier:

1. Create a data struct derived from `FMovementModifierInstancedData` and put the per-activation fields in it. Add `FMoveProposerSettings MoveSettings` if the modifier proposes movement. Implement `Clone()`, `GetScriptStruct()`, `NetSerialize()`, and `operator==`, and define `TStructOpsTypeTraits` with `WithCopy = true`.
2. Create a logic class derived from [UMovementModifierLogic](../../../api/classes/UMovementModifierLogic/index.html) in `MovementModifierLogic.h`. Also implement `IMoveProposer` if it generates movement. Call `SetInstancedDataType` in the constructor.
3. Implement the callbacks you need: `OnActivated`, `OnDeactivated`, `OnPreMovement`, `OnPostMovement`, and `GenerateMove`. Read activation data with `AccessExecutionData<T>()`.
4. Register the logic on the server, autonomous proxy, and simulated proxies before using it, for example in the Pawn's `BeginPlay`.
5. Fill the data struct and queue it with `QueueInstancedMovementModifier`. `FMoverInstanceHandle` identifies an activation locally and is not replicated. Cancel a running modifier with `CancelInstancedMovementModifier`.

A negative `DurationMs` keeps the modifier active until it is canceled. If the actor should retain velocity after the effect ends, apply that residual velocity yourself, usually in `OnDeactivated`. `LinearVelocityModifier.h` and `LinearVelocityModifier.cpp` in the Mover plugin are reference implementations.

Callbacks can run again for the same simulation time, so calculate values from the supplied time rather than accumulating deltas on every call. Avoid accessing actors or components from simulation callbacks that must run off the game thread. Return `true` from `SupportsAsync()` only when the logic is thread-safe; ChaosMover requires this.

### The Blueprint way

Derive Blueprint logic from **Blueprint Movement Modifier Logic**, or from a native modifier logic that allows Blueprint extension. A native subclass must be declared `UCLASS(Blueprintable)` to support Blueprint extension. If the modifier needs a custom data struct for instanced modifier state, declare that struct in C++.

| Purpose | 5.9 Blueprint node or event |
| --- | --- |
| Register modifier logic on each machine | **Register Modifier** |
| Start a modifier | **Queue Instanced Movement Modifier** or **Queue Instanced Movement Modifier With Data** |
| Stop a modifier | **Cancel Instanced Movement Modifier** |
| Read or change the current activation's data | **Get Active Modifier Data**, **Set Active Modifier Data** |
| React to activation or create movement | **On Activated**, **On Deactivated**, **On Pre Movement**, **On Post Movement**, **Generate Move** |

Blueprint modifier logic runs only on the game thread. It cannot run on ChaosMover or another simulation that ticks off the game thread. Blueprint-only logic also cannot apply residual velocity; extend a native logic and call the parent **On Deactivated** if you need that behavior.

## Navigate and hand control to other systems

For AI navigation, add a **NavMoverComponent** to the same actor as the Mover component. The default movement set includes a **NavWalking** mode. Reciprocal Velocity Obstacles (RVO) avoidance is not supported yet. See [AI & Navigation](doc:gameplay/ai-navigation).

When another system, such as [Sequencer](doc:animation/sequencer), needs to drive the actor, switch the Mover component to external control with `SetOperationalMode(EMoverOperationalMode::ExternalControl)`, then switch it back to `Active`. Enable `bWarnOnExternalMovement` to find external transforms that happen without this handoff. The Take a Ride area of the Mover Examples map `L_BasedMovement` demonstrates this.

## Upgrade a Mover project to 5.9

:::warning Check older callback overrides
Overrides from 5.8 that use only the older callback signatures compile with deprecation warnings, but **Mover no longer calls them in 5.9**. Update them even if the project still builds.
:::

Mover's network data format changed in 5.9, so clients and servers must run the same engine version. Assets resaved in 5.9 cannot be reopened in 5.8. Work on a copy of your project; see [Migrating to 5.9](doc:release/migration-5-8-to-5-9).

| Update | What to do in 5.9 |
| --- | --- |
| Layered move callbacks | Replace `OnStart` and `OnEnd` with `OnActivated(const FLayeredMoveOnActivatedParams&)` and `OnDeactivated(const FLayeredMoveOnDeactivatedParams&)`. Use `GenerateMove(const FLayeredMoveGenerateMoveParams&, FProposedMove&)`. |
| Instant effects | Use `ApplyMovementEffect(FApplyInstantMovementEffectParams&)`. |
| Custom mixer | Replace a `UMovementMixer` subclass with an `FMovementMixer` subclass; configure it through `UMovementMixerProvider` or `SetMovementMixer`. |
| Moving components | Replace `Params.MovingComps` with `UMovementUtils::GetMovingComponentSet(Params.SimContext)` and check `UpdatedComponent.IsValid()`. |
| Landing event | Use `UCharacterMoverComponent::OnLanded` instead of `UFallingMode::OnLanded`. |
| Removed delegates | `ProcessGeneratedMovement`, `OnMovementTransitionTriggered`, and `FMover_OnPreMovement` were removed. Use `FMovementMixer::FinalizeMoveMix` for mixing, and a modifier's `OnPreMovement` or `IMoverSimulationExtension::OnPreStep` for pre-movement work. |
| Console variables | Remove `mover.standalone.RunProduceInputOnAnyThread` and `mover.standalone.RunMovementSimOnAnyThread` from ini files and scripts. |

Add explicit includes if previously compiled code can no longer find a type:

| Types | Include |
| --- | --- |
| `FMoverInputCmdContext`, `IMoverInputProducerInterface` | `MoverInputCmdContext.h` |
| `FMoverSyncState`, `FMoverAuxStateContext`, `FMoverTickStartData`, `FMoverSimContext`, `FLayeredMoveGenerateMoveParams` | `MoverSyncState.h` |
| `FLayeredMoveOnActivatedParams`, `FLayeredMoveOnDeactivatedParams`, `FQueueInstancedMovementModifierParams` | `MoverSimulationTypes.h` |
| `FMoverDataStructBase`, `FMoverDataCollection` | `MoverDataCollection.h` |
| `FTrajectorySampleInfo` | `MoveLibrary/TrajectorySampleInfo.h` |
| `FNetSerializeParams` | `NetSerializeParams.h` (requires the `NetworkPrediction` module) |

The struct-based layered moves and modifiers still exist in 5.9 for compatibility but receive no new features. Prefer instanced movement modifiers for new code. See all of Mover's documented types through the [C++ API Explorer](../../../api/).

## Debug Mover

1. Start Play In Editor and press the apostrophe key (<kbd>'</kbd>) to open the **Gameplay Debugger**.
2. Find the **Mover** category and press its number on the numpad.
3. Filter the **Output Log** by **LogMover** to read Mover messages. For ChaosMover, also check **LogChaosMover**.

| Console command | Result |
| --- | --- |
| `Mover.LocalPlayer.ShowTrail` | Toggles the local player's trail and rollback information |
| `Mover.LocalPlayer.ShowTrajectory` | Toggles the local player's predicted trajectory |
| `Mover.LocalPlayer.ShowCorrections` | Shows network corrections: green is the corrected position, red is the position before correction |
| `Mover.Debug.ShowCorrections` | Shows corrections for the selected server-controlled actor |
| `Mover.Debug.MaxMoveIntentDrawLength=X` | Sets the maximum length, in centimeters, of the movement intent arrow |

Test movement changes in a networked Play session as well as a single-player session, and watch the correction display for unexpected rollbacks. See [Play In Editor](doc:editor/play-in-editor).

## Where to go next

- [Physics & Collision](doc:gameplay/physics-collision) — collision setup and physical interactions.
- [Enhanced Input](doc:gameplay/enhanced-input) — collect the input your Mover character consumes.
- [Chaos Vehicles & Physics Destruction](doc:gameplay/chaos-vehicles-destruction) — other Chaos-based gameplay systems.
- [Epic's Mover parkour series](https://dev.epicgames.com/documentation/en-us/unreal-engine/mover-00-build-a-platformer-course-with-mover?application_version=5.9) — an extended example of sprinting, grappling, and wall running.
