# FGameplayEffectContextHandle — Unreal Engine 5.9 Class Reference

> Polymorphic smart wrapper around FGameplayEffectContext that carries who caused an effect, what weapon hit, and the exact FHitResult across the network.

- **Module:** `GameplayAbilities` (`PublicDependencyModuleNames.Add("GameplayAbilities");`)
- **Include:** `#include "GameplayEffectTypes.h"`
- **Category:** Combat, Damage & GAS Execution
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FGameplayEffectContextHandle/

## Overview

Every GameplayEffectSpec and GameplayCue carries an FGameplayEffectContextHandle. Under the hood it wraps a shared pointer to FGameplayEffectContext (or your game's custom subclass with fields like bIsCriticalHit or bIsBlockedHit), supporting polymorphic net serialization without slicing.

**When to use:** Use FGameplayEffectContextHandle whenever you construct GameplayEffectSpecs, attach a line-trace FHitResult, or inspect the instigator and weapon inside a GameplayEffectExecutionCalculation.

## Key Properties

- `Data` (`TSharedPtr<FGameplayEffectContext>`): Polymorphic shared pointer to the underlying context data.

## Key Lifecycle Events

- `ASC->MakeEffectContext()`: Allocates the project's configured FGameplayEffectContext subclass via UAbilitySystemGlobals.

## Core Functions

### IsValid

```cpp
bool IsValid() const
```

Returns true if the handle points to a valid allocated FGameplayEffectContext.

**Blueprint node:** Is Valid (EffectContextHandle)

**Gotcha:** Always check IsValid() before calling Get() or dereferencing the underlying context pointer.

```cpp
FGameplayEffectContextHandle Context = ASC->MakeEffectContext();
if (Context.IsValid())
{
    Context.AddSourceObject(this);
}
```

### AddHitResult

```cpp
void AddHitResult(const FHitResult& InHitResult, bool bReset = false)
```

Stores a physics trace FHitResult inside the context so damage calculations and GameplayCues know the exact impact point, bone, and surface normal.

- `InHitResult`: Hit result from a line trace, sweep, or projectile impact.
- `bReset`: If true, replaces any previously stored hit result.

**Blueprint node:** Effect Context Add Hit Result

**Gotcha:** Only one FHitResult is stored per context; pass bReset = true if reusing a context across multiple hits.

```cpp
FGameplayEffectContextHandle Context = SourceASC->MakeEffectContext();
Context.AddSourceObject(WeaponActor);
Context.AddHitResult(TraceHit, true);
FGameplayEffectSpecHandle Spec = SourceASC->MakeOutgoingSpec(DamageEffectClass, 1.0f, Context);
SourceASC->ApplyGameplayEffectSpecToTarget(*Spec.Data.Get(), TargetASC);
```

### GetHitResult

```cpp
const FHitResult* GetHitResult() const
```

Retrieves the stored FHitResult pointer for checking headshots (BoneName), impact normals, or physical materials.

**Blueprint node:** Effect Context Get Hit Result

**Gotcha:** Returns nullptr if no hit result was added; always check the pointer before reading BoneName or ImpactPoint.

```cpp
if (const FHitResult* Hit = EffectContext.GetHitResult())
{
    if (Hit->BoneName == FName("head"))
    {
        FinalDamage *= 2.0f;
    }
}
```

### GetInstigator

```cpp
AActor* GetInstigator() const
```

Returns the owning actor responsible for the effect (such as the PlayerState or Character that fired the projectile).

**Blueprint node:** Effect Context Get Instigator

**Gotcha:** GetInstigator() returns the GAS owner actor (often APlayerState), while GetEffectCauser() returns the physical actor (such as the projectile or character).

```cpp
const FGameplayEffectContextHandle& Context = Data.EffectSpec.GetContext();
AActor* KillerActor = Context.GetOriginalInstigator();
AActor* WeaponOrProjectile = Context.GetEffectCauser();
```
