# UControlRig — Unreal Engine 5.9 Class Reference

> Procedural skeletal rigging and runtime IK graph executed by RigVM for foot locking, look-at aim, cloth-free secondary motion, and Sequencer animation.

- **Module:** `ControlRig` (`PublicDependencyModuleNames.Add("ControlRig");`)
- **Include:** `#include "ControlRig.h"`
- **Category:** Motion Matching, IK & Animation Extras
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UControlRig/

## Overview

UControlRig evaluates a visual node graph over a skeletal hierarchy (bones, controls, nulls, and curves) inside Unreal's high-performance RigVM. In gameplay, it runs directly inside Animation Blueprints to adjust feet onto uneven slopes, aim weapons, or drive mechanical pistons—and in Sequencer, it lets animators keyframe characters directly in-engine.

**When to use:** Use UControlRig for procedural runtime bone manipulation (slope-aligned feet, aim offsets, vehicle suspension, facial rigs) or in-engine Sequencer keyframe rigging.

## Key Properties

- `ExecutionType` (`ERigExecutionType`): Indicates whether this rig is running in Runtime gameplay mode or Editing mode.
- `DynamicHierarchy` (`TObjectPtr<URigHierarchy>`): Live hierarchy of bones, controls, and curves evaluated by the RigVM graph.

## Key Lifecycle Events

- `Initialize()`: Initializes the RigVM memory, hierarchy, and initial bone transforms.
- `Execute()`: Runs the Forward Solve or Backward Solve graph for the current frame.

## Core Functions

### GetHierarchy

```cpp
URigHierarchy* GetHierarchy()
```

Returns the rig's live URigHierarchy containing all bones, controls, and curves.

**Blueprint node:** Get Hierarchy

**Gotcha:** Check that GetHierarchy() is non-null and initialized before querying control transforms.

```cpp
if (URigHierarchy* Hierarchy = ControlRig->GetHierarchy())
{
    const FRigElementKey HandCtrl(FName("hand_r_ctrl"), ERigElementType::Control);
    if (Hierarchy->Contains(HandCtrl))
    {
        const FTransform HandXf = Hierarchy->GetGlobalTransform(HandCtrl);
    }
}
```

### SetControlValue

```cpp
template<typename T> void SetControlValue(const FName& InName, T InValue, bool bNotify = true, const FRigControlModifiedContext& Context = FRigControlModifiedContext(), bool bSetupUndo = false)
```

Sets a Control Rig control's value (float, FVector, FRotator, FTransform, or bool) from C++.

- `InName`: Name of the control in the Control Rig hierarchy.
- `InValue`: New typed value matching the control's type.
- `bNotify`: Whether to broadcast control-modified notifications.

**Blueprint node:** Set Control Transform / Float / Vector

**Gotcha:** The template type T must match the control's declared RigControlType (e.g., FTransform for Transform controls), otherwise the write is ignored.

```cpp
ControlRig->SetControlValue<FVector>(FName("LookAtTarget_Ctrl"), TargetWorldPos);
```

### FindControl

```cpp
FRigControlElement* FindControl(const FName& InName)
```

Looks up a named control element inside the Control Rig hierarchy.

- `InName`: Name of the control to locate.

**Blueprint node:** N/A (C++ lookup)

**Gotcha:** Cache the FRigElementKey or check for nullptr; hierarchy edits invalidate raw element pointers.

```cpp
if (FRigControlElement* BrowCtrl = ControlRig->FindControl(FName("CTRL_BrowRaise")))
{
    ControlRig->SetControlValue<float>(BrowCtrl->GetFName(), 0.75f);
}
```

### Execute

```cpp
virtual bool Execute(const FName& InEventName = NAME_None)
```

Evaluates a specific RigVM event (typically ForwardsSolve) on the Control Rig.

- `InEventName`: Event name to run (defaults to Forward Solve when NAME_None).

**Blueprint node:** Execute

**Gotcha:** When used inside an Animation Blueprint Control Rig node, the AnimGraph calls Execute automatically—only call Execute manually for standalone UControlRig instances.

```cpp
ControlRig->SetDeltaTime(DeltaTime);
ControlRig->Execute(FRigUnit_BeginExecution::EventName);
```
