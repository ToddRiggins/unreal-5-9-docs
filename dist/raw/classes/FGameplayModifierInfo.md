# FGameplayModifierInfo — Unreal Engine 5.9 Class Reference

> One attribute change defined by a gameplay effect, such as adding 25 health or multiplying speed by 1.5.

- **Module:** `GameplayAbilities` (`PublicDependencyModuleNames.Add("GameplayAbilities");`)
- **Include:** `#include "GameplayEffect.h"`
- **Category:** Gameplay Abilities Attributes, Events & Effect Queries
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FGameplayModifierInfo/

## Overview

FGameplayModifierInfo describes a single modifier in a UGameplayEffect's Modifiers array. It selects the attribute, the arithmetic operation, and the magnitude, and can restrict the modifier to cases where the source or target has certain gameplay tags. When several modifiers combine, Unreal calculates ((BaseValue + AddBase) * MultiplyAdditive / DivideAdditive * MultiplyCompound) + AddFinal.

**When to use:** Use FGameplayModifierInfo for straightforward attribute changes. Use UGameplayModMagnitudeCalculation when one modifier needs a custom magnitude, and UGameplayEffectExecutionCalculation when an instant effect must compute several changes together.

## Key Properties

- `Attribute` (`FGameplayAttribute`): Attribute that this modifier changes.
- `ModifierOp` (`TEnumAsByte<EGameplayModOp::Type>`): Arithmetic operation, such as additive, multiplicative, or override. Defaults to additive.
- `ModifierMagnitude` (`FGameplayEffectModifierMagnitude`): Amount of the change: a fixed or scalable value, an attribute-based value, a custom calculation, or a value supplied by the caller.
- `EvaluationChannelSettings` (`FGameplayModEvaluationChannelSettings`): Controls the evaluation channel in which the modifier is calculated.
- `SourceTags` (`FGameplayTagRequirements`): Tag conditions the source must satisfy for this modifier to apply.
- `TargetTags` (`FGameplayTagRequirements`): Tag conditions the target must satisfy for this modifier to apply.

## Core Functions

### operator==

```cpp
bool operator==(const FGameplayModifierInfo& Other) const
```

Compares two modifier definitions for equality. The != operator is also available.

- `Other (const FGameplayModifierInfo&)`: Modifier definition to compare with.

**Blueprint node:** C++ only; modifiers are edited in the Gameplay Effect asset

**Gotcha:** Epic marks the FGameplayEffectModifierMagnitude value constructors as intended for setting values in code for automation tests. For normal production effects, configure modifiers in the Gameplay Effect asset editor.

```cpp
#include "GameplayEffect.h"

UHealingPotionEffect::UHealingPotionEffect(const FObjectInitializer& ObjectInitializer)
    : Super(ObjectInitializer)
{
    FGameplayModifierInfo Healing;
    Healing.Attribute = UHeroAttributes::GetHealthAttribute();
    Healing.ModifierOp = EGameplayModOp::Additive;
    Healing.ModifierMagnitude = FGameplayEffectModifierMagnitude(FScalableFloat(25.f));
    Modifiers.Add(Healing);
}
```
