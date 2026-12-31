# UAbilitySystemBlueprintLibrary — Unreal Engine 5.9 Class Reference

> Static helpers for finding ability systems, reading attributes, sending gameplay events, and creating effect and targeting data.

- **Module:** `GameplayAbilities` (`PublicDependencyModuleNames.Add("GameplayAbilities");`)
- **Include:** `#include "AbilitySystemBlueprintLibrary.h"`
- **Category:** Gameplay Abilities Attributes, Events & Effect Queries
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAbilitySystemBlueprintLibrary/

## Overview

UAbilitySystemBlueprintLibrary lets general gameplay code interact with the Gameplay Ability System without holding a direct reference to every component. A weapon pickup can send an event to whichever character overlaps it, an enemy health bar can read a target's attributes, and a trap can build an effect spec. Most functions are also available as Blueprint nodes.

**When to use:** Use this library when starting from a generic actor or when sharing logic between C++ and Blueprints. When you already have the UAbilitySystemComponent and need its full native API, call the component directly.

## Core Functions

### GetAbilitySystemComponent

```cpp
static UAbilitySystemComponent* GetAbilitySystemComponent(AActor* Actor)
```

Returns the ability system component associated with an actor, or nullptr if there is none.

- `Actor (AActor*)`: Actor to inspect.

**Blueprint node:** Get Ability System Component

```cpp
#include "AbilitySystemBlueprintLibrary.h"
#include "AbilitySystemComponent.h"

if (UAbilitySystemComponent* Abilities = UAbilitySystemBlueprintLibrary::GetAbilitySystemComponent(OtherActor))
{
    Abilities->ApplyGameplayEffectToSelf(BurningEffect, 1.f, Abilities->MakeEffectContext());
}
```

### SendGameplayEventToActor

```cpp
static void SendGameplayEventToActor(AActor* Actor, FGameplayTag EventTag, FGameplayEventData Payload)
```

Sends a gameplay event and its payload to an actor.

- `Actor (AActor*)`: Actor receiving the event.
- `EventTag (FGameplayTag)`: Gameplay event tag.
- `Payload (FGameplayEventData)`: Data carried by the event.

**Blueprint node:** Send Gameplay Event to Actor

```cpp
FGameplayEventData Payload;
Payload.Instigator = this;
Payload.OptionalObject = CollectedItem;
UAbilitySystemBlueprintLibrary::SendGameplayEventToActor(PlayerCharacter, PickupEventTag, Payload);
```

### GetFloatAttribute

```cpp
static float GetFloatAttribute(const AActor* Actor, FGameplayAttribute Attribute, bool& bSuccessfullyFoundAttribute)
```

Reads the current value of an actor's attribute.

- `Actor (const AActor*)`: Actor whose attribute is read.
- `Attribute (FGameplayAttribute)`: Attribute to read.
- `bSuccessfullyFoundAttribute (bool&)`: Set to whether the attribute was found.

**Blueprint node:** Get Float Attribute

**Gotcha:** Check bSuccessfullyFoundAttribute before displaying the value.

```cpp
bool bFound = false;
const float Health = UAbilitySystemBlueprintLibrary::GetFloatAttribute(
    Enemy, UHeroAttributes::GetHealthAttribute(), bFound);
if (bFound)
{
    SetEnemyHealthBar(Health);
}
```

### GetFloatAttributeBase

```cpp
static float GetFloatAttributeBase(const AActor* Actor, FGameplayAttribute Attribute, bool& bSuccessfullyFoundAttribute)
```

Reads the base value of an actor's attribute.

**Blueprint node:** Get Float Attribute Base

```cpp
bool bFound = false;
const float BaseArmor = UAbilitySystemBlueprintLibrary::GetFloatAttributeBase(
    Hero, UHeroAttributes::GetArmorAttribute(), bFound);
```

### MakeSpecHandleByClass

```cpp
static FGameplayEffectSpecHandle MakeSpecHandleByClass(TSubclassOf<UGameplayEffect> GameplayEffect, AActor* Instigator, AActor* EffectCauser, float Level = 1.0f)
```

Creates a gameplay effect spec from an effect class, recording the instigator and the actor causing the effect.

- `GameplayEffect`: Effect class to instantiate as a spec.
- `Instigator (AActor*)`: Actor responsible for the effect.
- `EffectCauser (AActor*)`: Physical actor causing the effect.
- `Level (float)`: Effect level; defaults to 1.

**Blueprint node:** Make Spec Handle by Class

```cpp
FGameplayEffectSpecHandle Spec = UAbilitySystemBlueprintLibrary::MakeSpecHandleByClass(
    ExplosionEffect, GrenadeThrower, Grenade, 2.f);
Spec = UAbilitySystemBlueprintLibrary::AssignSetByCallerMagnitude(Spec, TEXT("Damage"), 80.f);
```

### AssignSetByCallerMagnitude

```cpp
static FGameplayEffectSpecHandle AssignSetByCallerMagnitude(FGameplayEffectSpecHandle SpecHandle, FName DataName, float Magnitude)
```

Stores a named magnitude on an effect spec and returns the spec handle.

**Blueprint node:** Assign Set by Caller Magnitude

**Gotcha:** Use AssignTagSetByCallerMagnitude when the effect reads its value by gameplay tag.

```cpp
Spec = UAbilitySystemBlueprintLibrary::AssignSetByCallerMagnitude(
    Spec, TEXT("Healing"), PotionStrength);
```

### AbilityTargetDataFromHitResult

```cpp
static FGameplayAbilityTargetDataHandle AbilityTargetDataFromHitResult(const FHitResult& HitResult)
```

Wraps a hit result as ability target data.

**Blueprint node:** Ability Target Data from Hit Result

```cpp
FGameplayEventData Payload;
Payload.Instigator = this;
Payload.TargetData = UAbilitySystemBlueprintLibrary::AbilityTargetDataFromHitResult(Hit);
UAbilitySystemBlueprintLibrary::SendGameplayEventToActor(this, ShootEventTag, Payload);
```

### GetActiveGameplayEffectRemainingDuration

```cpp
static float GetActiveGameplayEffectRemainingDuration(UObject* WorldContextObject, FActiveGameplayEffectHandle ActiveHandle)
```

Returns the remaining duration of an active gameplay effect.

**Blueprint node:** Get Active Gameplay Effect Remaining Duration

```cpp
const float Remaining =
    UAbilitySystemBlueprintLibrary::GetActiveGameplayEffectRemainingDuration(this, ShieldHandle);
SetShieldTimer(Remaining);
```
