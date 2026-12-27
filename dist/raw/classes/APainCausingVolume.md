# APainCausingVolume — Unreal Engine 5.9 Class Reference

> Ready-to-use environmental hazard volume that deals periodic typed damage to actors inside it—ideal for lava pits, acid pools, poison gas, and electric floors.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "GameFramework/PainCausingVolume.h"`
- **Category:** Match Flow, Volumes, Cameras & Platforms
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/APainCausingVolume/

## Overview

APainCausingVolume builds on APhysicsVolume by adding an automatic server-side damage timer. Configure DamagePerSec, PainInterval, DamageType, and bEntryPain in the Details panel, and any damageable actor inside takes periodic damage automatically—complete with optional bPainCausing toggles for trap switches.

**When to use:** Place APainCausingVolume in levels for lava, acid, radiation zones, fire pits, or electrified floors that can be toggled on/off by switches.

## Key Properties

- `bPainCausing` (`uint32`): Master switch enabling or disabling damage dealing (toggleable at runtime for traps).
- `DamagePerSec` (`float`): Damage dealt per second to overlapping actors (scaled by PainInterval).
- `DamageType` (`TSubclassOf<UDamageType>`): UDamageType subclass passed into TakeDamage (e.g. UFireDamageType).
- `PainInterval` (`float`): Seconds between periodic damage ticks (default 1.0s).

## Key Lifecycle Events

- `CausePainTo(AActor* Other)`: Deals one tick of DamagePerSec * PainInterval damage to Other.
- `PainTimer()`: Repeating server timer applying pain to every overlapping actor.

## Core Functions

### CausePainTo

```cpp
virtual void CausePainTo(AActor* Other)
```

Applies one interval of typed damage to an actor inside the volume; override to apply a GAS GameplayEffect instead of legacy TakeDamage.

- `Other`: Overlapping actor receiving hazard damage.

**Blueprint node:** N/A (C++ override for GAS integration)

**Gotcha:** Override CausePainTo() in a small project subclass if your game uses GAS GameplayEffects for damage so lava and acid trigger hit-reacts and shields properly.

```cpp
void AMyHazardVolume::CausePainTo(AActor* Other)
{
    if (UAbilitySystemComponent* ASC = UAbilitySystemBlueprintLibrary::GetAbilitySystemComponent(Other))
    {
        FGameplayEffectContextHandle Ctx = ASC->MakeEffectContext();
        Ctx.AddSourceObject(this);
        ASC->ApplyGameplayEffectToSelf(HazardEffectClass.GetDefaultObject(), 1.0f, Ctx);
    }
}
```

### ActorEnteredVolume

```cpp
virtual void ActorEnteredVolume(AActor* Other) override
```

Deals immediate entry pain when bEntryPain is true and starts the repeating PainTimer on the server.

- `Other`: Actor entering the hazard.

**Blueprint node:** Event Actor Entered Volume

**Gotcha:** Set bEntryPain = true for instant-punish hazards like spikes or lava so players cannot bunny-hop across them between 1-second PainInterval ticks.

```cpp
LavaVolume->bPainCausing = true;
LavaVolume->bEntryPain = true;
LavaVolume->DamagePerSec = 40.0f;
LavaVolume->PainInterval = 0.5f;
LavaVolume->DamageType = UFireDamageType::StaticClass();
```

### PainTimer

```cpp
virtual void PainTimer()
```

Periodic server callback that iterates overlapping actors and calls CausePainTo() on each.

**Blueprint node:** Internal repeating timer

**Gotcha:** PainTimer automatically clears itself when no actors remain inside the volume, so idle hazard volumes cost zero CPU.

```cpp
void AElectricTrapSwitch::ToggleTrap(bool bActive)
{
    if (ElectricVolume)
    {
        ElectricVolume->bPainCausing = bActive;
    }
}
```

### Reset

```cpp
virtual void Reset() override
```

Restores bPainCausing to its initial level-load value (BACKUP_bPainCausing) when a round resets.

**Blueprint node:** Reset

**Gotcha:** Call Reset() during round restarts so traps that players disabled in Round 1 re-arm cleanly in Round 2.

```cpp
for (TActorIterator<APainCausingVolume> It(GetWorld()); It; ++It)
{
    It->Reset();
}
```
