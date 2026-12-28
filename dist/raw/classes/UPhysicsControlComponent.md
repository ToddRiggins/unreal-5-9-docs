# UPhysicsControlComponent — Unreal Engine 5.9 Class Reference

> Drives skeletal mesh bodies with spring-like physics controls so characters can be partly animated and partly simulated (active ragdolls, hit reactions).

- **Module:** `PhysicsControl` (`PublicDependencyModuleNames.Add("PhysicsControl");`)
- **Include:** `#include "PhysicsControlComponent.h"`
- **Category:** Chaos Vehicles, Cloth & Physics Control
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPhysicsControlComponent/

## Overview

UPhysicsControlComponent creates controls between physics bodies. A control behaves like a configurable spring drive (similar to the drive on a Unity ConfigurableJoint, or a Godot Generic6DOFJoint3D with springs) that pulls a body toward a target transform or toward the animated pose. It also manages body modifiers, which switch bodies between simulated, kinematic, and static. This lets a character blend animation with physics: strong controls hold the pose, weaker controls let hits knock limbs around.

**When to use:** Enable the Physics Control plugin and add the component to a character that has a physics asset. Use it for active ragdolls, physical animation, grabbing, and procedural reactions. For the older, simpler per-bone blend, see UPhysicalAnimationComponent.

## Key Properties

- `PhysicsControlAsset` (`TSoftObjectPtr<UPhysicsControlAsset>`): Optional asset that defines controls and modifiers to create automatically.
- `bShowDebugVisualization` (`bool`): Draws controls and targets for debugging.

## Core Functions

### CreateControlsAndBodyModifiersFromLimbBones

```cpp
void CreateControlsAndBodyModifiersFromLimbBones(FPhysicsControlNames& AllWorldSpaceControls, TMap<FName, FPhysicsControlNames>& LimbWorldSpaceControls, FPhysicsControlNames& AllParentSpaceControls, TMap<FName, FPhysicsControlNames>& LimbParentSpaceControls, FPhysicsControlNames& AllBodyModifiers, TMap<FName, FPhysicsControlNames>& LimbBodyModifiers, USkeletalMeshComponent* SkeletalMeshComponent, const TArray<FPhysicsControlLimbSetupData>& LimbSetupData, ...)
```

Creates world-space and parent-space controls plus body modifiers for each limb (arms, legs, spine, head) of a skeletal mesh.

- `LimbSetupData (const TArray<FPhysicsControlLimbSetupData>&)`: Limbs to set up, each with a name and start bone.
- `SkeletalMeshComponent (USkeletalMeshComponent*)`: Mesh whose physics asset supplies the bodies.
- `WorldSpaceControls / ParentSpaceControls / BodyModifiers`: Default settings applied to the created controls and modifiers.

**Blueprint node:** Create Controls And Body Modifiers From Limb Bones

**Gotcha:** The mesh needs a physics asset with bodies for the limb bones. Output parameters receive the generated control names grouped by limb.

```cpp
#include "PhysicsControlComponent.h"

void AMyHero::SetupArmControls(UPhysicsControlComponent* Control, USkeletalMeshComponent* Mesh)
{
    FPhysicsControlNames AllWorld, AllParent, AllModifiers;
    TMap<FName, FPhysicsControlNames> LimbWorld, LimbParent, LimbModifiers;

    TArray<FPhysicsControlLimbSetupData> Limbs;
    FPhysicsControlLimbSetupData LeftArm;
    LeftArm.LimbName = TEXT("LeftArm");
    LeftArm.StartBone = TEXT("upperarm_l");
    Limbs.Add(LeftArm);

    Control->CreateControlsAndBodyModifiersFromLimbBones(
        AllWorld, LimbWorld, AllParent, LimbParent, AllModifiers, LimbModifiers,
        Mesh, Limbs,
        FPhysicsControlData(), FPhysicsControlData(), FPhysicsControlModifierData());
}
```

### SetControlDatasInSet

```cpp
bool SetControlDatasInSet(const FName SetName, const FPhysicsControlData& ControlData, const bool bEnableControl = true)
```

Changes the strength and damping of every control in a named set, such as all parent-space controls.

- `SetName (const FName)`: Set name, for example ParentSpace or WorldSpace.
- `ControlData (const FPhysicsControlData&)`: Strength, damping, and related settings.
- `bEnableControl (bool)`: Enable the controls while applying the data.

**Blueprint node:** Set Control Datas In Set

**Gotcha:** Lower strength lets physics take over (a loose ragdoll); higher strength follows the animation closely.

```cpp
void LoosenArms(UPhysicsControlComponent* Control)
{
    FPhysicsControlData Loose;
    Loose.LinearStrength = 5.f;
    Loose.AngularStrength = 5.f;
    Control->SetControlDatasInSet(TEXT("ParentSpace"), Loose);
}
```

### SetBodyModifiersInSetMovementType

```cpp
void SetBodyModifiersInSetMovementType(const FName SetName, EPhysicsMovementType MovementType)
```

Switches every body in a modifier set between simulated, kinematic, and static.

- `SetName (const FName)`: Body modifier set name.
- `MovementType (EPhysicsMovementType)`: Simulated, kinematic, or static.

**Blueprint node:** Set Body Modifiers In Set Movement Type

**Gotcha:** Bodies must be simulated for controls to move them physically; kinematic bodies just follow animation.

```cpp
void EnableRagdollBodies(UPhysicsControlComponent* Control)
{
    Control->SetBodyModifiersInSetMovementType(TEXT("All"), EPhysicsMovementType::Simulated);
}
```
