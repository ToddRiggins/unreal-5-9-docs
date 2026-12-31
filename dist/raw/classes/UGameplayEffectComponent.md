# UGameplayEffectComponent — Unreal Engine 5.9 Class Reference

> Reusable piece of behavior added to a gameplay effect, such as granting tags or deciding whether the effect can apply.

- **Module:** `GameplayAbilities` (`PublicDependencyModuleNames.Add("GameplayAbilities");`)
- **Include:** `#include "GameplayEffectComponent.h"`
- **Category:** Gameplay Abilities Attributes, Events & Effect Queries
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGameplayEffectComponent/

## Overview

UGameplayEffectComponent lets a UGameplayEffect gain features by composition. Each component is owned by its gameplay effect. Components can refuse an application, react when an effect is applied, and decide whether an added duration effect starts active or inhibited. All components must allow an application for the effect to apply.

**When to use:** Use built-in or custom gameplay effect components to extend a UGameplayEffect without writing a new effect class. Use attribute modifiers for simple numeric changes, and gameplay cues for visual or audio feedback.

## Key Properties

- `EditorFriendlyName` (`FString`): Protected, editor-only friendly name used when displaying the component in the Gameplay Effect editor.

## Key Lifecycle Events

- `CanGameplayEffectApply`: Checks whether the effect can be applied.
- `OnActiveGameplayEffectAdded`: Called for added duration effects; determines whether the effect starts active.
- `OnGameplayEffectExecuted`: Called for instant execution and periodic execution on the authority.
- `OnGameplayEffectApplied`: Called on initial application and stacking.

## Core Functions

### CanGameplayEffectApply

```cpp
virtual bool CanGameplayEffectApply(const FActiveGameplayEffectsContainer& ActiveGEContainer, const FGameplayEffectSpec& GESpec) const
```

Decides whether the owning effect may apply to the target ability system. Returning false from any one component prevents the application.

- `ActiveGEContainer`: Active effects container of the target.
- `GESpec (const FGameplayEffectSpec&)`: Effect instance being applied.

**Blueprint node:** C++ only

**Gotcha:** Refusing an application is different from inhibiting an effect. A refused effect is never applied; an inhibited effect remains added but dormant.

```cpp
#include "GameplayEffectComponent.h"

bool URequireBossTargetComponent::CanGameplayEffectApply(
    const FActiveGameplayEffectsContainer& ActiveGEContainer,
    const FGameplayEffectSpec& GESpec) const
{
    return Super::CanGameplayEffectApply(ActiveGEContainer, GESpec);
}
```

### OnGameplayEffectApplied

```cpp
virtual void OnGameplayEffectApplied(FActiveGameplayEffectsContainer& ActiveGEContainer, FGameplayEffectSpec& GESpec, FPredictionKey& PredictionKey) const
```

Called when the effect is initially applied or stacked, for both duration and instant effects.

**Blueprint node:** C++ only

**Gotcha:** Epic recommends this callback over OnActiveGameplayEffectAdded and OnGameplayEffectExecuted for general reactions. It is not called for every period or through replication.

```cpp
void UBattleLogComponent::OnGameplayEffectApplied(
    FActiveGameplayEffectsContainer& ActiveGEContainer,
    FGameplayEffectSpec& GESpec,
    FPredictionKey& PredictionKey) const
{
    Super::OnGameplayEffectApplied(ActiveGEContainer, GESpec, PredictionKey);
    UE_LOG(LogTemp, Log, TEXT("Applied %s"), *GetNameSafe(GetOwner()));
}
```

### OnActiveGameplayEffectAdded

```cpp
virtual bool OnActiveGameplayEffectAdded(FActiveGameplayEffectsContainer& ActiveGEContainer, FActiveGameplayEffect& ActiveGE) const
```

Called when a duration effect is added to the active effects container, including when it is replicated to the owning client.

**Blueprint node:** C++ only

**Gotcha:** Returning false inhibits the effect without removing it. Components are shared by the owning effect asset, so do not store per-target state in unprotected component fields.

```cpp
bool UAuraComponent::OnActiveGameplayEffectAdded(
    FActiveGameplayEffectsContainer& ActiveGEContainer,
    FActiveGameplayEffect& ActiveGE) const
{
    // Return false to add the aura in an inhibited state.
    return Super::OnActiveGameplayEffectAdded(ActiveGEContainer, ActiveGE);
}
```

### OnGameplayEffectExecuted

```cpp
virtual void OnGameplayEffectExecuted(FActiveGameplayEffectsContainer& ActiveGEContainer, FGameplayEffectSpec& GESpec, FPredictionKey& PredictionKey) const
```

Called when an instant effect executes and on each period of a periodic effect. Execution happens only on the authority.

**Blueprint node:** C++ only

```cpp
void UPoisonCounterComponent::OnGameplayEffectExecuted(
    FActiveGameplayEffectsContainer& ActiveGEContainer,
    FGameplayEffectSpec& GESpec,
    FPredictionKey& PredictionKey) const
{
    Super::OnGameplayEffectExecuted(ActiveGEContainer, GESpec, PredictionKey);
    UE_LOG(LogTemp, Verbose, TEXT("Poison tick"));
}
```

### GetOwner

```cpp
UGameplayEffect* GetOwner() const
```

Returns the gameplay effect that owns this component.

**Blueprint node:** C++ only

**Gotcha:** AddComponent always creates a new component. Use FindOrAddComponent to reuse an existing component of the same type.

```cpp
#include "GameplayEffect.h"
#include "GameplayEffectComponent.h"

// In a UGameplayEffect subclass constructor:
UBattleLogEffect::UBattleLogEffect(const FObjectInitializer& ObjectInitializer)
    : Super(ObjectInitializer)
{
    AddComponent<UBattleLogComponent>();
}
```
