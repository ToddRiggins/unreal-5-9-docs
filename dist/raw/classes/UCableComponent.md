# UCableComponent — Unreal Engine 5.9 Class Reference

> Procedural Verlet-simulated rope, wire, grappling-hook line, and power-cable mesh component with runtime endpoint attachment.

- **Module:** `CableComponent` (`PublicDependencyModuleNames.Add("CableComponent");`)
- **Include:** `#include "CableComponent.h"`
- **Category:** Cameras, Mover & Movement Extras
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UCableComponent/

## Overview

UCableComponent simulates a flexible chain of particles between its own world transform and an optional attached end actor or socket, rendering a smooth procedural tube mesh around the particles. It is widely used for grappling hooks, hanging power lines, winch cables, and sci-fi tether beams.

**When to use:** Use UCableComponent whenever you need lightweight, visually convincing ropes, hoses, grappling lines, or hanging cables without heavy skeletal physics assets.

## Key Lifecycle Events

- `SetAttachEndTo(AActor*, FName, FName)`: Pins the far end of the cable to a target actor, component, and optional socket.
- `GetCableParticleLocations(TArray<FVector>&)`: Reads the current simulated world positions of every particle along the rope.

## Core Functions

### SetAttachEndTo

```cpp
void SetAttachEndTo(AActor* Actor, FName ComponentProperty, FName SocketName = NAME_None)
```

Attaches the far end of the cable to a specific component and optional socket on another actor.

- `Actor`: Target actor to anchor the cable end to.
- `ComponentProperty`: Name of the target USceneComponent property on Actor.
- `SocketName`: Optional socket name on the target component.

**Blueprint node:** Set Attach End To

**Gotcha:** Prefer SetAttachEndToComponent() in C++ when you already hold a direct USceneComponent pointer—it avoids property name lookups.

```cpp
GrappleCable->bAttachEnd = true;
GrappleCable->SetAttachEndToComponent(TargetAnchorComp, FName(TEXT("HookSocket")));
GrappleCable->CableLength = FVector::Dist(GetActorLocation(), TargetAnchorComp->GetComponentLocation());
```

### SetAttachEndToComponent

```cpp
void SetAttachEndToComponent(USceneComponent* Component, FName SocketName = NAME_None)
```

Directly pins the far end of the cable to a USceneComponent pointer and optional socket.

- `Component`: Scene component to anchor the cable end to.
- `SocketName`: Optional socket on the target component.

**Blueprint node:** Set Attach End To Component

**Gotcha:** Set EndLocation = FVector::ZeroVector when attaching to a socket so the cable tip lands squarely on the socket.

```cpp
PowerCable->EndLocation = FVector::ZeroVector;
PowerCable->SetAttachEndToComponent(TurretMesh, FName(TEXT("PowerPort")));
```

### GetCableParticleLocations

```cpp
void GetCableParticleLocations(TArray<FVector>& Locations) const
```

Copies the current world-space positions of all simulated particles along the cable into an array.

- `Locations`: Output array filled with particle world coordinates from start to end.

**Blueprint node:** Get Cable Particle Locations

**Gotcha:** Use these particle positions to spawn sparks or audio along a snapped cable, or to perform custom line traces along the rope.

```cpp
TArray<FVector> Points;
PowerCable->GetCableParticleLocations(Points);
if (Points.Num() > 2)
{
    const FVector Mid = Points[Points.Num() / 2];
    UNiagaraFunctionLibrary::SpawnSystemAtLocation(GetWorld(), SparkVFX, Mid);
}
```

### GetAttachedComponent

```cpp
USceneComponent* GetAttachedComponent() const
```

Returns the USceneComponent currently pinned to the far end of the cable, or nullptr if unattached.

**Blueprint node:** Get Attached Component

**Gotcha:** Clear attachment cleanly by setting bAttachEnd = false when reeling a grappling hook back in.

```cpp
if (!IsValid(GrappleCable->GetAttachedComponent()))
{
    GrappleCable->bAttachEnd = false;
    GrappleCable->SetVisibility(false);
}
```
