# UPhysicsAsset — Unreal Engine 5.9 Class Reference

> Stores the ragdoll collision bodies (capsules, spheres, boxes) and joint constraints mapped to a Skeletal Mesh's bones.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "PhysicsEngine/PhysicsAsset.h"`
- **Category:** Physics & Chaos
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPhysicsAsset/

## Overview

UPhysicsAsset (PHAT) is the physics rig attached to a USkeletalMesh. It powers character ragdolls, per-bone hit detection (headshots vs limb shots), physical animation blending, accurate mesh bounds, and Chaos cloth collisions.

**When to use:** Assign a UPhysicsAsset to every Skeletal Mesh that needs ragdolls, physical hit reactions, per-bone line traces, or accurate shadow/culling bounds.

## Key Properties

- `SkeletalBodySetups` (`TArray<TObjectPtr<USkeletalBodySetup>>`): Array of per-bone collision body definitions (capsules, spheres, convex hulls).
- `ConstraintSetup` (`TArray<TObjectPtr<UPhysicsConstraintTemplate>>`): Joint limit templates connecting parent and child bone bodies.

## Key Lifecycle Events

- `UpdateBodySetupIndexMap()`: Rebuilds the internal bone-name-to-body lookup map after modifying SkeletalBodySetups in editor tools.

## Core Functions

### FindBodyIndex

```cpp
int32 FindBodyIndex(FName BodyName) const
```

Looks up the index into SkeletalBodySetups for a given skeletal bone name, returning INDEX_NONE if that bone has no physics body.

- `BodyName`: Name of the bone (e.g., TEXT("head") or TEXT("spine_03")).

**Blueprint node:** C++ Helper

**Gotcha:** Not every bone in a skeleton has a physics body — finger and twist bones usually return INDEX_NONE.

```cpp
if (const UPhysicsAsset* PhysAsset = MeshComp->GetPhysicsAsset())
{
    const int32 HeadIdx = PhysAsset->FindBodyIndex(TEXT("head"));
    if (HeadIdx != INDEX_NONE)
    {
        UE_LOG(LogTemp, Log, TEXT("Head body index: %d"), HeadIdx);
    }
}
```

### FindConstraintIndex

```cpp
int32 FindConstraintIndex(FName Bone1Name, FName Bone2Name = NAME_None) const
```

Finds the constraint template index connecting Bone1Name (and optionally Bone2Name) in the Physics Asset.

- `Bone1Name`: Primary child bone name of the constraint.
- `Bone2Name`: Optional parent bone name to disambiguate.

**Blueprint node:** C++ Helper

**Gotcha:** Use USkeletalMeshComponent::BreakConstraint() at runtime to sever a ragdoll limb rather than editing the shared UPhysicsAsset.

```cpp
const int32 KneeConstraint = PhysAsset->FindConstraintIndex(TEXT("calf_l"), TEXT("thigh_l"));
```

### GetConstraints

```cpp
void GetConstraints(bool bIncludesTerminated, TArray<FConstraintInstance*>& OutConstraints)
```

Populates an array with the constraint definitions stored in this Physics Asset.

- `bIncludesTerminated`: Whether to include terminated constraints.
- `OutConstraints`: Output array of constraint instances.

**Blueprint node:** C++ Helper

**Gotcha:** UPhysicsAsset is a shared asset across all instances of a character — never mutate it at runtime for a single enemy; mutate MeshComp->Constraints instead.

```cpp
if (MeshComp && MeshComp->GetPhysicsAsset())
{
    MeshComp->SetCollisionProfileName(TEXT("Ragdoll"));
    MeshComp->SetSimulatePhysics(true);
    MeshComp->AddImpulseAtLocation(KillImpulse, HitLocation, HitBoneName);
}
```

### GetPreviewMesh

```cpp
USkeletalMesh* GetPreviewMesh() const
```

Returns the default preview Skeletal Mesh associated with this Physics Asset in the editor.

**Blueprint node:** C++ Helper

**Gotcha:** Preview mesh references are primarily for editor tooling; at runtime always query the USkeletalMeshComponent directly.

```cpp
ensureMsgf(GetMesh()->GetPhysicsAsset() != nullptr, TEXT("Missing PhysicsAsset on %s"), *GetName());
```
