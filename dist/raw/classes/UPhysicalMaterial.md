# UPhysicalMaterial — Unreal Engine 5.9 Class Reference

> Defines a surface's physical properties — friction, bounciness (restitution), density, and SurfaceType (Wood, Metal, Flesh, Mud) for footsteps and impact VFX.

- **Module:** `PhysicsCore` (`PublicDependencyModuleNames.Add("PhysicsCore");`)
- **Include:** `#include "PhysicalMaterials/PhysicalMaterial.h"`
- **Category:** Physics & Chaos
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPhysicalMaterial/

## Overview

UPhysicalMaterial is assigned to Materials, Static Meshes, Landscape layers, or Physics Assets. Chaos reads its Friction, Restitution, and Density during collisions, while your gameplay code reads its SurfaceType enum (EPhysicalSurface) from FHitResult::PhysMaterial to play metal sparks, wood splinters, or snow footsteps. Add "PhysicsCore" to Build.cs.

**When to use:** Use UPhysicalMaterial for every surface-driven system: footsteps, bullet impact decals/sounds, slippery ice floors, bouncy rubber balls, and vehicle tire grip.

## Key Properties

- `Friction` (`float`): Surface friction coefficient (0 = ice, 0.7 = concrete, >1.0 = high-grip rubber).
- `Restitution` (`float`): Bounciness coefficient from 0.0 (no bounce) to 1.0 (perfectly elastic).
- `Density` (`float`): Material density in g/cm³ used to calculate rigid-body mass automatically.
- `SurfaceType` (`TEnumAsByte<EPhysicalSurface>`): Custom surface tag configured in Project Settings -> Physics -> Physical Surface.

## Key Lifecycle Events

- `DetermineSurfaceType(const UPhysicalMaterial* PhysicalMaterial)`: Static helper that safely returns SurfaceType_Default if PhysicalMaterial is null.

## Core Functions

### DetermineSurfaceType

```cpp
static EPhysicalSurface DetermineSurfaceType(const UPhysicalMaterial* PhysicalMaterial)
```

Safely extracts the EPhysicalSurface enum from a UPhysicalMaterial pointer, falling back to SurfaceType_Default when null.

- `PhysicalMaterial`: Pointer from FHitResult::PhysMaterial.Get() (may be nullptr).

**Blueprint node:** Get Surface Type

**Gotcha:** For FHitResult::PhysMaterial to be populated, you MUST set FCollisionQueryParams::bReturnPhysicalMaterial = true before running the line trace!

```cpp
FCollisionQueryParams Params;
Params.bReturnPhysicalMaterial = true;
FHitResult Hit;
if (GetWorld()->LineTraceSingleByChannel(Hit, Start, End, ECC_Visibility, Params))
{
    const EPhysicalSurface Surface = UPhysicalMaterial::DetermineSurfaceType(Hit.PhysMaterial.Get());
    if (Surface == SurfaceType1) // e.g., Metal
    {
        UGameplayStatics::PlaySoundAtLocation(this, MetalStepSound, Hit.ImpactPoint);
    }
}
```

### StaticClass

```cpp
static UClass* StaticClass()
```

Returns the reflected UClass for UPhysicalMaterial when assigning or overriding physical materials at runtime.

**Blueprint node:** Physical Material Class

**Gotcha:** Remember to add "PhysicsCore" to PublicDependencyModuleNames in Build.cs before including PhysicalMaterials/PhysicalMaterial.h.

```cpp
if (IcePhysMat && FloorMesh)
{
    FloorMesh->SetPhysMaterialOverride(IcePhysMat);
}
```

### GetFName

```cpp
FName GetFName() const
```

Returns the asset name of the Physical Material for debug logging or data-table lookups.

**Blueprint node:** Get Object Name

**Gotcha:** Prefer switching on SurfaceType (EPhysicalSurface) over string-comparing asset names so designers can create multiple metal materials safely.

```cpp
if (const UPhysicalMaterial* PM = Hit.PhysMaterial.Get())
{
    UE_LOG(LogTemp, Log, TEXT("Hit PhysMat: %s (Surface=%d)"), *PM->GetName(), (int32)PM->SurfaceType);
}
```

### IsValidLowLevel

```cpp
bool IsValidLowLevel() const
```

Checks whether the Physical Material UObject pointer is valid before reading properties in low-level physics callbacks.

**Blueprint node:** Is Valid

**Gotcha:** In gameplay code, prefer Hit.PhysMaterial.IsValid() on the TWeakObjectPtr<UPhysicalMaterial> stored in FHitResult.

```cpp
const float SurfaceFriction = Hit.PhysMaterial.IsValid() ? Hit.PhysMaterial->Friction : 0.7f;
```
