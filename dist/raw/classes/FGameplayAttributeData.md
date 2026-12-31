# FGameplayAttributeData — Unreal Engine 5.9 Class Reference

> Storage for a Gameplay Ability System attribute, keeping a permanent base value separate from the current value after temporary effects.

- **Module:** `GameplayAbilities` (`PublicDependencyModuleNames.Add("GameplayAbilities");`)
- **Include:** `#include "AttributeSet.h"`
- **Category:** Gameplay Abilities Attributes, Events & Effect Queries
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FGameplayAttributeData/

## Overview

FGameplayAttributeData represents one numeric attribute inside a UAttributeSet, such as health, mana, or movement speed. BaseValue changes only through permanent changes, such as an instant damage effect. CurrentValue also includes temporary modifiers, such as a speed boost that lasts ten seconds. Epic strongly encourages using this struct instead of raw float attributes.

**When to use:** Declare FGameplayAttributeData fields on your UAttributeSet to create attributes. Use FGameplayAttribute to identify one of those fields when defining a gameplay effect modifier.

## Key Properties

- `BaseValue` (`float`): Protected value that includes only permanent changes.
- `CurrentValue` (`float`): Protected value that includes the base value and temporary effects.

## Core Functions

### FGameplayAttributeData

```cpp
FGameplayAttributeData(); FGameplayAttributeData(float DefaultValue)
```

Creates an attribute whose base and current values are both zero, or both equal to the supplied default.

**Blueprint node:** C++ only

**Gotcha:** Initialize attributes before applying effects. For replicated attributes, also declare the property as replicated and register it in GetLifetimeReplicatedProps.

```cpp
#include "AttributeSet.h"
#include "HeroAttributes.generated.h"

UCLASS()
class UHeroAttributes : public UAttributeSet
{
    GENERATED_BODY()

public:
    UPROPERTY(BlueprintReadOnly, Category="Attributes")
    FGameplayAttributeData Health = FGameplayAttributeData(100.f);

    ATTRIBUTE_ACCESSORS_BASIC(UHeroAttributes, Health)
};
```

### GetCurrentValue

```cpp
float GetCurrentValue() const
```

Returns the current value, including temporary buffs and debuffs.

**Blueprint node:** Current Value (Blueprint Read Only)

```cpp
const float Speed = HeroAttributes->MoveSpeed.GetCurrentValue();
GetCharacterMovement()->MaxWalkSpeed = Speed;
```

### GetBaseValue

```cpp
float GetBaseValue() const
```

Returns the base value, which includes only permanent changes.

**Blueprint node:** Base Value (Blueprint Read Only)

```cpp
const float BaseSpeed = HeroAttributes->MoveSpeed.GetBaseValue();
const float Bonus = HeroAttributes->MoveSpeed.GetCurrentValue() - BaseSpeed;
UE_LOG(LogTemp, Log, TEXT("Temporary speed bonus: %.1f"), Bonus);
```

### SetBaseValue

```cpp
virtual void SetBaseValue(float NewValue)
```

Sets the permanent base value. Normally this is called by the ability system or during initialization.

- `NewValue (float)`: New permanent base value.

**Blueprint node:** C++ only

**Gotcha:** Setting BaseValue directly through this function does not also update CurrentValue. Apply gameplay effects to change attributes during play.

```cpp
// During attribute initialization:
Health.SetBaseValue(150.f);
Health.SetCurrentValue(150.f);
```

### SetCurrentValue

```cpp
virtual void SetCurrentValue(float NewValue)
```

Sets the current value. Normally this is called by the ability system or during initialization.

- `NewValue (float)`: New current value.

**Blueprint node:** C++ only

**Gotcha:** Avoid writing current values from general gameplay code, because the ability system manages them as effects are added and removed.

```cpp
// Initialize mana before the character enters play.
Mana.SetBaseValue(50.f);
Mana.SetCurrentValue(50.f);
```
