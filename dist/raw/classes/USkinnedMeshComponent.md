# USkinnedMeshComponent — Unreal Engine 5.9 Class Reference

> Base rendering component for bone-driven meshes, providing bone transforms, socket queries, modular leader-pose syncing, and bone hiding.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Components/SkinnedMeshComponent.h"`
- **Category:** Materials, Mesh Bases & Post-Process
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USkinnedMeshComponent/

## Overview

USkinnedMeshComponent implements the shared bone-skinning foundation used by both USkeletalMeshComponent and UPoseableMeshComponent. It provides bone-index lookups, world-space bone transforms, HideBoneByName() for dismemberment or first-person head hiding, and SetLeaderPoseComponent() for zero-cost modular armor and clothing.

**When to use:** Use USkinnedMeshComponent when querying bone transforms, hiding bones (e.g., hiding a player's head in first-person), or syncing modular clothing meshes to a hero skeleton.

## Key Lifecycle Events

- `SetLeaderPoseComponent(USkinnedMeshComponent*)`: Shares another skinned mesh's evaluated bone transforms without running a second AnimInstance.

## Core Functions

### SetLeaderPoseComponent

```cpp
void SetLeaderPoseComponent(USkinnedMeshComponent* NewLeaderBoneComponent, bool bForceUpdate = false, bool bFollowerShouldTickPose = false)
```

Makes this modular mesh copy its bone transforms directly from a leader mesh (replaces legacy SetMasterPoseComponent).

- `NewLeaderBoneComponent`: Primary body USkinnedMeshComponent driving the animation.
- `bForceUpdate`: When true, immediately refreshes bone maps.
- `bFollowerShouldTickPose`: Usually false so the follower skips duplicate animation ticking.

**Blueprint node:** Set Leader Pose Component

**Gotcha:** SetLeaderPoseComponent replaced the older SetMasterPoseComponent name in UE 5—use SetLeaderPoseComponent in UE 5.9 to avoid deprecation warnings.

```cpp
ChestArmorMesh->SetLeaderPoseComponent(GetMesh());
HelmetMesh->SetLeaderPoseComponent(GetMesh());
```

### HideBoneByName

```cpp
void HideBoneByName(FName BoneName, EPhysBodyOp PhysBodyOption)
```

Hides a bone and all of its child bones from rendering and optionally disables their physics bodies.

- `BoneName`: FName of the bone to hide (such as head or weapon_r).
- `PhysBodyOption`: Whether to leave or terminate physics bodies (e.g., PBO_None or PBO_Term).

**Blueprint node:** Hide Bone by Name

**Gotcha:** Pair HideBoneByName(FName("head"), PBO_None) with UnHideBoneByName() when toggling seamlessly between first-person and third-person camera views.

```cpp
GetMesh()->HideBoneByName(FName(TEXT("head")), EPhysBodyOp::PBO_None);
```

### GetBoneLocation

```cpp
FVector GetBoneLocation(FName BoneName, EBoneSpaces::Type Space = EBoneSpaces::WorldSpace) const
```

Returns the position of a named bone in either WorldSpace or ComponentSpace.

- `BoneName`: Exact FName of the skeleton bone.
- `Space`: EBoneSpaces::WorldSpace or EBoneSpaces::ComponentSpace.

**Blueprint node:** Get Bone Location

**Gotcha:** Check GetBoneIndex(BoneName) != INDEX_NONE first if bone names can vary across enemy skeletons.

```cpp
const FVector ChestPos = EnemyMesh->GetBoneLocation(FName(TEXT("spine_03")), EBoneSpaces::WorldSpace);
UNiagaraFunctionLibrary::SpawnSystemAtLocation(GetWorld(), HitVFX, ChestPos);
```

### GetBoneIndex

```cpp
int32 GetBoneIndex(FName BoneName) const
```

Resolves a bone's FName to its integer skeleton bone index, or INDEX_NONE if not present.

- `BoneName`: Name of the bone to look up.

**Blueprint node:** Get Bone Index

**Gotcha:** Cache bone indices at BeginPlay if you query them inside Tick or tight hit-detection loops.

```cpp
if (EnemyMesh->GetBoneIndex(FName(TEXT("head"))) != INDEX_NONE)
{
    AttachWeakpointMarker(EnemyMesh, FName(TEXT("head")));
}
```
