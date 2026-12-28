# UMaterialExpressionCustom — Unreal Engine 5.9 Class Reference

> Material graph node that contains custom HLSL code, with named inputs and optional additional outputs.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Materials/MaterialExpressionCustom.h"`
- **Category:** Rendering, RDG & Custom Shaders
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMaterialExpressionCustom/

## Overview

UMaterialExpressionCustom is the Custom node in the Material Editor. It lets you write HLSL directly inside a material, with input pins you define and a code string that returns a value. It is useful for math that is awkward to build from nodes, such as voxel blending, procedural patterns, or custom lighting tricks.

**When to use:** Use the Custom node for small pieces of shader math inside a material. For full shader programs or compute shaders, write a global shader instead.

## Key Properties

- `Code` (`FString`): The HLSL code.
- `OutputType` (`TEnumAsByte<ECustomMaterialOutputType>`): Type returned by the code: float1 to float4 or material attributes.
- `Description` (`FString`): Title shown on the node.
- `Inputs` (`TArray<FCustomInput>`): Named input pins.
- `AdditionalOutputs` (`TArray<FCustomOutput>`): Extra output pins.

## Core Functions

### Code

```cpp
FString Code
```

Property: HLSL code executed by the node.

**Blueprint node:** Code

**Gotcha:** Custom HLSL is not validated like nodes; errors show up when the material compiles.

```cpp
#include "Materials/MaterialExpressionCustom.h"

CustomNode->Code = TEXT("return sin(Time * Speed) * 0.5 + 0.5;");
CustomNode->OutputType = CMOT_Float1;
```

### Inputs

```cpp
TArray<FCustomInput> Inputs
```

Property: input pins, each with an InputName used as a variable in the code.

**Blueprint node:** Inputs

**Gotcha:** Input names must be valid HLSL identifiers and match the names used in Code.

```cpp
FCustomInput TimeInput;
TimeInput.InputName = TEXT("Time");
CustomNode->Inputs.Add(TimeInput);

FCustomInput SpeedInput;
SpeedInput.InputName = TEXT("Speed");
CustomNode->Inputs.Add(SpeedInput);
```

### RebuildOutputs

```cpp
void RebuildOutputs()
```

Rebuilds the node's output pins after changing AdditionalOutputs (editor).

**Blueprint node:** C++ only (editor)

**Gotcha:** Call after editing AdditionalOutputs so the graph shows the new pins.

```cpp
#if WITH_EDITOR
FCustomOutput Extra;
Extra.OutputName = TEXT("Mask");
Extra.OutputType = CMOT_Float1;
CustomNode->AdditionalOutputs.Add(Extra);
CustomNode->RebuildOutputs();
#endif
```
