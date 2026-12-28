# UXRDeviceVisualizationComponent — Unreal Engine 5.9 Class Reference

> Static mesh component that displays the model of a tracked XR device, such as a VR controller.

- **Module:** `XRBase` (`PublicDependencyModuleNames.Add("XRBase");`)
- **Include:** `#include "XRDeviceVisualizationComponent.h"`
- **Category:** Landscape, Voxel Geometry Script & XR
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UXRDeviceVisualizationComponent/

## Overview

UXRDeviceVisualizationComponent shows the controller model provided by the XR runtime, or a custom mesh. It is usually placed under a UMotionControllerComponent so it follows the controller. It can hide itself when the device is not tracked.

**When to use:** Use it to show controller models in VR without manually loading each headset's controller mesh.

## Key Properties

- `bIsVisualizationActive` (`bool`): Whether the visualization is shown.
- `DisplayModelSource` (`FName`): Source of the device model.
- `CustomDisplayMesh` (`TObjectPtr<UStaticMesh>`): Optional custom mesh.

## Core Functions

### SetIsVisualizationActive

```cpp
void SetIsVisualizationActive(bool bNewVisualizationState)
```

Shows or hides the device model.

- `bNewVisualizationState (bool)`: Whether to show the model.

**Blueprint node:** Set Is Visualization Active

**Gotcha:** Hiding the model does not disable tracking.

```cpp
#include "XRDeviceVisualizationComponent.h"

ControllerModel->SetIsVisualizationActive(false);
```

### SetCustomDisplayMesh

```cpp
void SetCustomDisplayMesh(UStaticMesh* NewDisplayMesh)
```

Uses a custom static mesh instead of the runtime's controller model.

- `NewDisplayMesh (UStaticMesh*)`: Mesh to display.

**Blueprint node:** Set Custom Display Mesh

**Gotcha:** Set the display model source to custom for the mesh to be used.

```cpp
ControllerModel->SetCustomDisplayMesh(CustomHandMesh);
```

### SetDisplayModelSource

```cpp
void SetDisplayModelSource(const FName NewDisplayModelSource)
```

Selects where the device model comes from.

- `NewDisplayModelSource (const FName)`: Model source name.

**Blueprint node:** Set Display Model Source

**Gotcha:** Available sources depend on the XR runtime.

```cpp
ControllerModel->SetDisplayModelSource(TEXT("OpenXR"));
```
