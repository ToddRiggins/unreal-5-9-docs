# UPCGSettings — Unreal Engine 5.9 Class Reference

> Base class for PCG node settings, which define a node's pins, properties, and the element that executes it.

- **Module:** `PCG` (`PublicDependencyModuleNames.Add("PCG");`)
- **Include:** `#include "PCGSettings.h"`
- **Category:** StateTree & PCG Deep-Dive
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPCGSettings/

## Overview

Every PCG graph node has a settings object derived from UPCGSettings. Settings store the node's editable properties and describe input and output pins. They create the FPCGElement that does the work at execution time. Custom C++ nodes are made by subclassing UPCGSettings and implementing an element.

**When to use:** Subclass UPCGSettings when creating custom PCG nodes in C++, or read settings when inspecting graph nodes.

## Key Properties

- `Seed` (`int32`): Random seed used by the node.
- `bEnabled` (`bool`): Whether the node executes (via settings interface).

## Core Functions

### InputPinProperties

```cpp
virtual TArray<FPCGPinProperties> InputPinProperties() const
```

Describes the node's input pins.

**Blueprint node:** C++ only

**Gotcha:** Pin labels must match what the element reads from the input.

```cpp
#include "PCGSettings.h"

TArray<FPCGPinProperties> UMyPCGSettings::InputPinProperties() const
{
    TArray<FPCGPinProperties> Pins;
    Pins.Emplace(PCGPinConstants::DefaultInputLabel, EPCGDataType::Point);
    return Pins;
}
```

### OutputPinProperties

```cpp
virtual TArray<FPCGPinProperties> OutputPinProperties() const
```

Describes the node's output pins.

**Blueprint node:** C++ only

**Gotcha:** Most nodes output on the default output pin.

```cpp
TArray<FPCGPinProperties> UMyPCGSettings::OutputPinProperties() const
{
    TArray<FPCGPinProperties> Pins;
    Pins.Emplace(PCGPinConstants::DefaultOutputLabel, EPCGDataType::Point);
    return Pins;
}
```

### CreateElement

```cpp
virtual FPCGElementPtr CreateElement() const
```

Creates the element object that executes the node.

**Blueprint node:** C++ only

**Gotcha:** Elements should be stateless; store state in the context.

```cpp
FPCGElementPtr UMyPCGSettings::CreateElement() const
{
    return MakeShared<FMyPCGElement>();
}
```
