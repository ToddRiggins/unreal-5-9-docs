# UFoliageType — Unreal Engine 5.9 Class Reference

> The foliage type asset that describes how one kind of foliage is scaled, spaced, and placed.

- **Module:** `Foliage` (`PublicDependencyModuleNames.Add("Foliage");`)
- **Include:** `#include "FoliageType.h"`
- **Category:** Learning Path Essentials
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UFoliageType/

## Overview

UFoliageType stores placement rules for foliage: scale ranges, radius, density, and whether instances spawn in shade. Foliage painting and procedural placement use these settings when adding instances to the world.

**When to use:** Use UFoliageType when you need the placement settings of a foliage asset, such as its radius or random scale.

## Core Functions

### GetRandomScale

```cpp
FVector3f GetRandomScale()
```

Returns a random scale based on the foliage type's scale settings.

**Gotcha:** Use the returned scale when spawning matching instances yourself so they follow the asset's scale range.

```cpp
const FVector3f Scale = BushFoliage->GetRandomScale();
BushMesh->SetWorldScale3D(FVector(Scale));
```

### GetRadius

```cpp
float GetRadius(bool bInSingleInstanceMode) const
```

Returns the radius used to keep foliage instances apart.

- `bInSingleInstanceMode`: True when placing a single instance rather than a painted cluster.

**Gotcha:** A larger radius means fewer overlapping instances.

```cpp
const float MinDistance = GrassFoliage->GetRadius(false);
```

### GetMaxRadius

```cpp
float GetMaxRadius()
```

Returns the maximum radius of this foliage type.

**Gotcha:** Use this for broad overlap checks before doing a precise placement test.

```cpp
const float TreeRadius = TreeFoliage->GetMaxRadius();
```

### GetSpawnsInShade

```cpp
bool GetSpawnsInShade()
```

Returns whether this foliage type is allowed to spawn in shade.

**Gotcha:** This is a placement filter, not a lighting query you should run every frame.

```cpp
if (!MushroomFoliage->GetSpawnsInShade() && bPointIsShaded)
{
    return;
}
```
