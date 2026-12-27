# UAttributeSet — Unreal Engine 5.9 Class Reference

> Container for replicated gameplay stats (Health, MaxHealth, Stamina, AttackPower) modified by Gameplay Effects.

- **Module:** `GameplayAbilities` (`PublicDependencyModuleNames.Add("GameplayAbilities");`)
- **Include:** `#include "AttributeSet.h"`
- **Category:** GAS & Gameplay Tags
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAttributeSet/

## Overview

UAttributeSet declares FGameplayAttributeData properties (each holding both a BaseValue and a CurrentValue) and intercepts every change via PreAttributeChange() and PostGameplayEffectExecute() so you can clamp Health between 0 and MaxHealth, convert incoming Damage meta-attributes into HP loss, and broadcast death events.

**When to use:** Subclass UAttributeSet to define your game's numeric stats (Health, Shield, Mana, MoveSpeed, CritChance). Attach one or more AttributeSets as subobjects on the same Actor that owns your UAbilitySystemComponent.

## Key Properties

- `FGameplayAttributeData` (`struct`): Stores BaseValue (permanent) and CurrentValue (after temporary buffs/debuffs).

## Key Lifecycle Events

- `PreAttributeChange(const FGameplayAttribute& Attribute, float& NewValue)`: Runs right before CurrentValue changes — ideal for clamping.
- `PostGameplayEffectExecute(const FGameplayEffectModCallbackData& Data)`: Runs on the server after an Instant/Periodic GE modifies BaseValue — ideal for processing incoming Damage and triggering death.

## Core Functions

### PreAttributeChange

```cpp
virtual void PreAttributeChange(const FGameplayAttribute& Attribute, float& NewValue) override
```

Clamps an attribute's CurrentValue before it is applied (for example, keeping Health within [0, GetMaxHealth()]).

- `Attribute`: The FGameplayAttribute about to change.
- `NewValue`: In/out reference you can clamp directly.

**Blueprint node:** C++ Override

**Gotcha:** PreAttributeChange only clamps CurrentValue — also clamp BaseValue inside PostGameplayEffectExecute() so Instant effects cannot push BaseValue below 0.

```cpp
void UMyAttributeSet::PreAttributeChange(const FGameplayAttribute& Attribute, float& NewValue)
{
    Super::PreAttributeChange(Attribute, NewValue);
    if (Attribute == GetHealthAttribute())
    {
        NewValue = FMath::Clamp(NewValue, 0.f, GetMaxHealth());
    }
}
```

### PostGameplayEffectExecute

```cpp
virtual void PostGameplayEffectExecute(const struct FGameplayEffectModCallbackData& Data) override
```

Server-side hook called after an Instant or Periodic Gameplay Effect mutates an attribute's BaseValue. Standard place to consume a Damage meta-attribute and handle death.

- `Data`: Contains EvaluatedData.Attribute, EvaluatedData.Magnitude, EffectSpec, and Target ASC.

**Blueprint node:** C++ Override

**Gotcha:** Only fires for Instant and Periodic Gameplay Effects (not Duration/Infinite modifiers).

```cpp
void UMyAttributeSet::PostGameplayEffectExecute(const FGameplayEffectModCallbackData& Data)
{
    Super::PostGameplayEffectExecute(Data);
    if (Data.EvaluatedData.Attribute == GetIncomingDamageAttribute())
    {
        const float LocalDamage = GetIncomingDamage();
        SetIncomingDamage(0.f);
        if (LocalDamage > 0.f)
        {
            SetHealth(FMath::Clamp(GetHealth() - LocalDamage, 0.f, GetMaxHealth()));
        }
    }
}
```

### ATTRIBUTE_ACCESSORS (Standard Macro Pattern)

```cpp
GAMEPLAYATTRIBUTE_PROPERTY_GETTER / VALUE_GETTER / VALUE_SETTER / VALUE_INITTER
```

Generates GetHealthAttribute(), GetHealth(), SetHealth(), and InitHealth() cleanly for each FGameplayAttributeData property.

- `ClassName`: Your UAttributeSet subclass name.
- `PropertyName`: Exact UPROPERTY name of the FGameplayAttributeData field.

**Blueprint node:** C++ Header Macro

**Gotcha:** Define the 4-line ATTRIBUTE_ACCESSORS macro once in your AttributeSet header so every stat gets identical, typo-proof accessors.

```cpp
#define ATTRIBUTE_ACCESSORS(ClassName, PropertyName)     GAMEPLAYATTRIBUTE_PROPERTY_GETTER(ClassName, PropertyName)     GAMEPLAYATTRIBUTE_VALUE_GETTER(PropertyName)     GAMEPLAYATTRIBUTE_VALUE_SETTER(PropertyName)     GAMEPLAYATTRIBUTE_VALUE_INITTER(PropertyName)

UPROPERTY(BlueprintReadOnly, ReplicatedUsing = OnRep_Health)
FGameplayAttributeData Health;
ATTRIBUTE_ACCESSORS(UMyAttributeSet, Health)
```

### GAMEPLAYATTRIBUTE_REPNOTIFY

```cpp
GAMEPLAYATTRIBUTE_REPNOTIFY(ClassName, PropertyName, OldValue)
```

Standard macro called inside OnRep_* callbacks so GAS's client prediction system reconciles replicated attribute updates properly.

- `ClassName`: Your UAttributeSet subclass.
- `PropertyName`: Replicated attribute name.
- `OldValue`: const FGameplayAttributeData& parameter passed to OnRep_*.

**Blueprint node:** C++ Replication Callback

**Gotcha:** Use COND_None + REPNOTIFY_Always in DOREPLIFETIME_CONDITION_NOTIFY so clients always reconcile predicted attribute changes even when values match.

```cpp
void UMyAttributeSet::OnRep_Health(const FGameplayAttributeData& OldHealth)
{
    GAMEPLAYATTRIBUTE_REPNOTIFY(UMyAttributeSet, Health, OldHealth);
}
```
