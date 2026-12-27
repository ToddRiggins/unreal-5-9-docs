# FGameplayTagContainer — Unreal Engine 5.9 Class Reference

> Set of FGameplayTags with fast hierarchical HasTag, HasAll, HasAny, and container matching queries.

- **Module:** `GameplayTags` (`PublicDependencyModuleNames.Add("GameplayTags");`)
- **Include:** `#include "GameplayTagContainer.h"`
- **Category:** GAS & Gameplay Tags
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FGameplayTagContainer/

## Overview

FGameplayTagContainer stores a collection of unique FGameplayTags plus a cached list of all their parent tags so hierarchical checks like Container.HasTag(State.Debuff) run in O(1)/near-constant time. It is used everywhere in GAS, StateTree, Loot Tables, and Actor state flags.

**When to use:** Use FGameplayTagContainer whenever an Actor, Item, Ability, or Query needs multiple tags (e.g. an enemy with Faction.Undead + Immunity.Poison + State.Enraged).

## Key Properties

- `GameplayTags` (`TArray<FGameplayTag>`): Explicitly added tags in this container.

## Core Functions

### AddTag / RemoveTag

```cpp
void AddTag(const FGameplayTag& TagToAdd)
```

Adds or removes a tag from the container while maintaining its cached parent tag set.

- `TagToAdd`: Valid FGameplayTag to insert (empty tags are ignored).

**Blueprint node:** Add Gameplay Tag / Remove Gameplay Tag

**Gotcha:** Duplicate tags are ignored automatically — FGameplayTagContainer behaves like a set, not a list.

```cpp
ItemTags.AddTag(FGameplayTag::RequestGameplayTag(TEXT("Item.Enchanted.Fire")));
ItemTags.RemoveTag(FGameplayTag::RequestGameplayTag(TEXT("Item.Broken")));
```

### HasTag / HasTagExact

```cpp
bool HasTag(const FGameplayTag& TagToCheck) const
```

Returns true if the container holds TagToCheck or any child tag beneath it (HasTagExact requires an exact match).

- `TagToCheck`: Tag to search for.

**Blueprint node:** Has Tag

**Gotcha:** Calling HasTag(FGameplayTag::EmptyTag) returns false.

```cpp
const FGameplayTag CCRoot = FGameplayTag::RequestGameplayTag(TEXT("State.Debuff.CrowdControl"));
if (ActiveTags.HasTag(CCRoot))
{
    return; // Cannot move or cast while CC'd
}
```

### HasAll / HasAny

```cpp
bool HasAll(const FGameplayTagContainer& ContainerToCheck) const
```

Checks whether this container satisfies every tag in ContainerToCheck (HasAll) or at least one tag (HasAny).

- `ContainerToCheck`: Requirement or blocker tag container to test against.

**Blueprint node:** Has All Tags / Has Any Tags

**Gotcha:** HasAll(EmptyContainer) returns true, whereas HasAny(EmptyContainer) returns false — matching standard requirement/blocker semantics.

```cpp
const bool bCanUse = ActorTags.HasAll(RequiredTags) && !ActorTags.HasAny(BlockedTags);
```

### IsEmpty / Num

```cpp
bool IsEmpty() const
```

Returns true if no tags are stored, or returns the count of explicitly added tags via Num().

**Blueprint node:** Get Num Gameplay Tags

**Gotcha:** Num() counts explicit tags only, not implied parent tags.

```cpp
if (!ActiveTags.IsEmpty())
{
    UE_LOG(LogTemp, Log, TEXT("Active tags (%d): %s"), ActiveTags.Num(), *ActiveTags.ToStringSimple());
}
```
