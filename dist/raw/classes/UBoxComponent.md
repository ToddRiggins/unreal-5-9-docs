# UBoxComponent — Unreal Engine 5.9 Class Reference

> A rectangular box collision/trigger volume defined by half-extents (X, Y, Z).

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Components/BoxComponent.h"`
- **Category:** Components
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UBoxComponent/

## Overview

UBoxComponent is the go-to trigger volume for doorways, checkpoints, boss arenas, melee hitboxes, and rectangular blocking colliders. It is invisible in packaged games (rendered as a wireframe in the editor) and extremely fast for Chaos physics queries.

**When to use:** Use UBoxComponent for doorways, rooms, checkpoints, and melee hitboxes. Use USphereComponent for radial sensors or pickups.

## Key Properties

- `BoxExtent` (`FVector`): Half-size along X, Y, Z in cm (so FVector(100, 100, 100) makes a 2m × 2m × 2m box).

## Core Functions

### InitBoxExtent

```cpp
void InitBoxExtent(FVector InBoxExtent)
```

Constructor helper that sets the box's half-extents along X, Y, and Z.

- `InBoxExtent`: Half-dimensions in centimeters.

**Blueprint node:** Box Extent property

```cpp
DoorTrigger = CreateDefaultSubobject<UBoxComponent>(TEXT("DoorTrigger"));
DoorTrigger->InitBoxExtent(FVector(120.f, 150.f, 120.f));
DoorTrigger->SetCollisionProfileName(TEXT("Trigger"));
DoorTrigger->SetupAttachment(RootComponent);
```

### SetBoxExtent

```cpp
void SetBoxExtent(FVector InBoxExtent, bool bUpdateOverlaps = true)
```

Resizes the box volume at runtime and optionally refreshes overlapping actors.

- `InBoxExtent`: New half-extents in cm.
- `bUpdateOverlaps`: If true, immediately fires begin/end overlap events for newly touched actors.

**Blueprint node:** Set Box Extent

```cpp
MeleeHitbox->SetBoxExtent(FVector(140.f, 80.f, 60.f), /*bUpdateOverlaps=*/true);
```

### GetScaledBoxExtent

```cpp
FVector GetScaledBoxExtent() const
```

Returns the box half-extents multiplied by the component's current world scale.

**Blueprint node:** Get Scaled Box Extent

```cpp
const FVector Extent = SpawnBox->GetScaledBoxExtent();
const FVector LocalPt(FMath::FRandRange(-Extent.X, Extent.X), FMath::FRandRange(-Extent.Y, Extent.Y), 0.f);
const FVector WorldSpawn = SpawnBox->GetComponentTransform().TransformPosition(LocalPt);
```

### GetOverlappingActors

```cpp
void GetOverlappingActors(TArray<AActor*>& OverlappingActors, TSubclassOf<AActor> ClassFilter = nullptr) const
```

Fills an array with every actor currently overlapping this box (optionally filtered to a specific class).

- `OverlappingActors`: Output array populated with overlapping actors.
- `ClassFilter`: Optional class filter, e.g. ACharacter::StaticClass().

**Blueprint node:** Get Overlapping Actors

```cpp
TArray<AActor*> PlayersInside;
CaptureZone->GetOverlappingActors(PlayersInside, ACharacter::StaticClass());
const int32 Count = PlayersInside.Num();
```
