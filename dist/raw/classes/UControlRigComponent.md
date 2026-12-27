# UControlRigComponent — Unreal Engine 5.9 Class Reference

> Runtime component that drives procedural skeletal rigs, IK foot/hand placement, and mechanical assemblies directly in-game via Control Rig.

- **Module:** `ControlRig` (`PublicDependencyModuleNames.Add("ControlRig");`)
- **Include:** `#include "ControlRigComponent.h"`
- **Category:** Animation
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UControlRigComponent/

## Overview

UControlRigComponent lets you run a UControlRig asset directly on an Actor (add "ControlRig" to Build.cs) to drive procedural bones, robotic arms, look-at heads, or multi-mesh rigs from C++ or Blueprint without even needing a full Animation Blueprint.

**When to use:** Use UControlRigComponent for procedural mechanical rigs, doors/turrets/cranes with bones, or standalone Control Rig actors. For full character locomotion + IK foot/hand placement inside a character's AnimGraph, use the Control Rig node inside your Animation Blueprint.

## Key Properties

- `ControlRigClass` (`TSubclassOf<UControlRig>`): The Control Rig Blueprint class to instantiate and evaluate.
- `bResetTransformBeforeTick` (`bool`): Resets bone transforms to initial pose before each Control Rig solve.
- `OnPostForwardsSolveDelegate` (`FControlRigComponentDelegate`): Fires right after the Control Rig finishes its Forward Solve pass.

## Key Lifecycle Events

- `OnPreForwardsSolveDelegate`: Bind here to push dynamic gameplay targets (like look-at locations or IK hand targets) into controls right before solving.

## Core Functions

### SetControlTransform

```cpp
void SetControlTransform(FName ControlName, FTransform Value, EControlRigComponentSpace Space = EControlRigComponentSpace::RigSpace)
```

Sets the position, rotation, and scale of a named Transform Control on the rig in WorldSpace, ComponentSpace, RigSpace, or LocalSpace.

- `ControlName`: Exact FName of the Control authored in the Control Rig hierarchy.
- `Value`: Target FTransform to assign.
- `Space`: Coordinate space of Value (WorldSpace is easiest when targeting another Actor).

**Blueprint node:** Set Control Transform

**Gotcha:** Passing EControlRigComponentSpace::WorldSpace lets you pass a world-space target transform directly without manual InverseTransform math.

```cpp
if (ControlRigComp && TargetActor)
{
    ControlRigComp->SetControlTransform(
        FName("Hand_IK_Ctrl"),
        TargetActor->GetActorTransform(),
        EControlRigComponentSpace::WorldSpace);
}
```

### GetControlTransform

```cpp
FTransform GetControlTransform(FName ControlName, EControlRigComponentSpace Space = EControlRigComponentSpace::RigSpace)
```

Reads the current transform of a Control in the requested coordinate space (e.g. to attach VFX or check muzzle alignment).

- `ControlName`: Name of the Control to read.
- `Space`: Desired output space (WorldSpace, RigSpace, LocalSpace).

**Blueprint node:** Get Control Transform

**Gotcha:** Read solved transforms after the forward solve (for example inside OnPostForwardsSolveDelegate) so they reflect the latest frame.

```cpp
const FTransform MuzzleWorld = ControlRigComp->GetControlTransform(FName("Muzzle_Ctrl"), EControlRigComponentSpace::WorldSpace);
```

### SetControlVector

```cpp
void SetControlVector(FName ControlName, FVector Value, EControlRigComponentSpace Space = EControlRigComponentSpace::RigSpace)
```

Drives a Vector/Position control (such as a LookAt target or Pole Vector) directly from gameplay code.

- `ControlName`: Name of the Vector control.
- `Value`: 3D vector value in the specified space.
- `Space`: Coordinate space (WorldSpace, ComponentSpace, RigSpace).

**Blueprint node:** Set Control Vector

**Gotcha:** Make sure the control type in the Control Rig asset is Position or Vector (not full Transform), otherwise use SetControlTransform.

```cpp
ControlRigComp->SetControlVector(FName("LookAt_Ctrl"), PlayerPawn->GetActorLocation(), EControlRigComponentSpace::WorldSpace);
```

### GetControlRig

```cpp
UControlRig* GetControlRig()
```

Returns the live UControlRig instance owned by this component for advanced inspection or hierarchy queries.

**Blueprint node:** Get Control Rig

**Gotcha:** Returns nullptr if ControlRigClass is unset or before initialization completes — always null-check.

```cpp
if (UControlRig* Rig = ControlRigComp->GetControlRig())
{
    UE_LOG(LogTemp, Log, TEXT("Active Control Rig: %s"), *Rig->GetName());
}
```
