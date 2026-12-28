# FGlobalShader — Unreal Engine 5.9 Class Reference

> Base class for shaders that are not tied to a material, such as custom compute, post-process, or utility shaders.

- **Module:** `RenderCore` (`PublicDependencyModuleNames.Add("RenderCore");`)
- **Include:** `#include "GlobalShader.h"`
- **Category:** Rendering, RDG & Custom Shaders
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FGlobalShader/

## Overview

FGlobalShader is the base for global shaders: shaders compiled once for the engine rather than per material. Custom compute shaders and many post-processing shaders derive from it. You declare the shader class with DECLARE_GLOBAL_SHADER and register the shader file with IMPLEMENT_GLOBAL_SHADER, then fetch an instance from the global shader map to dispatch it inside an RDG pass.

**When to use:** Use FGlobalShader when you write your own compute or pixel shaders in a plugin (for example a voxel lighting or simulation compute shader). For material-driven shading, use materials and UMaterialExpressionCustom instead.

## Core Functions

### ShouldCompilePermutation

```cpp
static bool ShouldCompilePermutation(const FGlobalShaderPermutationParameters& Parameters)
```

Optional static function that decides whether a shader permutation is compiled for a platform.

- `Parameters (const FGlobalShaderPermutationParameters&)`: Platform and permutation info.

**Blueprint node:** C++ only

**Gotcha:** Return false for platforms that do not support the shader, for example when compute shaders are unavailable.

```cpp
#include "GlobalShader.h"

class FMyVoxelCS : public FGlobalShader
{
public:
    DECLARE_GLOBAL_SHADER(FMyVoxelCS);
    SHADER_USE_PARAMETER_STRUCT(FMyVoxelCS, FGlobalShader);

    static bool ShouldCompilePermutation(const FGlobalShaderPermutationParameters& Parameters)
    {
        return IsFeatureLevelSupported(Parameters.Platform, ERHIFeatureLevel::SM5);
    }
};
```

### ModifyCompilationEnvironment

```cpp
static void ModifyCompilationEnvironment(const FGlobalShaderPermutationParameters& Parameters, FShaderCompilerEnvironment& OutEnvironment)
```

Optional static function that adds defines or compiler flags for the shader.

- `OutEnvironment (FShaderCompilerEnvironment&)`: Environment to modify.

**Blueprint node:** C++ only

**Gotcha:** Defines set here are visible in the .usf file as preprocessor macros.

```cpp
static void ModifyCompilationEnvironment(const FGlobalShaderPermutationParameters& Parameters, FShaderCompilerEnvironment& OutEnvironment)
{
    FGlobalShader::ModifyCompilationEnvironment(Parameters, OutEnvironment);
    OutEnvironment.SetDefine(TEXT("VOXEL_GRID_SIZE"), 64);
}
```

### IMPLEMENT_GLOBAL_SHADER

```cpp
IMPLEMENT_GLOBAL_SHADER(ShaderClass, SourceFilename, FunctionName, Frequency)
```

Macro that registers the shader class with its .usf file, entry point, and frequency.

- `ShaderClass`: Your FGlobalShader subclass.
- `SourceFilename`: Virtual shader path, for example /Plugin/MyPlugin/MyShader.usf.
- `FunctionName`: Entry point function in the shader file.
- `Frequency`: SF_Compute, SF_Pixel, SF_Vertex, etc.

**Blueprint node:** C++ only

**Gotcha:** Map the virtual shader directory with AddShaderSourceDirectoryMapping in your module's StartupModule, or the shader file will not be found.

```cpp
IMPLEMENT_GLOBAL_SHADER(FMyVoxelCS, "/Plugin/MyPlugin/VoxelCS.usf", "MainCS", SF_Compute);
```
