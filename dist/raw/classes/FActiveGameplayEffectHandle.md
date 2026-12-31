# FActiveGameplayEffectHandle — Unreal Engine 5.9 Class Reference

> Lightweight handle identifying a gameplay effect applied to an ability system, used to inspect or remove that effect later.

- **Module:** `GameplayAbilities` (`PublicDependencyModuleNames.Add("GameplayAbilities");`)
- **Include:** `#include "ActiveGameplayEffectHandle.h"`
- **Category:** Gameplay Abilities Attributes, Events & Effect Queries
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FActiveGameplayEffectHandle/

## Overview

Applying a gameplay effect through UAbilitySystemComponent returns an FActiveGameplayEffectHandle. Store the handle when a shield, buff, or aura must end in response to gameplay, such as removing a shield when the player leaves a safe zone. Instant effects return a special handle because they finish immediately and never become active effects.

**When to use:** Store this handle for one specific applied effect. Use FGameplayEffectQuery when you need to find or remove several effects that share tags or other properties.

## Core Functions

### IsValid

```cpp
bool IsValid() const
```

Returns whether the handle value identifies an active-effect handle. The inherited function is false for a default handle and for the special instant-effect handle.

**Blueprint node:** C++ only

**Gotcha:** To find out whether an applied effect has since been removed, call GetOwningAbilitySystemComponent(), which then returns nullptr.

```cpp
#include "AbilitySystemComponent.h"

FActiveGameplayEffectHandle ShieldHandle =
    AbilitySystem->ApplyGameplayEffectToSelf(ShieldEffect, 1.f, AbilitySystem->MakeEffectContext());

if (ShieldHandle.IsValid())
{
    UE_LOG(LogTemp, Log, TEXT("Shield active"));
}
```

### WasSuccessfullyApplied

```cpp
bool WasSuccessfullyApplied() const
```

Returns true if the handle represents a successfully applied effect, including an instant effect that has already executed.

**Blueprint node:** C++ only

**Gotcha:** An instant effect returns a handle for which WasSuccessfullyApplied() is true and IsValid() is false.

```cpp
const FActiveGameplayEffectHandle HitHandle =
    TargetAbilities->ApplyGameplayEffectToSelf(DamageEffect, 1.f, TargetAbilities->MakeEffectContext());

if (HitHandle.WasSuccessfullyApplied())
{
    PlayHitSound();
}
```

### GetOwningAbilitySystemComponent

```cpp
UAbilitySystemComponent* GetOwningAbilitySystemComponent() const
```

Returns the ability system component that currently owns the active effect, or nullptr if the effect has been removed.

**Blueprint node:** C++ only

**Gotcha:** Do not use this value on the special handle returned for an instant effect.

```cpp
void LeaveSafeZone(FActiveGameplayEffectHandle& ShieldHandle)
{
    if (UAbilitySystemComponent* OwnerAbilities = ShieldHandle.GetOwningAbilitySystemComponent())
    {
        OwnerAbilities->RemoveActiveGameplayEffect(ShieldHandle);
    }
    ShieldHandle.Invalidate();
}
```

### Invalidate

```cpp
void Invalidate()
```

Resets this stored handle to an invalid handle.

**Blueprint node:** C++ only

**Gotcha:** Invalidating a stored handle only resets that handle; remove the active effect first if it should stop.

```cpp
// Clear the local reference after the buff expires.
BuffHandle.Invalidate();
```

### GetInstantExecutedHandle

```cpp
static FActiveGameplayEffectHandle GetInstantExecutedHandle()
```

Returns the special handle used to indicate that an instant gameplay effect executed.

**Blueprint node:** C++ only

**Gotcha:** Normal gameplay code receives handles from the ability system and does not need to create them.

```cpp
// A custom effect implementation reports an instant execution.
const FActiveGameplayEffectHandle Result = FActiveGameplayEffectHandle::GetInstantExecutedHandle();
check(Result.WasSuccessfullyApplied());
```
