# UMaterialInstanceDynamic — Unreal Engine 5.9 Class Reference

> Runtime-modifiable material instance for animating shader parameters (hit flashes, dissolve wipes, team colors, dynamic textures) per actor.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Materials/MaterialInstanceDynamic.h"`
- **Category:** Systems, Rendering & Net
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMaterialInstanceDynamic/

## Overview

UMaterialInstanceDynamic (MID) lets C++ and Blueprints tweak Scalar, Vector/Color, and Texture parameters on a single mesh without affecting every other actor sharing the same base Material or Material Instance. Create it once in BeginPlay (or OnConstruction) via UPrimitiveComponent::CreateDynamicMaterialInstance() and cache the pointer in a UPROPERTY.

**When to use:** Use UMaterialInstanceDynamic for per-actor runtime visual effects: damage hit-flashes, shield ripples, dissolve shaders, health-colored decals, or dynamic UI materials. If hundreds of identical meshes only need 1–2 floats changed, consider Per-Instance Custom Primitive Data (SetCustomPrimitiveDataFloat) to avoid breaking draw-call batching.

## Key Properties

- `Parent` (`TObjectPtr<UMaterialInterface>`): Base Material or Material Instance Constant this dynamic instance inherits from.

## Core Functions

### Create / CreateDynamicMaterialInstance

```cpp
static UMaterialInstanceDynamic* Create(UMaterialInterface* ParentMaterial, UObject* InOuter, FName Name = NAME_None)
```

Creates a new UMaterialInstanceDynamic from a parent material (or call MeshComp->CreateDynamicMaterialInstance(ElementIndex) to create and assign it in one step).

- `ParentMaterial`: Base UMaterial or UMaterialInstanceConstant.
- `InOuter`: Owner UObject (typically this) so GC lifetime is tied to your actor.

**Blueprint node:** Create Dynamic Material Instance

**Gotcha:** Store the returned UMaterialInstanceDynamic* in a UPROPERTY() member variable — otherwise Garbage Collection will destroy it!

```cpp
// In header: UPROPERTY(Transient) TObjectPtr<UMaterialInstanceDynamic> BodyMID;
void AEnemyCharacter::BeginPlay()
{
    Super::BeginPlay();
    BodyMID = GetMesh()->CreateDynamicMaterialInstance(/*ElementIndex=*/0);
}
```

### SetScalarParameterValue

```cpp
void SetScalarParameterValue(FName ParameterName, float Value)
```

Updates a named float Scalar Parameter on the material (such as DissolveAmount, EmissiveStrength, or HitFlash).

- `ParameterName`: Exact FName of the Scalar Parameter node in the Material Graph.
- `Value`: New float value.

**Blueprint node:** Set Scalar Parameter Value

**Gotcha:** If the parameter name does not exist in the Material Graph, SetScalarParameterValue silently does nothing — double-check spelling.

```cpp
if (BodyMID)
{
    DissolveAlpha = FMath::Min(1.f, DissolveAlpha + DeltaTime * 0.8f);
    BodyMID->SetScalarParameterValue(FName("DissolveAmount"), DissolveAlpha);
}
```

### SetVectorParameterValue

```cpp
void SetVectorParameterValue(FName ParameterName, FLinearColor Value)
```

Updates a named Vector/Color Parameter on the material (such as TeamColor, RimGlow, or WorldHitOrigin).

- `ParameterName`: Exact FName of the Vector Parameter node in the Material Graph.
- `Value`: FLinearColor (RGBA) value.

**Blueprint node:** Set Vector Parameter Value

**Gotcha:** Accepts FLinearColor (not FColor) — values above 1.0 work for HDR emissive colors.

```cpp
if (BodyMID)
{
    BodyMID->SetVectorParameterValue(FName("TeamEmissive"), FLinearColor(0.1f, 1.8f, 3.5f, 1.f));
}
```

### SetTextureParameterValue

```cpp
void SetTextureParameterValue(FName ParameterName, UTexture* Value)
```

Swaps a Texture Sample Parameter at runtime (for example, binding a live SceneCapture2D Render Target onto a security monitor).

- `ParameterName`: Exact FName of the Texture Parameter node.
- `Value`: UTexture2D or UTextureRenderTarget2D pointer.

**Blueprint node:** Set Texture Parameter Value

**Gotcha:** Ensure the Material node is converted to a TextureSampleParameter2D (right-click > Convert to Parameter) rather than a plain TextureSample.

```cpp
if (MonitorMID && SecurityCamRenderTarget)
{
    MonitorMID->SetTextureParameterValue(FName("ScreenTex"), SecurityCamRenderTarget);
}
```
