# FGameplayTag — Unreal Engine 5.9 Class Reference

> Hierarchical, typo-proof dot-separated label (e.g. State.Combat.Stunned) used across GAS, StateTree, Enhanced Input, and general gameplay.

- **Module:** `GameplayTags` (`PublicDependencyModuleNames.Add("GameplayTags");`)
- **Include:** `#include "GameplayTagContainer.h"`
- **Category:** GAS & Gameplay Tags
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FGameplayTag/

## Overview

FGameplayTag replaces error-prone FName/FString state checks with a registered hierarchy (Parent.Child.Grandchild). Checking MatchesTag(State.Combat) returns true for State.Combat.Stunned, State.Combat.Blocking, and State.Combat itself — with fast integer/FName comparison and native editor dropdown pickers.

**When to use:** Use FGameplayTag everywhere you need semantic labels: character states, damage types, item categories, UI layers, ability IDs, and StateTree events — even in projects that do NOT use GAS!

## Key Properties

- `TagName` (`FName`): The registered hierarchical FName (e.g. "Damage.Type.Fire").

## Core Functions

### UE_DEFINE_GAMEPLAY_TAG / RequestGameplayTag

```cpp
static FGameplayTag RequestGameplayTag(FName TagName, bool ErrorIfNotFound = true)
```

Looks up a registered FGameplayTag by name at runtime, or better yet, declares a compile-time native tag with UE_DECLARE_GAMEPLAY_TAG_EXTERN / UE_DEFINE_GAMEPLAY_TAG (from NativeGameplayTags.h).

- `TagName`: Dot-separated tag string registered in Project Settings > GameplayTags.
- `ErrorIfNotFound`: Logs an error if the tag is missing when true.

**Blueprint node:** Make Literal Gameplay Tag

**Gotcha:** For tags referenced in C++, prefer UE_DEFINE_GAMEPLAY_TAG in NativeGameplayTags.h — it auto-registers the tag and avoids repeated runtime lookups.

```cpp
// In .h:  #include "NativeGameplayTags.h"
//         UE_DECLARE_GAMEPLAY_TAG_EXTERN(TAG_State_Stunned);
// In .cpp:
UE_DEFINE_GAMEPLAY_TAG(TAG_State_Stunned, "State.Combat.Stunned");

// Runtime lookup alternative:
const FGameplayTag FireTag = FGameplayTag::RequestGameplayTag(FName("Damage.Type.Fire"));
```

### MatchesTag

```cpp
bool MatchesTag(const FGameplayTag& TagToCheck) const
```

Returns true if this tag equals TagToCheck OR is a child beneath it in the hierarchy ("Damage.Fire".MatchesTag("Damage") == true).

- `TagToCheck`: Parent or exact tag to test against.

**Blueprint node:** Matches Tag

**Gotcha:** Notice the direction: Child.MatchesTag(Parent) is TRUE, while Parent.MatchesTag(Child) is FALSE.

```cpp
const FGameplayTag ElementalRoot = FGameplayTag::RequestGameplayTag(TEXT("Damage.Elemental"));
if (IncomingDamageTag.MatchesTag(ElementalRoot))
{
    ApplyElementalResistance(IncomingDamage);
}
```

### MatchesTagExact

```cpp
bool MatchesTagExact(const FGameplayTag& TagToCheck) const
```

Returns true ONLY when both tags are strictly identical (ignores parent/child hierarchy).

- `TagToCheck`: Exact tag to compare against.

**Blueprint node:** Matches Tag (Exact)

**Gotcha:** Use MatchesTagExact when you want to distinguish Damage.Fire specifically from Damage.Fire.Blue.

```cpp
if (AbilityTag.MatchesTagExact(TAG_Ability_Parry))
{
    OpenParryWindow();
}
```

### IsValid / GetTagName

```cpp
bool IsValid() const
```

Checks whether the tag holds a real registered tag (not EmptyTag) and retrieves its FName for logging.

**Blueprint node:** Is Gameplay Tag Valid / Get Tag Name

**Gotcha:** Always check IsValid() on designer-configured UPROPERTY FGameplayTag fields before querying.

```cpp
if (ItemCategoryTag.IsValid())
{
    UE_LOG(LogTemp, Log, TEXT("Picked up item category: %s"), *ItemCategoryTag.GetTagName().ToString());
}
```
