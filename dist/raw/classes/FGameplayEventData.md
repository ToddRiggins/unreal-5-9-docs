# FGameplayEventData — Unreal Engine 5.9 Class Reference

> Payload sent with a gameplay event to trigger or inform abilities, such as who hit whom and how hard.

- **Module:** `GameplayAbilities` (`PublicDependencyModuleNames.Add("GameplayAbilities");`)
- **Include:** `#include "Abilities/GameplayAbilityTypes.h"`
- **Category:** Gameplay Abilities Attributes, Events & Effect Queries
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FGameplayEventData/

## Overview

FGameplayEventData carries information about a gameplay event. A pickup can send an event to a character, a sword hit can identify the attacker and target, and an animation can pass along an object. UAbilitySystemBlueprintLibrary::SendGameplayEventToActor delivers the payload to the actor's ability system, where abilities and UAbilityTask_WaitGameplayEvent can receive it.

**When to use:** Use FGameplayEventData to trigger or notify abilities. Use UGameplayEffect to change attributes or grant lasting tags, and gameplay cues for cosmetic feedback.

## Key Properties

- `EventTag` (`FGameplayTag`): Tag identifying the event.
- `Instigator` (`TObjectPtr<const AActor>`): Actor that caused the event.
- `Target` (`TObjectPtr<const AActor>`): Actor targeted by the event.
- `OptionalObject` (`TObjectPtr<const UObject>`): Optional object specific to the ability.
- `OptionalObject2` (`TObjectPtr<const UObject>`): Second optional object.
- `ContextHandle` (`FGameplayEffectContextHandle`): Context information associated with the event.
- `InstigatorTags` (`FGameplayTagContainer`): Tags belonging to the instigator.
- `TargetTags` (`FGameplayTagContainer`): Tags belonging to the target.
- `EventMagnitude` (`float`): Numeric magnitude of the event, such as damage or charge amount.
- `TargetData` (`FGameplayAbilityTargetDataHandle`): Target information for the event.
- `InstancedEventData` (`FInstancedStruct`): Custom networked instance data for abilities.

## Core Functions

### FGameplayEventData

```cpp
FGameplayEventData()
```

Creates an empty payload with null actors and objects and an EventMagnitude of zero.

**Blueprint node:** Make Gameplay Event Data / Send Gameplay Event to Actor

**Gotcha:** The actor and object fields are const pointers. Retrieve a non-const actor separately if the receiving ability needs to modify it.

```cpp
#include "AbilitySystemBlueprintLibrary.h"
#include "Abilities/GameplayAbilityTypes.h"

FGameplayEventData Payload;
Payload.EventTag = HitEventTag;
Payload.Instigator = this;
Payload.Target = Enemy;
Payload.EventMagnitude = 30.f;

UAbilitySystemBlueprintLibrary::SendGameplayEventToActor(Enemy, HitEventTag, Payload);
```
