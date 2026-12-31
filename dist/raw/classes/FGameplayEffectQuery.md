# FGameplayEffectQuery — Unreal Engine 5.9 Class Reference

> Filter used to find or remove active gameplay effects by tags, attribute, source, or effect type.

- **Module:** `GameplayAbilities` (`PublicDependencyModuleNames.Add("GameplayAbilities");`)
- **Include:** `#include "GameplayEffect.h"`
- **Category:** Gameplay Abilities Attributes, Events & Effect Queries
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FGameplayEffectQuery/

## Overview

FGameplayEffectQuery describes which gameplay effects you are looking for. Pass it to UAbilitySystemComponent::GetActiveEffects to count matching buffs, or to RemoveActiveEffects to cleanse them. You can match tags granted by an effect, tags that identify the effect, the attribute it modifies, its source, or its effect class. An effect must satisfy every specified condition.

**When to use:** Use FGameplayEffectQuery to work with a group of effects. Use a stored FActiveGameplayEffectHandle when you already know the exact effect instance to remove.

## Key Properties

- `OwningTagQuery` (`FGameplayTagQuery`): Matches tags granted by the gameplay effect.
- `EffectTagQuery` (`FGameplayTagQuery`): Matches tags that the gameplay effect itself has.
- `SourceTagQuery` (`FGameplayTagQuery`): Matches source tags stored on the effect spec.
- `SourceAggregateTagQuery` (`FGameplayTagQuery`): Matches all tags of the effect source.
- `ModifyingAttribute` (`FGameplayAttribute`): Matches effects that modify this attribute.
- `EffectSource` (`TObjectPtr<const UObject>`): Matches effects that came from this source.
- `EffectDefinition` (`TSubclassOf<UGameplayEffect>`): Matches effects of this gameplay effect definition.
- `IgnoreHandles` (`TArray<FActiveGameplayEffectHandle>`): Effects to exclude even if they match the other criteria.
- `CustomMatchDelegate` (`FActiveGameplayEffectQueryCustomMatch`): Native delegate for an additional custom matching condition.
- `CustomMatchDelegate_BP` (`FActiveGameplayEffectQueryCustomMatch_Dynamic`): Blueprint-exposed delegate for custom matching.

## Core Functions

### MakeQuery_MatchAnyOwningTags

```cpp
static FGameplayEffectQuery MakeQuery_MatchAnyOwningTags(const FGameplayTagContainer& InTags)
```

Creates a query matching active effects that grant at least one of the given tags.

- `InTags (const FGameplayTagContainer&)`: Tags to look for among those granted by effects.

**Blueprint node:** C++ only

**Gotcha:** RemoveActiveEffects removes every matching effect when StacksToRemove is left at its default of -1.

```cpp
#include "AbilitySystemComponent.h"
#include "GameplayEffect.h"

// Cleanse every active effect that grants a debuff tag.
const FGameplayEffectQuery Query = FGameplayEffectQuery::MakeQuery_MatchAnyOwningTags(DebuffTags);
const int32 Removed = AbilitySystem->RemoveActiveEffects(Query);
```

### MakeQuery_MatchAllOwningTags

```cpp
static FGameplayEffectQuery MakeQuery_MatchAllOwningTags(const FGameplayTagContainer& InTags)
```

Creates a query matching active effects that grant all of the given tags.

**Blueprint node:** C++ only

```cpp
FGameplayTagContainer FireStunTags;
FireStunTags.AddTag(BurningTag);
FireStunTags.AddTag(StunnedTag);

const FGameplayEffectQuery Query =
    FGameplayEffectQuery::MakeQuery_MatchAllOwningTags(FireStunTags);
const int32 Count = AbilitySystem->GetActiveEffects(Query).Num();
```

### MakeQuery_MatchAllEffectTags

```cpp
static FGameplayEffectQuery MakeQuery_MatchAllEffectTags(const FGameplayTagContainer& InTags)
```

Creates a query matching effects whose own identifying tags contain all of the given tags.

**Blueprint node:** C++ only

**Gotcha:** Effect tags identify the effect itself; owning tags are the tags the effect grants to its target.

```cpp
FGameplayEffectQuery Query = FGameplayEffectQuery::MakeQuery_MatchAllEffectTags(PotionEffectTags);
Query.IgnoreHandles.Add(ProtectedShieldHandle);
AbilitySystem->RemoveActiveEffects(Query);
```

### Matches

```cpp
bool Matches(const FActiveGameplayEffect& Effect) const
```

Returns true if an active effect matches every specified condition, including any custom matching delegate.

- `Effect (const FActiveGameplayEffect&)`: Active effect to test.

**Blueprint node:** C++ only

**Gotcha:** The overload that takes an FGameplayEffectSpec does not evaluate the active-effect custom match delegate.

```cpp
const bool bIsPoison = PoisonQuery.Matches(ActiveEffect);
```

### IsEmpty

```cpp
bool IsEmpty() const
```

Returns true if the query is the default, empty query with no criteria set.

**Blueprint node:** C++ only

**Gotcha:** Check that a player-configured filter is not empty before using it to remove effects.

```cpp
FGameplayEffectQuery SpeedQuery;
SpeedQuery.ModifyingAttribute = UHeroAttributes::GetMoveSpeedAttribute();

if (!SpeedQuery.IsEmpty())
{
    const TArray<FActiveGameplayEffectHandle> Effects = AbilitySystem->GetActiveEffects(SpeedQuery);
    UE_LOG(LogTemp, Log, TEXT("%d effects modify speed"), Effects.Num());
}
```
