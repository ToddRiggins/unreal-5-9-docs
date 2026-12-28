# UPhysicalAnimationComponent — Unreal Engine 5.9 Class Reference

> Blends animation and physics on a skeletal mesh by driving simulated bodies toward the animated pose with motor constraints.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "PhysicsEngine/PhysicalAnimationComponent.h"`
- **Category:** Chaos Vehicles, Cloth & Physics Control
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPhysicalAnimationComponent/

## Overview

UPhysicalAnimationComponent is the older, simpler cousin of UPhysicsControlComponent. You point it at a skeletal mesh, choose which bones simulate physics, and give those bones physical animation settings (orientation and velocity strength, damping). Each frame it drives the physics bodies toward the animated pose, so a character can keep walking while its arms flop or react to hits. It is similar to enabling partial ragdoll with joint drives in Unity or Godot.

**When to use:** Use UPhysicalAnimationComponent for quick hit reactions and partial ragdolls on characters. Choose UPhysicsControlComponent when you need named control sets, world-space targets, or finer control over individual bodies.

## Key Properties

- `SkeletalMeshComponent` (`TObjectPtr<USkeletalMeshComponent>`): The mesh whose bodies are driven toward the animation.

## Core Functions

### SetSkeletalMeshComponent

```cpp
void SetSkeletalMeshComponent(USkeletalMeshComponent* InSkeletalMeshComponent)
```

Sets the skeletal mesh component that the physical animation drives.

- `InSkeletalMeshComponent (USkeletalMeshComponent*)`: Mesh with a physics asset.

**Blueprint node:** Set Skeletal Mesh Component

**Gotcha:** Call this before applying profiles or settings; otherwise there is nothing to drive.

```cpp
#include "PhysicsEngine/PhysicalAnimationComponent.h"

void AMyHero::BeginPlay()
{
    Super::BeginPlay();
    PhysicalAnimation->SetSkeletalMeshComponent(GetMesh());
}
```

### ApplyPhysicalAnimationProfileBelow

```cpp
void ApplyPhysicalAnimationProfileBelow(FName BodyName, FName ProfileName, bool bIncludeSelf = true, bool bClearNotFound = false)
```

Applies a physical animation profile (defined in the physics asset) to a bone and its children.

- `BodyName (FName)`: Root bone of the subtree.
- `ProfileName (FName)`: Physical animation profile name.
- `bIncludeSelf (bool)`: Also apply to BodyName itself.

**Blueprint node:** Apply Physical Animation Profile Below

**Gotcha:** The profile must exist in the physics asset, or nothing changes.

```cpp
void AMyHero::EnableUpperBodyPhysics()
{
    PhysicalAnimation->ApplyPhysicalAnimationProfileBelow(TEXT("spine_01"), TEXT("HitReact"));
    GetMesh()->SetAllBodiesBelowSimulatePhysics(TEXT("spine_01"), true, true);
}
```

### ApplyPhysicalAnimationSettingsBelow

```cpp
void ApplyPhysicalAnimationSettingsBelow(FName BodyName, const FPhysicalAnimationData& PhysicalAnimationData, bool bIncludeSelf = true)
```

Applies explicit strength and damping settings to a bone and its children.

- `BodyName (FName)`: Root bone of the subtree.
- `PhysicalAnimationData (const FPhysicalAnimationData&)`: Orientation and velocity drive strengths.

**Blueprint node:** Apply Physical Animation Settings Below

**Gotcha:** Very high strengths make the body snap rigidly to animation; low strengths make it floppy.

```cpp
FPhysicalAnimationData Data;
Data.bIsLocalSimulation = false;
Data.OrientationStrength = 1000.f;
Data.AngularVelocityStrength = 100.f;
Data.PositionStrength = 1000.f;
Data.VelocityStrength = 100.f;
PhysicalAnimation->ApplyPhysicalAnimationSettingsBelow(TEXT("neck_01"), Data);
```
