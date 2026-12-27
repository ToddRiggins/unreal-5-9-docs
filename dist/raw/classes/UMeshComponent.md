# UMeshComponent — Unreal Engine 5.9 Class Reference

> Common base class for all renderable mesh components (Static, Skeletal, Dynamic, Procedural) providing unified material slot and parameter APIs.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Components/MeshComponent.h"`
- **Category:** Materials, Mesh Bases & Post-Process
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMeshComponent/

## Overview

UMeshComponent sits directly above UStaticMeshComponent, USkinnedMeshComponent, and UDynamicMeshComponent. Writing gameplay helpers against UMeshComponent lets your highlight, dissolve, hit-flash, and team-color systems work automatically on props, characters, and procedural meshes alike.

**When to use:** Use UMeshComponent in generic visual-feedback code (hit flashes, stealth cloaks, material swaps) so one function handles both static props and animated characters.

## Key Lifecycle Events

- `SetScalarParameterValueOnMaterials(FName, float)`: Updates a scalar parameter across every material slot without manually creating MIDs first.

## Core Functions

### SetScalarParameterValueOnMaterials

```cpp
void SetScalarParameterValueOnMaterials(const FName ParameterName, const float ParameterValue)
```

Automatically creates dynamic material instances as needed and sets a scalar parameter on all material slots of this mesh.

- `ParameterName`: Scalar parameter name in the material.
- `ParameterValue`: Float value to apply.

**Blueprint node:** Set Scalar Parameter Value on Materials

**Gotcha:** This is the fastest one-liner in Unreal for dissolve fades, damage flashes, or wetness across multi-slot character meshes.

```cpp
for (UMeshComponent* Mesh : MeshComponents)
{
    Mesh->SetScalarParameterValueOnMaterials(FName(TEXT("HitFlash")), 1.0f);
}
```

### SetVectorParameterValueOnMaterials

```cpp
void SetVectorParameterValueOnMaterials(const FName ParameterName, const FVector ParameterValue)
```

Sets a 3-channel vector parameter across every material slot on the mesh component.

- `ParameterName`: Vector parameter name in the material.
- `ParameterValue`: FVector (RGB) value to apply.

**Blueprint node:** Set Vector Parameter Value on Materials

**Gotcha:** Notice this takes FVector (RGB) rather than FLinearColor; if you need Alpha too, create a UMaterialInstanceDynamic and call SetVectorParameterValue(Name, LinearColor).

```cpp
MeshComp->SetVectorParameterValueOnMaterials(FName(TEXT("TeamColor")), FVector(0.1f, 0.75f, 1.0f));
```

### GetMaterials

```cpp
virtual TArray<UMaterialInterface*> GetMaterials() const
```

Returns an array of all materials currently assigned across every slot on this mesh component.

**Blueprint node:** Get Materials

**Gotcha:** Save the array returned by GetMaterials() before applying a temporary override material (like petrification or hologram) so you can restore original materials cleanly.

```cpp
SavedMaterials = MeshComp->GetMaterials();
for (int32 i = 0; i < SavedMaterials.Num(); ++i)
{
    MeshComp->SetMaterial(i, HologramMaterial);
}
```

### GetMaterialSlotNames

```cpp
virtual TArray<FName> GetMaterialSlotNames() const
```

Returns the artist-authored slot names (such as Head, Armor, Visor) on the underlying mesh.

**Blueprint node:** Get Material Slot Names

**Gotcha:** Prefer SetMaterialByName(SlotName, Mat) over hardcoded integer indices when swapping specific parts like a character's visor.

```cpp
if (MeshComp->GetMaterialSlotNames().Contains(FName(TEXT("Visor"))))
{
    MeshComp->SetMaterialByName(FName(TEXT("Visor")), DamagedVisorMat);
}
```
