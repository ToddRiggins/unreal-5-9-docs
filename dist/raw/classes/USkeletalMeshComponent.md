# USkeletalMeshComponent — Unreal Engine 5.9 Class Reference

> Renders a rigged, bone-animated 3D mesh driven by an Animation Blueprint, Montages, or ragdoll physics.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Components/SkeletalMeshComponent.h"`
- **Category:** Components
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USkeletalMeshComponent/

## Overview

USkeletalMeshComponent drives characters, creatures, animated weapons, and MetaHumans. It runs your UAnimInstance (Animation Blueprint), plays Animation Montages, exposes bone/socket transforms for equipping gear, and supports Chaos ragdoll physics via its Physics Asset.

**When to use:** Use USkeletalMeshComponent for anything with a skeleton, animations, morph targets, or ragdoll physics. Use UStaticMeshComponent for rigid non-deforming props.

## Key Properties

- `AnimClass` (`TSubclassOf<UAnimInstance>`): The Animation Blueprint class driving this skeletal mesh.

## Core Functions

### GetAnimInstance

```cpp
UAnimInstance* GetAnimInstance() const
```

Returns the live UAnimInstance running on this skeletal mesh so you can play montages or set animation state.

**Blueprint node:** Get Anim Instance

```cpp
if (UAnimInstance* AnimInst = GetMesh()->GetAnimInstance())
{
    AnimInst->Montage_Play(ReloadMontage, 1.0f);
}
```

### GetSocketLocation / GetBoneLocation

```cpp
FVector GetSocketLocation(FName InSocketName) const
```

Returns the world-space location of a socket or skeleton bone (great for spawning spells from hands or tracing from the head).

- `InSocketName`: Socket or bone name on the skeleton.

**Blueprint node:** Get Socket Location

```cpp
const FVector HandPos = GetMesh()->GetSocketLocation(TEXT("hand_r"));
GetWorld()->SpawnActor<AFireball>(FireballClass, HandPos, GetControlRotation());
```

### SetAllBodiesSimulatePhysics

```cpp
void SetAllBodiesSimulatePhysics(bool bNewSimulate)
```

Turns the character's Physics Asset into a full Chaos ragdoll (commonly called on death).

- `bNewSimulate`: True to activate ragdoll physics across all physics bodies.

**Blueprint node:** Set All Bodies Simulate Physics

**Gotcha:** Switch the mesh collision profile to "Ragdoll" and disable the capsule collider first so the capsule does not block the fallen body.

```cpp
GetCapsuleComponent()->SetCollisionEnabled(ECollisionEnabled::NoCollision);
GetMesh()->SetCollisionProfileName(TEXT("Ragdoll"));
GetMesh()->SetAllBodiesSimulatePhysics(true);
```

### SetMorphTarget

```cpp
void SetMorphTarget(FName MorphTargetName, float Value, bool bRemoveZeroWeight = true)
```

Drives a blendshape / morph target weight (0.0 to 1.0) for facial expressions, damage dents, or character customization.

- `MorphTargetName`: Exact morph target name imported with the skeletal mesh.
- `Value`: Weight, typically 0.0 to 1.0.

**Blueprint node:** Set Morph Target

```cpp
GetMesh()->SetMorphTarget(TEXT("Smile_Wide"), 0.85f);
```
