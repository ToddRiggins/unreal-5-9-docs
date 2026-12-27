# UPhysicsConstraintComponent — Unreal Engine 5.9 Class Reference

> Physically joins two rigid-body components (or one component to the world) using hinges, ball-and-socket joints, sliders, or breakable springs.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "PhysicsEngine/PhysicsConstraintComponent.h"`
- **Category:** Physics & Chaos
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPhysicsConstraintComponent/

## Overview

UPhysicsConstraintComponent is Unreal's Chaos joint component. Attach it to an actor to build swinging doors, rope bridges, crane cables, ragdoll tethers, or destructible hinges. You configure linear limits (X/Y/Z locked, limited, or free), angular swing/twist cones, motorized drives, and break thresholds.

**When to use:** Use UPhysicsConstraintComponent whenever two simulating physics bodies need a physical joint or spring. For rigid non-simulating attachment (like a weapon in a hand socket), use AttachToComponent() instead.

## Key Properties

- `ComponentName1 / ComponentName2` (`FConstrainComponentPropName`): Names of the two primitive components joined by this constraint.
- `ConstraintInstance` (`FConstraintInstance`): Holds all linear/angular limits, motor targets, projection, and break force/torque settings.

## Key Lifecycle Events

- `OnConstraintBroken`: Multicast delegate broadcast when linear or angular impulse exceeds the break threshold.

## Core Functions

### SetConstrainedComponents

```cpp
void SetConstrainedComponents(UPrimitiveComponent* Component1, FName BoneName1, UPrimitiveComponent* Component2, FName BoneName2)
```

Binds two simulating primitive components (and optional skeletal bones) to this constraint at runtime.

- `Component1`: First body to constrain (can be nullptr to anchor Component2 to the world).
- `BoneName1`: Bone name if Component1 is a USkeletalMeshComponent; NAME_None otherwise.
- `Component2`: Second body to constrain.
- `BoneName2`: Bone name if Component2 is a USkeletalMeshComponent; NAME_None otherwise.

**Blueprint node:** Set Constrained Components

**Gotcha:** At least one of the two components must have Simulate Physics enabled, and both must be registered in the world before calling SetConstrainedComponents().

```cpp
ConstraintComp->SetConstrainedComponents(BeamMesh, NAME_None, SignMesh, NAME_None);
ConstraintComp->SetAngularSwing1Limit(ACM_Limited, 45.f);
ConstraintComp->SetAngularSwing2Limit(ACM_Locked, 0.f);
ConstraintComp->SetAngularTwistLimit(ACM_Locked, 0.f);
```

### BreakConstraint

```cpp
void BreakConstraint()
```

Immediately severs the joint so the two constrained bodies separate freely.

**Blueprint node:** Break Constraint

**Gotcha:** Breaking a constraint manually does not automatically fire OnConstraintBroken unless you trigger your own VFX/SFX alongside it.

```cpp
if (ConstraintComp && !ConstraintComp->IsBroken())
{
    ConstraintComp->BreakConstraint();
    UGameplayStatics::PlaySoundAtLocation(this, CableSnapSound, GetActorLocation());
}
```

### SetAngularOrientationDrive

```cpp
void SetAngularOrientationDrive(bool bEnableSwingDrive, bool bEnableTwistDrive)
```

Enables or disables the Chaos angular motor that rotates the joint toward its target orientation.

- `bEnableSwingDrive`: Enables motorized drive on Swing1 and Swing2 axes.
- `bEnableTwistDrive`: Enables motorized drive on the Twist axis.

**Blueprint node:** Set Angular Orientation Drive

**Gotcha:** Remember to call SetAngularDriveParams(PositionStrength, VelocityStrength, InForceLimit) as well, or the motor will have zero torque.

```cpp
ConstraintComp->SetAngularOrientationDrive(true, false);
ConstraintComp->SetAngularOrientationTarget(FRotator::ZeroRotator);
ConstraintComp->SetAngularDriveParams(400.f, 40.f, 0.f);
```

### SetLinearXLimit

```cpp
void SetLinearXLimit(ELinearConstraintMotion ConstraintType, float LimitSize)
```

Configures the linear motion freedom and travel distance (in cm) along the constraint's local X axis.

- `ConstraintType`: LCM_Locked, LCM_Limited, or LCM_Free.
- `LimitSize`: Maximum travel distance in cm when ConstraintType is LCM_Limited.

**Blueprint node:** Set Linear X Limit

**Gotcha:** Linear limits operate in the constraint component's local space — rotate the constraint component to align its X axis with your piston or drawer.

```cpp
ConstraintComp->SetLinearXLimit(LCM_Limited, 120.f);
ConstraintComp->SetLinearYLimit(LCM_Locked, 0.f);
ConstraintComp->SetLinearZLimit(LCM_Locked, 0.f);
```
