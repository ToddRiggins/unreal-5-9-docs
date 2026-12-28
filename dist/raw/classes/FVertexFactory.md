# FVertexFactory — Unreal Engine 5.9 Class Reference

> Describes how vertex data (positions, normals, UVs, colors) is laid out and fed to vertex shaders.

- **Module:** `RenderCore` (`PublicDependencyModuleNames.Add("RenderCore");`)
- **Include:** `#include "VertexFactory.h"`
- **Category:** Rendering, RDG & Custom Shaders
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FVertexFactory/

## Overview

A vertex factory connects mesh vertex buffers to vertex shader inputs. It declares the vertex layout (vertex declaration) and sets up shader parameters for streams. FLocalVertexFactory handles static meshes, and other factories handle skeletal meshes, landscapes, particles, and Niagara. Custom rendering of procedural geometry sometimes needs a custom vertex factory.

**When to use:** Most gameplay and procedural mesh work never touches vertex factories, because UProceduralMeshComponent and UDynamicMeshComponent provide them. Use FVertexFactory when writing custom rendering code or a custom mesh component with its own vertex layout.

## Core Functions

### GetDeclaration

```cpp
FVertexDeclarationRHIRef& GetDeclaration()
```

Returns the vertex declaration that describes the vertex input layout.

**Blueprint node:** C++ only (render thread)

**Gotcha:** The declaration is created when the resource is initialized on the render thread.

```cpp
#include "VertexFactory.h"

FVertexDeclarationRHIRef& Declaration = VertexFactory->GetDeclaration();
```

### GetType

```cpp
virtual FVertexFactoryType* GetType()
```

Returns the registered type of this vertex factory.

**Blueprint node:** C++ only

**Gotcha:** Shader compilation uses the type to pick the right vertex factory shader code.

```cpp
UE_LOG(LogTemp, Log, TEXT("VF type: %s"), VertexFactory->GetType()->GetName());
```

### InitDeclaration

```cpp
void InitDeclaration(const FVertexDeclarationElementList& Elements, EVertexInputStreamType StreamType = EVertexInputStreamType::Default)
```

Creates the vertex declaration from a list of elements (protected helper for subclasses).

- `Elements (const FVertexDeclarationElementList&)`: Vertex elements.
- `StreamType (EVertexInputStreamType)`: Stream type, such as default or position-only.

**Blueprint node:** C++ only

**Gotcha:** Call it from InitRHI in a custom vertex factory.

```cpp
// Inside a custom vertex factory's InitRHI:
FVertexDeclarationElementList Elements;
// Add position, normal, and UV elements...
InitDeclaration(Elements);
```
