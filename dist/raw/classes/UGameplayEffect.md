# UGameplayEffect — Unreal Engine 5.9 Class Reference

> Data-only GAS asset that modifies Attributes (damage, healing, stat buffs), grants Gameplay Tags, applies cooldowns, and triggers Gameplay Cues.

- **Module:** `GameplayAbilities` (`PublicDependencyModuleNames.Add("GameplayAbilities");`)
- **Include:** `#include "GameplayEffect.h"`
- **Category:** GAS & Gameplay Tags
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGameplayEffect/

## Overview

UGameplayEffect is never instantiated per-application; instead, you author Blueprint data assets (Instant, HasDuration, or Infinite) and apply lightweight FGameplayEffectSpec structs via UAbilitySystemComponent. In UE 5.9, Gameplay Effects use modular UGameplayEffectComponent pieces (like UTargetTagsGameplayEffectComponent and UAssetTagsGameplayEffectComponent).

**When to use:** Use UGameplayEffect for every stat change, damage hit, heal, buff, debuff, poison DoT, passive stat boost, ability cost, and cooldown in a GAS project — never mutate AttributeSet base values directly from gameplay code.

## Key Properties

- `DurationPolicy` (`EGameplayEffectDurationType`): Instant (permanent base change like damage), HasDuration (timed buff/cooldown), or Infinite (equipped gear).
- `Modifiers` (`TArray<FGameplayModifierInfo>`): Attribute modifications (Add, Multiply, Override) driven by ScalableFloats, Attribute captures, or SetByCaller tags.
- `Period` (`FScalableFloat`): Tick interval in seconds for periodic effects (e.g. burn damage every 0.5s).

## Core Functions

### MakeOutgoingSpec (via ASC)

```cpp
FGameplayEffectSpecHandle MakeOutgoingSpec(TSubclassOf<UGameplayEffect> GameplayEffectClass, float Level, FGameplayEffectContextHandle Context) const
```

Builds a runtime FGameplayEffectSpec from a UGameplayEffect Blueprint class, ready to attach SetByCaller values before applying.

- `GameplayEffectClass`: TSubclassOf<UGameplayEffect> asset (e.g. GE_Damage or GE_HasteBuff).
- `Level`: Effect level used to look up CurveTable scaling values.
- `Context`: FGameplayEffectContextHandle containing instigator, causer, and optional FHitResult.

**Blueprint node:** Make Outgoing Spec

**Gotcha:** Pass your FHitResult into Context.AddHitResult(Hit) so damage calculations and Gameplay Cues know exact impact location and surface normal.

```cpp
FGameplayEffectContextHandle Context = SourceASC->MakeEffectContext();
Context.AddHitResult(HitResult);
FGameplayEffectSpecHandle SpecHandle = SourceASC->MakeOutgoingSpec(BurnEffectClass, AbilityLevel, Context);
```

### SetSetByCallerMagnitude (on FGameplayEffectSpec)

```cpp
void SetSetByCallerMagnitude(FGameplayTag DataTag, float Magnitude)
```

Injects a dynamic runtime number (such as weapon damage or shield amount) into a Gameplay Effect modifier configured with SetByCaller.

- `DataTag`: FGameplayTag configured on the GE modifier (e.g. Data.Damage.Fire).
- `Magnitude`: Runtime float value (negative for Health reduction, positive for Damage meta-attribute).

**Blueprint node:** Assign Tag Set by Caller Magnitude

**Gotcha:** If the DataTag does not match the tag configured on the GE modifier, GAS logs a warning and uses 0.0.

```cpp
if (SpecHandle.IsValid())
{
    SpecHandle.Data->SetSetByCallerMagnitude(FGameplayTag::RequestGameplayTag(TEXT("Data.Damage")), WeaponDamage);
    SourceASC->ApplyGameplayEffectSpecToTarget(*SpecHandle.Data.Get(), TargetASC);
}
```

### GetAssetTags

```cpp
const FGameplayTagContainer& GetAssetTags() const
```

Returns the Gameplay Tags identifying this Gameplay Effect asset (e.g. Effect.Debuff.Burn) — updated UE 5.9 accessor replacing legacy InheritableGameplayEffectTags.

**Blueprint node:** Get Asset Tags

**Gotcha:** In UE 5.9, author asset/granted tags via UAssetTagsGameplayEffectComponent and UTargetTagsGameplayEffectComponent rather than deprecated direct tag containers.

```cpp
const FGameplayTag BurnTag = FGameplayTag::RequestGameplayTag(TEXT("Effect.Debuff.Burn"));
if (EffectSpec.Def && EffectSpec.Def->GetAssetTags().HasTag(BurnTag))
{
    PlayBurnReaction();
}
```

### RemoveActiveGameplayEffect (via ASC)

```cpp
bool RemoveActiveGameplayEffect(FActiveGameplayEffectHandle Handle, int32 StacksToRemove = -1)
```

Removes an active Infinite or HasDuration Gameplay Effect (such as unequipping an armor buff or cleansing a debuff).

- `Handle`: FActiveGameplayEffectHandle returned when the effect was applied.
- `StacksToRemove`: -1 removes all stacks; positive number removes only that many stacks.

**Blueprint node:** Remove Active Gameplay Effect

**Gotcha:** Always save the FActiveGameplayEffectHandle when applying Infinite effects (like equipment stats) so you can cleanly remove them later.

```cpp
if (EquippedBuffHandle.IsValid())
{
    AbilitySystemComp->RemoveActiveGameplayEffect(EquippedBuffHandle);
    EquippedBuffHandle.Invalidate();
}
```
