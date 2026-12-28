# UInvalidationBox — Unreal Engine 5.9 Class Reference

> Container that caches the painted output of its children and only repaints them when something actually changes.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Components/InvalidationBox.h"`
- **Category:** UMG Polish & Custom Slate Widgets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UInvalidationBox/

## Overview

Every frame, UMG normally walks and paints widgets. UInvalidationBox caches the draw elements of its children. As long as nothing inside changes (no text, visibility, or layout change), the cached result is reused, which saves CPU time in Slate. When a child changes, the cache is invalidated and rebuilt.

**When to use:** Wrap complex HUD panels whose contents change rarely, such as an inventory grid or a settings page, to reduce UI tick and paint cost.

## Key Properties

- `bCanCache` (`bool`): Whether caching is enabled. Turn it off to debug invalidation problems.

## Core Functions

### InvalidateCache

```cpp
void InvalidateCache()
```

Marks the cached content dirty so it is repainted.

**Blueprint node:** Invalidate Cache

**Gotcha:** Custom-painted content that changes without going through UMG properties may need a manual invalidation.

```cpp
CustomRadarBox->InvalidateCache();
```

### SetCanCache

```cpp
void SetCanCache(bool bCanCache)
```

Enables or disables caching for this box.

- `bCanCache (bool)`: True to cache child painting.

**Blueprint node:** Set Can Cache

**Gotcha:** If content animates every frame, caching gives no benefit and can add overhead.

```cpp
InventoryInvalidation->SetCanCache(!bIsAnimating);
```

### GetCanCache

```cpp
bool GetCanCache() const
```

Returns whether caching is currently enabled.

**Blueprint node:** Get Can Cache

**Gotcha:** Use Stat Slate and Widget Reflector to confirm caching actually helps.

```cpp
UE_LOG(LogTemp, Log, TEXT("Inventory cache: %s"), InventoryInvalidation->GetCanCache() ? TEXT("on") : TEXT("off"));
```
