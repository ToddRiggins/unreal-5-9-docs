# ADynamicMeshActor — Unreal Engine 5.9 Class Reference

> Ready-made actor that owns a UDynamicMeshComponent, ideal for spawning procedurally generated meshes at runtime.

- **Module:** `GeometryFramework` (`PublicDependencyModuleNames.Add("GeometryFramework");`)
- **Include:** `#include "DynamicMeshActor.h"`
- **Category:** Procedural Mesh & Geometry Scripting
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ADynamicMeshActor/

## Overview

ADynamicMeshActor is a simple actor whose root component is a UDynamicMeshComponent. Instead of creating an actor and adding a dynamic mesh component yourself, spawn an ADynamicMeshActor and edit its mesh through GetDynamicMeshComponent()->GetDynamicMesh(). It also owns a compute mesh pool used by editor tools for temporary meshes.

**When to use:** Spawn ADynamicMeshActor when gameplay needs a new mesh object in the world that is generated or modified at runtime, such as a destructible chunk, a drawn shape, or a voxel model converted to triangles.

## Key Properties

- `DynamicMeshComponent` (`TObjectPtr<UDynamicMeshComponent>`): The root component that holds and renders the dynamic mesh.
- `bEnableComputeMeshPool` (`bool`): Whether the actor keeps a pool of temporary meshes for compute operations.

## Core Functions

### GetDynamicMeshComponent

```cpp
UDynamicMeshComponent* GetDynamicMeshComponent() const
```

Returns the actor's dynamic mesh component so you can edit or configure the mesh.

**Blueprint node:** Get Dynamic Mesh Component

**Gotcha:** The component owns a UDynamicMesh; edit that object, then call NotifyMeshUpdated() on the component if you changed the raw mesh yourself.

```cpp
ADynamicMeshActor* MeshActor = GetWorld()->SpawnActor<ADynamicMeshActor>(Location, FRotator::ZeroRotator);
UDynamicMeshComponent* MeshComp = MeshActor->GetDynamicMeshComponent();
UDynamicMesh* Mesh = MeshComp->GetDynamicMesh();
MeshComp->SetCollisionEnabled(ECollisionEnabled::QueryAndPhysics);
```

### GetComputeMeshPool

```cpp
UDynamicMeshPool* GetComputeMeshPool()
```

Returns the actor's pool of reusable temporary UDynamicMesh objects, creating it on first use.

**Blueprint node:** Get Compute Mesh Pool

**Gotcha:** Meshes taken from the pool should be returned with ReleaseAllComputeMeshes() when the operation finishes.

```cpp
UDynamicMeshPool* Pool = MeshActor->GetComputeMeshPool();
UDynamicMesh* Scratch = Pool->RequestMesh();
// ... fill Scratch and use it as a boolean tool ...
Pool->ReturnMesh(Scratch);
```

### ReleaseAllComputeMeshes

```cpp
void ReleaseAllComputeMeshes()
```

Returns every checked-out compute mesh to the actor's pool.

**Blueprint node:** Release All Compute Meshes

**Gotcha:** Any pointer to a pooled mesh is invalid for further use after it has been released.

```cpp
MeshActor->ReleaseAllComputeMeshes();
```
