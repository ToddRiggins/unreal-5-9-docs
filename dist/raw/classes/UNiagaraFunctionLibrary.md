# UNiagaraFunctionLibrary — Unreal Engine 5.9 Class Reference

> Static helper library for spawning one-shot or attached Niagara VFX in the world with built-in component pooling.

- **Module:** `Niagara` (`PublicDependencyModuleNames.Add("Niagara");`)
- **Include:** `#include "NiagaraFunctionLibrary.h"`
- **Category:** Audio & VFX
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UNiagaraFunctionLibrary/

## Overview

UNiagaraFunctionLibrary is the VFX counterpart to UGameplayStatics::PlaySoundAtLocation(). Instead of manually creating and registering UNiagaraComponents for every bullet impact, explosion, or muzzle flash, call SpawnSystemAtLocation() or SpawnSystemAttached() with ENCPoolMethod::AutoRelease for fast, zero-hitch pooling.

**When to use:** Use UNiagaraFunctionLibrary for all dynamic, event-driven VFX spawns (impacts, muzzle flashes, spell hits, footsteps).

## Core Functions

### SpawnSystemAtLocation

```cpp
static UNiagaraComponent* SpawnSystemAtLocation(const UObject* WorldContextObject, UNiagaraSystem* SystemTemplate, FVector Location, FRotator Rotation = FRotator::ZeroRotator, FVector Scale = FVector(1.f), bool bAutoDestroy = true, bool bAutoActivate = true, ENCPoolMethod PoolingMethod = ENCPoolMethod::None, bool bPreCullCheck = true)
```

Spawns a Niagara System at a world position and orientation, returning the UNiagaraComponent* so you can set User Parameters immediately.

- `WorldContextObject`: Any UObject with a valid World (typically this).
- `SystemTemplate`: UNiagaraSystem asset to spawn.
- `Location / Rotation / Scale`: World-space transform for the effect.
- `bAutoDestroy`: Cleans up automatically once finished (ignored when pooled).
- `PoolingMethod`: Pass ENCPoolMethod::AutoRelease for high-frequency impacts/sparks to reuse components.

**Blueprint node:** Spawn System at Location

**Gotcha:** Pass ENCPoolMethod::AutoRelease for bullet hits, footsteps, and sparks so Unreal pools components instead of allocating and garbage-collecting them every shot.

```cpp
if (ImpactVFX)
{
    UNiagaraComponent* FX = UNiagaraFunctionLibrary::SpawnSystemAtLocation(
        this,
        ImpactVFX,
        Hit.ImpactPoint,
        Hit.ImpactNormal.Rotation(),
        FVector::OneVector,
        /*bAutoDestroy=*/true,
        /*bAutoActivate=*/true,
        ENCPoolMethod::AutoRelease);
}
```

### SpawnSystemAttached

```cpp
static UNiagaraComponent* SpawnSystemAttached(UNiagaraSystem* SystemTemplate, USceneComponent* AttachToComponent, FName AttachPointName, FVector Location, FRotator Rotation, EAttachLocation::Type LocationType, bool bAutoDestroy, bool bAutoActivate = true, ENCPoolMethod PoolingMethod = ENCPoolMethod::None, bool bPreCullCheck = true)
```

Spawns a Niagara System attached to a USceneComponent or skeletal mesh socket (such as a weapon muzzle or character hand).

- `SystemTemplate`: UNiagaraSystem asset to spawn.
- `AttachToComponent`: Parent component (e.g. WeaponMesh).
- `AttachPointName`: Socket or bone name (e.g. "MuzzleSocket", or NAME_None).
- `Location / Rotation`: Relative or world offset based on LocationType.
- `LocationType`: Usually EAttachLocation::SnapToTarget or KeepRelativeOffset.

**Blueprint node:** Spawn System Attached

**Gotcha:** Use EAttachLocation::SnapToTarget for muzzle flashes and hand-cast spells so they lock cleanly onto the socket.

```cpp
UNiagaraFunctionLibrary::SpawnSystemAttached(
    MuzzleFlashVFX,
    WeaponMesh,
    FName("Muzzle"),
    FVector::ZeroVector,
    FRotator::ZeroRotator,
    EAttachLocation::SnapToTarget,
    /*bAutoDestroy=*/true,
    /*bAutoActivate=*/true,
    ENCPoolMethod::AutoRelease);
```

### OverrideSystemUserVariableStaticMesh

```cpp
static void OverrideSystemUserVariableStaticMesh(UNiagaraComponent* NiagaraSystem, const FString& OverrideName, UStaticMesh* StaticMesh)
```

Binds a runtime UStaticMesh to a Niagara Static Mesh Data Interface User Parameter (e.g. shattering or dissolving an arbitrary prop mesh).

- `NiagaraSystem`: Live UNiagaraComponent instance.
- `OverrideName`: Name of the Static Mesh User Parameter.
- `StaticMesh`: Mesh asset to sample particles from.

**Blueprint node:** Set Niagara Static Mesh Component / Override User Variable Static Mesh

**Gotcha:** Make sure "Allow CPU Access" is enabled on the Static Mesh if your Niagara emitter samples it on the CPU.

```cpp
UNiagaraFunctionLibrary::OverrideSystemUserVariableStaticMesh(DissolveFX, TEXT("User.SourceMesh"), PropMeshComp->GetStaticMesh());
```

### SetTextureObject

```cpp
static void SetTextureObject(UNiagaraComponent* NiagaraSystem, const FString& OverrideName, UTexture* Texture)
```

Assigns a runtime UTexture (or UTextureRenderTarget2D) to a Niagara Texture User Parameter.

- `NiagaraSystem`: Live UNiagaraComponent instance.
- `OverrideName`: Texture User Parameter name.
- `Texture`: Texture or Render Target to bind.

**Blueprint node:** Set Texture Object

**Gotcha:** Great for feeding dynamic Render Targets (like snow footprints or shockwave masks) directly into GPU Niagara emitters.

```cpp
UNiagaraFunctionLibrary::SetTextureObject(FluidFX, TEXT("User.HeightMask"), DynamicRenderTarget);
```
