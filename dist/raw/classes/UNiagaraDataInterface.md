# UNiagaraDataInterface — Unreal Engine 5.9 Class Reference

> Extensible bridge that feeds external gameplay data—such as skeletal meshes, splines, audio spectra, or custom C++ buffers—directly into Niagara VFX graphs.

- **Module:** `Niagara` (`PublicDependencyModuleNames.Add("Niagara");`)
- **Include:** `#include "NiagaraDataInterface.h"`
- **Category:** Materials, Mesh Bases & Post-Process
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UNiagaraDataInterface/

## Overview

UNiagaraDataInterface is how Niagara particle systems read live world data beyond simple float/vector parameters. Built-in subclasses expose Skeletal Meshes, Splines, Curves, and Arrays, and C++ programmers can subclass UNiagaraDataInterface to stream custom simulation buffers or gameplay state straight to CPU/GPU particles.

**When to use:** Use UNiagaraDataInterface when binding runtime gameplay objects (arrays, splines, custom data) to Niagara systems or authoring custom Niagara C++ data interfaces.

## Key Lifecycle Events

- `InitPerInstanceData(...)`: Allocates per-NiagaraSystemInstance runtime state for this data interface.
- `PerInstanceTick(...)`: Updates cached gameplay data each frame before particles simulate.

## Core Functions

### GetFunctions

```cpp
virtual void GetFunctions(TArray<FNiagaraFunctionSignature>& OutFunctions)
```

Declares the callable function nodes exposed by this Data Interface inside the Niagara Graph Editor.

- `OutFunctions`: Array populated with FNiagaraFunctionSignature descriptors.

**Blueprint node:** Niagara Graph nodes

**Gotcha:** Mark each FNiagaraFunctionSignature with bMemberFunction = true and add the Data Interface input as the first parameter.

```cpp
FNiagaraFunctionSignature Sig;
Sig.Name = FName(TEXT("GetShieldIntensity"));
Sig.bMemberFunction = true;
Sig.bSupportsCPU = true;
Sig.Inputs.Add(FNiagaraVariable(FNiagaraTypeDefinition(GetClass()), TEXT("Interface")));
Sig.Outputs.Add(FNiagaraVariable(FNiagaraTypeDefinition::GetFloatDef(), TEXT("Intensity")));
OutFunctions.Add(Sig);
```

### GetVMExternalFunction

```cpp
virtual void GetVMExternalFunction(const FVMExternalFunctionBindingInfo& BindingInfo, void* InstanceData, FVMExternalFunction& OutFunc)
```

Binds a declared Niagara function signature to a C++ VM execution callback for CPU emitters.

- `BindingInfo`: Signature metadata identifying which Niagara function is being bound.
- `InstanceData`: Per-instance data pointer allocated by InitPerInstanceData.
- `OutFunc`: Output VM delegate bound to your C++ handler.

**Blueprint node:** C++ only

**Gotcha:** Keep VM callbacks branch-light and cache gameplay pointers during PerInstanceTick so particle loops run at full SIMD speed.

```cpp
if (BindingInfo.Name == FName(TEXT("GetShieldIntensity")))
{
    OutFunc = FVMExternalFunction::CreateUObject(this, &UMyShieldDI::VMGetShieldIntensity);
}
```

### Equals

```cpp
virtual bool Equals(const UNiagaraDataInterface* Other) const
```

Compares two instances of this Data Interface for value equality during Niagara compilation and asset merging.

- `Other`: Other data interface to compare against.

**Blueprint node:** C++ only

**Gotcha:** Always override both Equals() and CopyToInternal() when adding custom UPROPERTY fields to a UNiagaraDataInterface subclass.

```cpp
bool UMyShieldDI::Equals(const UNiagaraDataInterface* Other) const
{
    if (!Super::Equals(Other)) return false;
    const UMyShieldDI* Typed = CastChecked<const UMyShieldDI>(Other);
    return FMath::IsNearlyEqual(DefaultIntensity, Typed->DefaultIntensity);
}
```

### CopyToInternal

```cpp
virtual bool CopyToInternal(UNiagaraDataInterface* Destination) const
```

Copies custom properties from this Data Interface to a destination instance when spawning or overriding Niagara parameters.

- `Destination`: Target data interface receiving copied properties.

**Blueprint node:** C++ only

**Gotcha:** Call Super::CopyToInternal(Destination) first and return false if the base copy fails.

```cpp
bool UMyShieldDI::CopyToInternal(UNiagaraDataInterface* Destination) const
{
    if (!Super::CopyToInternal(Destination)) return false;
    UMyShieldDI* Typed = CastChecked<UMyShieldDI>(Destination);
    Typed->DefaultIntensity = DefaultIntensity;
    return true;
}
```
