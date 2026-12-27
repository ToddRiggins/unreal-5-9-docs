# UNetPushModelHelpers — Unreal Engine 5.9 Class Reference

> Helper library for Unreal's Push Model networking — letting you explicitly mark replicated properties dirty so the server skips polling unchanged properties every tick.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Net/NetPushModelHelpers.h"`
- **Category:** Networking & Online
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UNetPushModelHelpers/

## Overview

By default, Unreal's server compares every replicated property on every actor against shadow memory every frame. With Push Model enabled (net.IsPushModelEnabled=1 and bIsPushBased=true in GetLifetimeReplicatedProps), the server skips properties entirely until you call MARK_PROPERTY_DIRTY_FROM_NAME() in C++ or MarkPropertyDirty() via UNetPushModelHelpers. This dramatically cuts dedicated server CPU usage.

**When to use:** Use Push Model and UNetPushModelHelpers on frequently spawned or property-heavy replicated actors (characters, inventory items, projectiles, world props) to cut server replication CPU cost.

## Core Functions

### MarkPropertyDirty

```cpp
static void MarkPropertyDirty(UObject* Object, FName PropertyName)
```

Marks a named Push-Model replicated property on Object as dirty so it will be serialized on the next replication pass.

- `Object`: The replicated actor or subobject whose property changed.
- `PropertyName`: Exact FName of the UPROPERTY marked with bIsPushBased = true.

**Blueprint node:** Mark Property Dirty

**Gotcha:** In C++, prefer the compile-time-checked macro MARK_PROPERTY_DIRTY_FROM_NAME(AMyActor, Health, this) (from Net/Core/PushModel/PushModel.h) to catch typos at compile time.

```cpp
void AMyHero::SetHealth(float NewHealth)
{
    if (HasAuthority() && !FMath::IsNearlyEqual(Health, NewHealth))
    {
        Health = NewHealth;
        UNetPushModelHelpers::MarkPropertyDirty(this, GET_MEMBER_NAME_CHECKED(AMyHero, Health));
    }
}
```

### MarkPropertyDirtyFromRepIndex

```cpp
static void MarkPropertyDirtyFromRepIndex(UObject* Object, int32 RepIndex, FName PropertyName)
```

Faster overload that marks a Push-Model property dirty using its precomputed replication index.

- `Object`: The replicated actor or subobject.
- `RepIndex`: Cached FProperty::RepIndex of the property.
- `PropertyName`: Property name for validation/logging.

**Blueprint node:** Mark Property Dirty From Rep Index

**Gotcha:** Only valid for properties registered with FDoRepLifetimeParams{ .bIsPushBased = true } in GetLifetimeReplicatedProps().

```cpp
void AMyHero::GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const
{
    Super::GetLifetimeReplicatedProps(OutLifetimeProps);
    FDoRepLifetimeParams Params;
    Params.bIsPushBased = true;
    DOREPLIFETIME_WITH_PARAMS_FAST(AMyHero, Health, Params);
}
```
