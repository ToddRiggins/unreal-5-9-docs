# UMotionWarpingComponent — Unreal Engine 5.9 Class Reference

> Dynamically warps root-motion animations at runtime so vaults, climbs, finishers, and melee lunges land on exact world targets.

- **Module:** `MotionWarping` (`PublicDependencyModuleNames.Add("MotionWarping");`)
- **Include:** `#include "MotionWarpingComponent.h"`
- **Category:** Motion Matching, IK & Animation Extras
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMotionWarpingComponent/

## Overview

UMotionWarpingComponent adjusts a character's root motion translation and rotation during marked AnimNotifyState_MotionWarping windows in an AnimMontage. Instead of authoring separate animations for every ledge height or enemy distance, you feed a named warp target (location + rotation or a moving scene component) and Motion Warping smoothly stretches the root motion to hit it.

**When to use:** Use UMotionWarpingComponent on characters that perform parkour vaults, ledge mantles, cover snaps, assassinations, or distance-adjusted melee attacks.

## Key Properties

- `WarpTargets` (`TArray<FMotionWarpingTarget>`): Active named warp targets that root-motion modifiers consume during montage playback.
- `bSearchForWindowsInAnimsWithinMontages` (`bool`): When true, also scans AnimSequences nested inside montages for Motion Warping notify windows.

## Key Lifecycle Events

- `InitializeComponent()`: Hooks into the owning ACharacter's UCharacterMovementComponent root motion delegate.

## Core Functions

### AddOrUpdateWarpTargetFromLocationAndRotation

```cpp
void AddOrUpdateWarpTargetFromLocationAndRotation(FName WarpTargetName, FVector TargetLocation, FRotator TargetRotation)
```

Sets or updates a named world-space location and rotation target for the next or active Motion Warping window.

- `WarpTargetName`: Name matching the Warp Target Name set on the montage's MotionWarping AnimNotifyState.
- `TargetLocation`: World-space destination point for the character.
- `TargetRotation`: Desired world-space facing rotation at the end of the warp window.

**Blueprint node:** Add or Update Warp Target from Location and Rotation

**Gotcha:** Set the warp target right BEFORE playing the montage; if the notify window starts on frame 0 and the target is missing, no warping occurs.

```cpp
MotionWarpingComp->AddOrUpdateWarpTargetFromLocationAndRotation(
    FName("VaultLanding"),
    LedgeLandingPos,
    LedgeFacingRot);
PlayAnimMontage(VaultMontage);
```

### AddOrUpdateWarpTargetFromComponent

```cpp
void AddOrUpdateWarpTargetFromComponent(FName WarpTargetName, const USceneComponent* Component, FName BoneName, bool bFollowComponent)
```

Binds a warp target to a live SceneComponent or skeletal bone so the warp tracks a moving enemy or vehicle.

- `WarpTargetName`: Name matching the montage's MotionWarping notify state.
- `Component`: Target scene or skeletal mesh component to warp toward.
- `BoneName`: Optional socket or bone name on Component (NAME_None for component pivot).
- `bFollowComponent`: If true, re-samples the target transform every frame while warping.

**Blueprint node:** Add or Update Warp Target from Component

**Gotcha:** Enable bFollowComponent when warping melee finishers onto moving targets so the attacker does not swing at where the enemy was 0.3 seconds ago.

```cpp
MotionWarpingComp->AddOrUpdateWarpTargetFromComponent(
    FName("FinisherTarget"),
    EnemyCharacter->GetMesh(),
    FName("FinisherAnchorSocket"),
    true);
```

### RemoveWarpTarget

```cpp
int32 RemoveWarpTarget(FName WarpTargetName)
```

Removes a previously registered warp target by name so future montages do not accidentally reuse stale coordinates.

- `WarpTargetName`: Name of the warp target to clear.

**Blueprint node:** Remove Warp Target

**Gotcha:** Always clean up one-shot warp targets when a montage finishes or is interrupted to avoid stray snaps on subsequent actions.

```cpp
MotionWarpingComp->RemoveWarpTarget(FName("MantleTop"));
```

### RemoveAllWarpTargets

```cpp
int32 RemoveAllWarpTargets()
```

Clears every active warp target on the component and returns how many were removed.

**Blueprint node:** Remove All Warp Targets

**Gotcha:** Call this on death, ragdoll, or stun states so interrupted montages leave a clean slate.

```cpp
MotionWarpingComp->RemoveAllWarpTargets();
```
