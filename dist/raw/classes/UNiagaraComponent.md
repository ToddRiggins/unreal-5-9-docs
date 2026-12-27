# UNiagaraComponent — Unreal Engine 5.9 Class Reference

> Live runtime component that simulates a UNiagaraSystem VFX asset and accepts real-time User Parameters from gameplay code.

- **Module:** `Niagara` (`PublicDependencyModuleNames.Add("Niagara");`)
- **Include:** `#include "NiagaraComponent.h"`
- **Category:** Audio & VFX
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UNiagaraComponent/

## Overview

UNiagaraComponent is the component attached to an Actor (or returned by UNiagaraFunctionLibrary::SpawnSystemAtLocation) that actually runs a Niagara particle/ribbon/fluid simulation. You use it to activate/deactivate effects, swap assets, and push live gameplay values (beam end points, element colors, thrust intensity) into Niagara User Parameters.

**When to use:** Add a UNiagaraComponent directly to Actors with persistent or reusable VFX (thrusters, torches, aura shields, laser beams). For one-shot bursts (muzzle flashes, hit sparks), spawn via UNiagaraFunctionLibrary with pooling enabled.

## Key Properties

- `Asset` (`TObjectPtr<UNiagaraSystem>`): The UNiagaraSystem template being simulated.
- `bAutoActivate` (`uint8`): Starts simulating automatically on spawn when true.
- `OnSystemFinished` (`FOnNiagaraSystemFinished`): Delegate broadcast once all emitters finish and all particles die.

## Key Lifecycle Events

- `Activate(bool bReset) / Deactivate()`: Starts/restarts emission or stops spawning new particles while letting existing ones fade out naturally.

## Core Functions

### Activate / Deactivate

```cpp
virtual void Activate(bool bReset = false) override
```

Starts (or resets and restarts) particle emission. Deactivate() stops spawning new particles while letting live particles finish their lifetime naturally.

- `bReset`: When true, resets the simulation immediately before emitting again.

**Blueprint node:** Activate / Deactivate

**Gotcha:** Prefer Deactivate() over DeactivateImmediate() so smoke trails and sparks fade out cleanly instead of popping out of existence.

```cpp
void AMyCharacter::SetJetpackActive(bool bBoosting)
{
    if (!ThrusterVFX) return;
    if (bBoosting) { ThrusterVFX->Activate(false); }
    else { ThrusterVFX->Deactivate(); }
}
```

### SetVariableFloat / SetVariableVec3

```cpp
void SetVariableVec3(FName InVariableName, FVector InValue)
```

Writes a float, integer, bool, or 3D vector into a User Parameter exposed on the Niagara System (for example, updating a laser beam's end position every frame).

- `InVariableName`: Exact User Parameter name (e.g. "User.BeamEnd" or "BeamEnd").
- `InValue`: New FVector or float value pushed to the simulation.

**Blueprint node:** Set Niagara Variable (Float / Vector3)

**Gotcha:** In UE 5.9, UNiagaraComponent accepts both "BeamEnd" and "User.BeamEnd", but matching the exact exposed parameter name in the Niagara System keeps everything clear.

```cpp
if (BeamVFX && BeamVFX->IsActive())
{
    BeamVFX->SetVariableVec3(FName("User.BeamEnd"), HitResult.ImpactPoint);
    BeamVFX->SetVariableFloat(FName("User.Intensity"), ChargeAlpha);
}
```

### SetVariableLinearColor

```cpp
void SetVariableLinearColor(FName InVariableName, const FLinearColor& InValue)
```

Updates a LinearColor User Parameter on the Niagara System at runtime (ideal for team colors or elemental damage tints).

- `InVariableName`: Name of the LinearColor User Parameter.
- `InValue`: Linear RGBA color (values > 1.0 drive HDR emissive bloom).

**Blueprint node:** Set Niagara Variable (LinearColor)

**Gotcha:** HDR colors (e.g. R=4.0, G=0.5, B=0.1) work great with Lumen and bloom for glowing magic or plasma effects.

```cpp
AuraVFX->SetVariableLinearColor(FName("User.AuraColor"), FLinearColor(0.2f, 2.5f, 4.0f, 1.f));
```

### SetAsset

```cpp
void SetAsset(UNiagaraSystem* InAsset, bool bResetExistingOverrideParameters = true)
```

Swaps the UNiagaraSystem simulated by this component at runtime.

- `InAsset`: New UNiagaraSystem asset to assign.
- `bResetExistingOverrideParameters`: True to clear previous User Parameter overrides.

**Blueprint node:** Set Asset

**Gotcha:** Call Activate(true) after SetAsset() if the component had already finished or deactivated.

```cpp
TrailVFX->SetAsset(FireTrailSystem, true);
TrailVFX->Activate(true);
```
