# UNiagaraSystem — Unreal Engine 5.9 Class Reference

> Reusable Niagara VFX asset combining one or more particle/ribbon/mesh emitters, GPU compute scripts, and User Parameters.

- **Module:** `Niagara` (`PublicDependencyModuleNames.Add("Niagara");`)
- **Include:** `#include "NiagaraSystem.h"`
- **Category:** Audio & VFX
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UNiagaraSystem/

## Overview

UNiagaraSystem is the data asset artists author in the Niagara Editor. Gameplay classes hold UPROPERTY references to UNiagaraSystem* (or TSoftObjectPtr<UNiagaraSystem> for async loading) and pass them to UNiagaraFunctionLibrary::SpawnSystemAtLocation() or assign them to a UNiagaraComponent.

**When to use:** Use UPROPERTY(EditDefaultsOnly) TObjectPtr<UNiagaraSystem> on weapons, abilities, and surface impact tables to let VFX artists plug in particle effects without touching C++.

## Key Properties

- `EffectType` (`TObjectPtr<UNiagaraEffectType>`): Scalability, culling distance, and performance budget profile for this VFX.
- `WarmupTime` (`float`): Seconds to pre-simulate the effect before its first visible frame (e.g. so waterfalls or smoke start full).

## Core Functions

### IsValid / IsReadyToRun

```cpp
bool IsReadyToRun() const
```

Checks whether the Niagara System's scripts and GPU shaders have finished compiling and are ready to simulate.

**Blueprint node:** Asset Validation

**Gotcha:** Use IsValid() to check that the asset has compiled emitters before spawning in automated tests.

```cpp
if (ExplosionVFX && ExplosionVFX->IsReadyToRun())
{
    UNiagaraFunctionLibrary::SpawnSystemAtLocation(this, ExplosionVFX, GetActorLocation());
}
```

### IsLooping

```cpp
bool IsLooping() const
```

Returns true if any emitter inside the Niagara System loops indefinitely.

**Blueprint node:** Is Looping

**Gotcha:** Never spawn a looping UNiagaraSystem with bAutoDestroy = true without saving the returned UNiagaraComponent* so you can Deactivate() it later.

```cpp
ensureMsgf(!ImpactVFX->IsLooping(), TEXT("ImpactVFX %s should not loop infinitely!"), *ImpactVFX->GetName());
```

### GetWarmupTime

```cpp
float GetWarmupTime() const
```

Returns the authored warmup duration in seconds.

**Blueprint node:** Warmup Time

**Gotcha:** Large warmup times run synchronously on spawn — keep them short (under 1–2s) on frequently spawned gameplay effects.

```cpp
const float Warmup = SmokeSystem->GetWarmupTime();
```

### GetEffectType

```cpp
UNiagaraEffectType* GetEffectType() const
```

Returns the assigned UNiagaraEffectType controlling scalability budgets and distance culling.

**Blueprint node:** Get Effect Type

**Gotcha:** Assigning an EffectType to every combat VFX is one of the easiest wins for keeping GPU frame times stable in busy scenes.

```cpp
if (ExplosionVFX && !ExplosionVFX->GetEffectType())
{
    UE_LOG(LogTemp, Warning, TEXT("%s has no UNiagaraEffectType assigned"), *ExplosionVFX->GetName());
}
```
