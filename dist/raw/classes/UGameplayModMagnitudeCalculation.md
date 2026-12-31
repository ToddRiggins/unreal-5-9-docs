# UGameplayModMagnitudeCalculation — Unreal Engine 5.9 Class Reference

> Custom calculation that computes the magnitude of a single gameplay effect modifier from the effect, its tags, and captured attributes.

- **Module:** `GameplayAbilities` (`PublicDependencyModuleNames.Add("GameplayAbilities");`)
- **Include:** `#include "GameplayModMagnitudeCalculation.h"`
- **Category:** Gameplay Abilities Attributes, Events & Effect Queries
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGameplayModMagnitudeCalculation/

## Overview

UGameplayModMagnitudeCalculation supplies a custom number for one modifier. For example, a rage buff can grow as the character loses health, or a weapon upgrade can scale with the player's level. Set the modifier's magnitude to use a calculation class, and the ability system calls CalculateBaseMagnitude. The modifier can still apply a coefficient and pre- or post-multiplication additions to the returned value.

**When to use:** Use this class when one modifier needs a custom magnitude. Use UGameplayEffectExecutionCalculation for a formula that outputs changes to several attributes, such as damage after armor.

## Key Properties

- `RelevantAttributesToCapture` (`TArray<FGameplayEffectAttributeCaptureDefinition>`): Protected array inherited from UGameplayEffectCalculation. Lists the attributes this calculation needs from the source or target.
- `bAllowNonNetAuthorityDependencyRegistration` (`bool`): Advanced option allowing clients to recalculate the magnitude when external dependencies change. Leave it disabled unless the game needs it with network dormancy; it is incompatible with attribute capture.

## Core Functions

### CalculateBaseMagnitude

```cpp
UFUNCTION(BlueprintNativeEvent) float CalculateBaseMagnitude(const FGameplayEffectSpec& Spec) const
```

Computes the base magnitude for the modifier.

- `Spec (const FGameplayEffectSpec&)`: Gameplay effect instance used for the calculation.

**Blueprint node:** Calculate Base Magnitude

**Gotcha:** Native subclasses override CalculateBaseMagnitude_Implementation. The result is a base magnitude; the owning modifier may scale or offset it.

```cpp
#include "GameplayModMagnitudeCalculation.h"
#include "GameplayEffect.h"

float ULevelScaledShieldCalculation::CalculateBaseMagnitude_Implementation(const FGameplayEffectSpec& Spec) const
{
    return 20.f + 5.f * Spec.GetLevel();
}
```

### GetCapturedAttributeMagnitude

```cpp
bool GetCapturedAttributeMagnitude(const FGameplayEffectAttributeCaptureDefinition& Def, const FGameplayEffectSpec& Spec, const FAggregatorEvaluateParameters& EvaluationParameters, float& Magnitude) const
```

Protected helper that reads an attribute captured by this calculation.

- `Def`: Attribute capture definition.
- `Spec`: Effect instance containing captured attributes.
- `EvaluationParameters`: Tags and other conditions used to evaluate the attribute.
- `Magnitude (float&)`: Receives the captured magnitude.

**Blueprint node:** Get Captured Attribute Magnitude (K2_GetCapturedAttributeMagnitude)

**Gotcha:** Add every attribute you read to Relevant Attributes to Capture.

```cpp
#include "GameplayEffectAttributeCaptureDefinition.h"

// In the calculation constructor:
RelevantAttributesToCapture.Add(
    FGameplayEffectAttributeCaptureDefinition(
        UHeroAttributes::GetMaxHealthAttribute(),
        EGameplayEffectAttributeCaptureSource::Target, false));

// In CalculateBaseMagnitude_Implementation:
const FGameplayEffectAttributeCaptureDefinition MaxHealthDef(
    UHeroAttributes::GetMaxHealthAttribute(),
    EGameplayEffectAttributeCaptureSource::Target, false);
float MaxHealth = 0.f;
if (GetCapturedAttributeMagnitude(MaxHealthDef, Spec, FAggregatorEvaluateParameters(), MaxHealth))
{
    return MaxHealth * 0.1f;
}
return 0.f;
```

### GetSetByCallerMagnitudeByTag

```cpp
float GetSetByCallerMagnitudeByTag(const FGameplayEffectSpec& Spec, const FGameplayTag& Tag) const
```

Returns a magnitude that the caller stored on the effect under a gameplay tag.

**Blueprint node:** Get Set by Caller Magnitude by Tag

```cpp
const float WeaponPower = GetSetByCallerMagnitudeByTag(Spec, WeaponPowerTag);
return WeaponPower * 2.f;
```

### GetSetByCallerMagnitudeByName

```cpp
float GetSetByCallerMagnitudeByName(const FGameplayEffectSpec& Spec, const FName& MagnitudeName) const
```

Returns a magnitude that the caller stored on the effect under a name.

**Blueprint node:** Get Set by Caller Magnitude by Name

```cpp
const float StackBonus = GetSetByCallerMagnitudeByName(Spec, TEXT("ComboCount"));
return 1.f + 0.1f * StackBonus;
```

### GetTargetAggregatedTags

```cpp
FGameplayTagContainer GetTargetAggregatedTags(const FGameplayEffectSpec& Spec) const
```

Returns a copy of the combined tags captured for the target.

**Blueprint node:** Get Target Aggregated Tags

```cpp
float Amount = 10.f;
if (GetTargetAggregatedTags(Spec).HasTag(FrozenTag))
{
    Amount *= 1.5f;
}
return Amount;
```
