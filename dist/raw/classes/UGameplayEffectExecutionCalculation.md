# UGameplayEffectExecutionCalculation — Unreal Engine 5.9 Class Reference

> Custom execution that runs when a gameplay effect executes and can output changes to several attributes, typically for a damage formula.

- **Module:** `GameplayAbilities` (`PublicDependencyModuleNames.Add("GameplayAbilities");`)
- **Include:** `#include "GameplayEffectExecutionCalculation.h"`
- **Category:** Gameplay Abilities Attributes, Events & Effect Queries
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGameplayEffectExecutionCalculation/

## Overview

UGameplayEffectExecutionCalculation is the place for a complete instant-effect formula. A damage execution can read the attacker's attack power and the defender's armor, calculate the result, and write a health change. Add the execution class to the Executions array of a UGameplayEffect. The ability system then calls Execute_Implementation whenever that effect executes.

**When to use:** Use an execution calculation for instant damage or other formulas that produce multiple attribute changes. Use UGameplayModMagnitudeCalculation to customize only the magnitude of one modifier.

## Key Properties

- `bRequiresPassedInTags` (`bool`): Protected setting indicating whether this execution uses tags passed into it.
- `RelevantAttributesToCapture` (`TArray<FGameplayEffectAttributeCaptureDefinition>`): Protected array inherited from UGameplayEffectCalculation, listing attributes the execution needs.
- `InvalidScopedModifierAttributes` (`TArray<FGameplayEffectAttributeCaptureDefinition>`): Protected editor-only list of attributes that can be captured for internal calculations but cannot be changed by scoped modifiers.
- `ValidTransientAggregatorIdentifiers` (`FGameplayTagContainer`): Protected editor-only tags identifying temporary values available to scoped modifiers.

## Core Functions

### Execute

```cpp
UFUNCTION(BlueprintNativeEvent) void Execute(const FGameplayEffectCustomExecutionParameters& ExecutionParams, FGameplayEffectCustomExecutionOutput& OutExecutionOutput) const
```

Runs the custom execution. Native subclasses override Execute_Implementation and add resulting modifiers to OutExecutionOutput.

- `ExecutionParams (const FGameplayEffectCustomExecutionParameters&)`: Effect spec, source and target ability systems, and captured attributes.
- `OutExecutionOutput (FGameplayEffectCustomExecutionOutput&)`: Output modifiers produced by the execution.

**Blueprint node:** Execute

**Gotcha:** Override Execute_Implementation, not Execute. Do not store references to ExecutionParams after the callback returns.

```cpp
#include "GameplayEffectExecutionCalculation.h"
#include "GameplayEffect.h"
#include "GameplayEffectTypes.h"

void UBasicDamageExecution::Execute_Implementation(
    const FGameplayEffectCustomExecutionParameters& ExecutionParams,
    FGameplayEffectCustomExecutionOutput& OutExecutionOutput) const
{
    const FGameplayEffectSpec& Spec = ExecutionParams.GetOwningSpec();
    const float Damage = Spec.GetSetByCallerMagnitude(TEXT("Damage"), false, 0.f);

    if (Damage > 0.f)
    {
        OutExecutionOutput.AddOutputModifier(FGameplayModifierEvaluatedData(
            UHeroAttributes::GetHealthAttribute(),
            EGameplayModOp::Additive,
            -Damage));
    }
}
```
