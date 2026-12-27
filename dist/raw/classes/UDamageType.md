# UDamageType — Unreal Engine 5.9 Class Reference

> Lightweight data class that tags incoming engine damage with elemental type, impulse strength, and falloff rules without allocating per-hit objects.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "GameFramework/DamageType.h"`
- **Category:** Combat, Damage & GAS Execution
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UDamageType/

## Overview

UDamageType defines metadata about a category of damage—such as fire, explosive, piercing, or fall damage—passed as a TSubclassOf<UDamageType> to UGameplayStatics::ApplyDamage and AActor::TakeDamage. Because Unreal reads the Class Default Object (CDO) rather than instantiating one per hit, UDamageType is zero-allocation at runtime and works seamlessly across C++ and Blueprints.

**When to use:** Subclass UDamageType when using Unreal's built-in ApplyDamage/TakeDamage pipeline and you need damage categories, physics impulse multipliers, or custom flags like bIgnoresArmor.

## Key Properties

- `bCausedByWorld` (`uint32`): True if the damage comes from world hazards like lava or kill volumes rather than an instigator pawn.
- `bScaleMomentumByMass` (`uint32`): Whether DamageImpulse scales with the hit body's mass when knocking back ragdolls.
- `DamageImpulse` (`float`): Magnitude of physics impulse applied to a ragdoll or simulating mesh on impact.
- `DestructibleImpulse` (`float`): Impulse magnitude applied to Chaos Geometry Collections when this damage hits.

## Key Lifecycle Events

- `GetDefaultObject()`: Engine damage functions read the CDO directly; UDamageType objects are not spawned per hit.

## Core Functions

### GetDefaultObject

```cpp
const UDamageType* GetDefaultObject<UDamageType>()
```

Retrieves the shared immutable Class Default Object for a damage type class inside TakeDamage or damage handlers.

**Blueprint node:** Get Class Defaults (DamageTypeClass)

**Gotcha:** Never mutate properties on the CDO at runtime; treat UDamageType properties as read-only static configuration.

```cpp
float AMyCharacter::TakeDamage(float DamageAmount, const FDamageEvent& DamageEvent, AController* EventInstigator, AActor* DamageCauser)
{
    const UDamageType* DmgType = DamageEvent.DamageTypeClass ? DamageEvent.DamageTypeClass->GetDefaultObject<UDamageType>() : GetDefault<UDamageType>();
    if (DmgType && DmgType->bCausedByWorld)
    {
        return Super::TakeDamage(DamageAmount, DamageEvent, EventInstigator, DamageCauser);
    }
    return Super::TakeDamage(DamageAmount * ArmorMultiplier, DamageEvent, EventInstigator, DamageCauser);
}
```

### IsA

```cpp
bool IsA(const UClass* SomeBase) const
```

Tests whether an incoming DamageType CDO inherits from a specific elemental or category subclass.

- `SomeBase`: Base UDamageType subclass to test against.

**Blueprint node:** Class Is Child Of

**Gotcha:** Null-check the DamageType pointer before calling IsA, as callers can pass nullptr for generic untyped damage.

```cpp
if (const UDamageType* DmgType = DamageEvent.DamageTypeClass ? DamageEvent.DamageTypeClass->GetDefaultObject<UDamageType>() : nullptr)
{
    if (DmgType->IsA(UFireDamageType::StaticClass()))
    {
        DamageAmount *= (1.0f - FireResistance);
    }
}
```

### StaticClass

```cpp
static UClass* StaticClass()
```

Returns the UClass reflection descriptor for passing a damage type into UGameplayStatics::ApplyDamage or ApplyRadialDamage.

**Blueprint node:** Select Class (DamageTypeClass pin)

**Gotcha:** If you configure damage properties in a Blueprint subclass, expose a TSubclassOf<UDamageType> UPROPERTY instead of hardcoding StaticClass().

```cpp
UGameplayStatics::ApplyRadialDamage(
    this,
    85.0f,
    GetActorLocation(),
    450.0f,
    UExplosiveDamageType::StaticClass(),
    IgnoredActors,
    this,
    GetInstigatorController(),
    false
);
```

### GetClass

```cpp
UClass* GetClass() const
```

Returns the concrete runtime UClass of a damage type instance for logging, kill feeds, or analytics.

**Blueprint node:** Get Class

**Gotcha:** When replicating kill-feed events, send the UClass* (or a GameplayTag) rather than a raw UDamageType* object pointer.

```cpp
if (const UDamageType* DmgType = DamageEvent.DamageTypeClass ? DamageEvent.DamageTypeClass->GetDefaultObject<UDamageType>() : nullptr)
{
    UE_LOG(LogTemp, Log, TEXT("Hit by damage type: %s (Impulse: %.1f)"), *DmgType->GetClass()->GetName(), DmgType->DamageImpulse);
}
```
