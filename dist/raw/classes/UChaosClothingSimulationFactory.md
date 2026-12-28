# UChaosClothingSimulationFactory — Unreal Engine 5.9 Class Reference

> Factory that tells a skeletal mesh to simulate its clothing with the Chaos cloth solver.

- **Module:** `ChaosCloth` (`PublicDependencyModuleNames.Add("ChaosCloth");`)
- **Include:** `#include "ChaosCloth/ChaosClothingSimulationFactory.h"`
- **Category:** Chaos Vehicles, Cloth & Physics Control
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UChaosClothingSimulationFactory/

## Overview

UChaosClothingSimulationFactory connects the engine's clothing interface to Chaos Cloth. When a skeletal mesh component creates its clothing simulation, it asks a factory to build the solver, simulation cloth, and colliders. Chaos is the default cloth solver in UE 5. The factory is mostly used by the engine and by tools; gameplay code rarely calls it directly, but knowing it explains which solver runs your cloth and which module to depend on.

**When to use:** Enable the Chaos Cloth plugin for Chaos cloth simulation. Reference this class when you need to check or select the clothing simulation factory in C++, for example in tools that build skeletal meshes with cloth.

## Core Functions

### StaticClass

```cpp
static UClass* StaticClass()
```

Returns the reflected class of the Chaos clothing simulation factory.

**Blueprint node:** C++ only

**Gotcha:** Gameplay code normally never creates the factory itself; the engine picks the default clothing simulation factory when a skeletal mesh creates its cloth simulation.

```cpp
#include "ChaosCloth/ChaosClothingSimulationFactory.h"

void LogClothFactory()
{
    UClass* FactoryClass = UChaosClothingSimulationFactory::StaticClass();
    UE_LOG(LogTemp, Log, TEXT("Cloth factory: %s"), *FactoryClass->GetName());
}
```

### GetClothingSimulationInteractor (on USkeletalMeshComponent)

```cpp
UClothingSimulationInteractor* USkeletalMeshComponent::GetClothingSimulationInteractor() const
```

Returns the interactor that lets gameplay change cloth settings at runtime, such as wind or damping.

**Blueprint node:** Get Clothing Simulation Interactor

**Gotcha:** The interactor is created only after the mesh has clothing simulation running; check for nullptr.

```cpp
#include "Components/SkeletalMeshComponent.h"
#include "ClothingSimulationInteractor.h"

void CalmCape(USkeletalMeshComponent* Mesh)
{
    if (UClothingSimulationInteractor* Interactor = Mesh->GetClothingSimulationInteractor())
    {
        Interactor->SetAnimDriveSpringStiffness(0.5f);
    }
}
```

### Build.cs dependency

```cpp
PublicDependencyModuleNames.Add("ChaosCloth");
```

Adds the Chaos Cloth module so C++ can include Chaos cloth headers.

**Blueprint node:** N/A

**Gotcha:** The Chaos Cloth plugin must be enabled in the project for the module to be available.

```cpp
PublicDependencyModuleNames.AddRange(new string[] { "Engine", "ChaosCloth", "ClothingSystemRuntimeInterface" });
```
