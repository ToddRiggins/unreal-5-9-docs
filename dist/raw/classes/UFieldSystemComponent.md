# UFieldSystemComponent — Unreal Engine 5.9 Class Reference

> Evaluates Chaos Field Systems — spatial force, strain, anchor, and sleep/disable volumes that control Chaos Destruction and rigid bodies at scale.

- **Module:** `FieldSystemEngine` (`PublicDependencyModuleNames.Add("FieldSystemEngine");`)
- **Include:** `#include "Field/FieldSystemComponent.h"`
- **Category:** Physics & Chaos
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UFieldSystemComponent/

## Overview

UFieldSystemComponent is the engine behind Chaos Master Fields (FS_MasterField) and Anchor Fields. Instead of pushing one actor at a time, you attach field nodes (radial falloff, culling, strain, linear velocity, dynamic state) and apply them as transient bursts or persistent world fields. Add "FieldSystemEngine" to Build.cs.

**When to use:** Use UFieldSystemComponent when you need precise control over Chaos Geometry Collections: anchoring building foundations so only the upper half shatters, applying localized strain spheres, or putting distant debris to sleep.

## Key Properties

- `FieldSystem` (`TObjectPtr<UFieldSystem>`): Optional Field System asset bound to this component.
- `bIsWorldField` (`bool`): When true, registers this field globally so Niagara and Materials can also sample it.
- `bIsChaosField` (`bool`): When true, pushes commands directly to the Chaos physics solver.

## Key Lifecycle Events

- `ResetFieldSystem()`: Clears all buffered persistent and construction commands from this field component.

## Core Functions

### ApplyPhysicsField

```cpp
void ApplyPhysicsField(bool Enabled, EFieldPhysicsType Target, UFieldSystemMetaData* MetaData, UFieldNodeBase* Field)
```

Executes a transient one-frame Chaos physics field command (such as ExternalClusterStrain or LinearVelocity) on the solver.

- `Enabled`: Whether this command is active.
- `Target`: Target Chaos attribute (e.g., Field_ExternalClusterStrain, Field_LinearForce, Field_DynamicState).
- `MetaData`: Optional filter metadata (e.g., UFieldSystemMetaDataFilter).
- `Field`: Root UFieldNodeBase evaluating the spatial value (e.g., URadialFalloff or URadialVector).

**Blueprint node:** Apply Physics Field

**Gotcha:** Transient fields execute for one physics step — ideal for explosions. For permanent anchors, use AddPersistentField() instead.

```cpp
URadialFalloff* StrainFalloff = NewObject<URadialFalloff>(this);
StrainFalloff->SetRadialFalloff(500000.f, 0.f, 1.f, 0.f, 350.f, GetActorLocation(), Field_Falloff_Linear);
FieldSystemComp->ApplyPhysicsField(true, EFieldPhysicsType::Field_ExternalClusterStrain, nullptr, StrainFalloff);
```

### AddPersistentField

```cpp
void AddPersistentField(bool Enabled, EFieldPhysicsType Target, UFieldSystemMetaData* MetaData, UFieldNodeBase* Field)
```

Registers a field command that stays active every physics tick (such as a continuous wind zone, kill box, or anchor field).

- `Enabled`: Whether the persistent field is active.
- `Target`: Target Chaos physics attribute.
- `MetaData`: Optional filter metadata.
- `Field`: Field node tree evaluated each physics tick.

**Blueprint node:** Add Persistent Field

**Gotcha:** Call RemovePersistentFields() when the hazard or anchor zone turns off so it doesn't keep evaluating unnecessarily.

```cpp
UUniformVector* Upwind = NewObject<UUniformVector>(this);
Upwind->SetUniformVector(2500.f, FVector::UpVector);
FieldSystemComp->AddPersistentField(true, EFieldPhysicsType::Field_LinearForce, nullptr, Upwind);
```

### ApplyRadialForce

```cpp
void ApplyRadialForce(bool Enabled, FVector Position, float Magnitude)
```

Convenience helper that fires a quick radial outward force from Position without manually building a node graph.

- `Enabled`: True to execute the force.
- `Position`: World-space center of the blast.
- `Magnitude`: Force strength in Chaos units.

**Blueprint node:** Apply Radial Force

**Gotcha:** For bounded blast radii, prefer ApplyPhysicsField() with a URadialFalloff + URadialVector culling node.

```cpp
FieldSystemComp->ApplyRadialForce(true, ImpactLocation, 1500.f);
```

### RemovePersistentFields

```cpp
void RemovePersistentFields()
```

Clears all persistent field commands previously added to this component.

**Blueprint node:** Remove Persistent Fields

**Gotcha:** Also unregister or destroy temporary spawned field actors after detonation so they do not accumulate in the level.

```cpp
FieldSystemComp->RemovePersistentFields();
```
