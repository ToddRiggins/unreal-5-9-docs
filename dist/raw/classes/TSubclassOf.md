# TSubclassOf — Unreal Engine 5.9 Class Reference

> Type-safe UClass* wrapper that restricts Details-panel dropdowns and C++ assignments to subclasses of a specific base class (e.g. TSubclassOf<AProjectile>).

- **Module:** `CoreUObject` (`PublicDependencyModuleNames.Add("CoreUObject");`)
- **Include:** `#include "Templates/SubclassOf.h"`
- **Category:** Core C++ Types & Smart Pointers
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/TSubclassOf/

## Overview

TSubclassOf<TClass> wraps a UClass* with compile-time and editor-time type safety. When exposed as a UPROPERTY(EditDefaultsOnly), the Unreal Editor Details panel automatically filters the class picker to show only TClass and its Blueprint/C++ subclasses — preventing designers from accidentally assigning a GameMode where a Projectile class is expected.

**When to use:** Use TSubclassOf<T> for every spawnable Actor class, Widget class, GameplayAbility class, DamageType class, or GameplayEffect class property.

## Core Functions

### Get

```cpp
UClass* Get() const
```

Returns the stored UClass* (guaranteed to be a subclass of TClass, or nullptr if unset).

**Blueprint node:** Class Reference pin

**Gotcha:** Always null-check a TSubclassOf property before passing it to SpawnActor() or CreateWidget() — an unassigned dropdown is nullptr!

```cpp
UPROPERTY(EditDefaultsOnly, Category = "Combat")
TSubclassOf<AMyProjectile> ProjectileClass;

void AMyWeapon::Fire()
{
    if (!ProjectileClass) return;
    GetWorld()->SpawnActor<AMyProjectile>(ProjectileClass, MuzzleLoc, MuzzleRot);
}
```

### GetDefaultObject

```cpp
TClass* GetDefaultObject() const
```

Returns the Class Default Object (CDO) typed as TClass* so you can read default stats (cost, icon, max health) without spawning an instance!

**Blueprint node:** Get Class Defaults

**Gotcha:** NEVER mutate properties on a Class Default Object at runtime — treat the returned CDO as read-only!

```cpp
if (const AMyEnemy* EnemyCDO = EnemyClass.GetDefaultObject())
{
    const int32 Bounty = EnemyCDO->DefaultBountyGold;
}
```
