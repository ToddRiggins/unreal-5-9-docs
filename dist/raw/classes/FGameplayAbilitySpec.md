# FGameplayAbilitySpec — Unreal Engine 5.9 Class Reference

> Replicated runtime record representing one granted Gameplay Ability on an AbilitySystemComponent, including its level, input binding, and dynamic tags.

- **Module:** `GameplayAbilities` (`PublicDependencyModuleNames.Add("GameplayAbilities");`)
- **Include:** `#include "GameplayAbilitySpec.h"`
- **Category:** Combat, Damage & GAS Execution
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FGameplayAbilitySpec/

## Overview

When you grant a UGameplayAbility class to a character via GiveAbility, GAS creates an FGameplayAbilitySpec inside the component's ActivatableAbilities array. It tracks the ability's level, optional SourceObject (such as the equipped weapon that granted it), dynamic ability tags (like InputTag.Attack), and active execution count.

**When to use:** Use FGameplayAbilitySpec when granting abilities on the server, leveling skills up, binding Enhanced Input tags to abilities, or inspecting currently active abilities.

## Key Properties

- `Handle` (`FGameplayAbilitySpecHandle`): Unique handle identifying this granted ability on the AbilitySystemComponent.
- `Ability` (`TObjectPtr<UGameplayAbility>`): Class Default Object of the granted Gameplay Ability.
- `Level` (`int32`): Current skill level used to scale damage curves and cooldowns.
- `SourceObject` (`TWeakObjectPtr<UObject>`): Optional item, weapon, or equipment object that granted this ability.

## Key Lifecycle Events

- `GiveAbility(Spec)`: Server copies the spec into ActivatableAbilities and replicates it via FastArraySerializer.

## Core Functions

### FGameplayAbilitySpec

```cpp
FGameplayAbilitySpec(TSubclassOf<UGameplayAbility> InAbilityClass, int32 InLevel = 1, int32 InInputID = INDEX_NONE, UObject* InSourceObject = nullptr)
```

Constructs a spec ready to pass into UAbilitySystemComponent::GiveAbility() on the server.

- `InAbilityClass`: Subclass of UGameplayAbility to grant.
- `InLevel`: Initial ability level (defaults to 1).
- `InInputID`: Optional legacy integer input ID; use GetDynamicSpecSourceTags() for Enhanced Input.
- `InSourceObject`: Optional weapon or equipment object that owns this ability.

**Blueprint node:** Give Ability (constructs spec internally)

**Gotcha:** Only call GiveAbility on the server (HasAuthority()); calling it on a client fails or desyncs.

```cpp
FGameplayAbilitySpec Spec(WeaponAbilityClass, WeaponLevel, INDEX_NONE, EquippedWeapon);
Spec.GetDynamicSpecSourceTags().AddTag(FGameplayTag::RequestGameplayTag(FName("InputTag.PrimaryFire")));
const FGameplayAbilitySpecHandle Handle = ASC->GiveAbility(Spec);
```

### IsActive

```cpp
bool IsActive() const
```

Returns true if at least one instance of this granted ability is currently executing.

**Blueprint node:** N/A (C++ runtime query)

**Gotcha:** Checking IsActive() on a spec lets your UI or input router know whether a skill is currently channeling or mid-swing.

```cpp
if (const FGameplayAbilitySpec* Spec = ASC->FindAbilitySpecFromHandle(DodgeHandle))
{
    const bool bIsDodging = Spec->IsActive();
}
```

### GetPrimaryInstance

```cpp
UGameplayAbility* GetPrimaryInstance() const
```

Returns the live instanced UGameplayAbility object for InstancedPerActor abilities.

**Blueprint node:** N/A (C++ only)

**Gotcha:** Returns nullptr for NonInstanced or InstancedPerExecution abilities; use GetAbilityInstances() for per-execution abilities.

```cpp
if (FGameplayAbilitySpec* Spec = ASC->FindAbilitySpecFromHandle(AbilityHandle))
{
    if (UMyWeaponAbility* LiveAbility = Cast<UMyWeaponAbility>(Spec->GetPrimaryInstance()))
    {
        const int32 ComboStep = LiveAbility->GetCurrentComboIndex();
    }
}
```

### GetDynamicSpecSourceTags

```cpp
FGameplayTagContainer& GetDynamicSpecSourceTags()
```

Returns the mutable tag container attached to this specific grant (commonly used in UE 5.9 to bind InputTags like InputTag.Ability.Q).

**Blueprint node:** N/A (C++ Lyra-style input routing)

**Gotcha:** After modifying Level or dynamic tags on an already-granted spec on the server, call ASC->MarkAbilitySpecDirty(*Spec) so clients receive the update.

```cpp
if (FGameplayAbilitySpec* Spec = ASC->FindAbilitySpecFromHandle(AbilityHandle))
{
    Spec->Level += 1;
    ASC->MarkAbilitySpecDirty(*Spec);
}
```
