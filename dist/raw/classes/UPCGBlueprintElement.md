# UPCGBlueprintElement — Unreal Engine 5.9 Class Reference

> Base class for writing custom PCG graph nodes in Blueprint or C++ to filter, transform, or generate PCG points with your own game rules.

- **Module:** `PCG` (`PublicDependencyModuleNames.Add("PCG");`)
- **Include:** `#include "Elements/Blueprint/PCGBlueprintElement.h"`
- **Category:** World Partition & PCG
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPCGBlueprintElement/

## Overview

When built-in PCG nodes aren't enough, subclass UPCGBlueprintElement to create a drop-in custom node. Override ExecuteWithContext() for full data-collection control, or override PointLoopBody() to process each point cleanly in parallel-style loops.

**When to use:** Use UPCGBlueprintElement for game-specific procedural logic: placing enemy patrol points on valid NavMesh, aligning loot crates to walls, or stamping custom metadata attributes onto points.

## Key Properties

- `bIsCacheable` (`bool`): Allows PCG to cache this node's output when inputs haven't changed.
- `bHasDefaultInPin / bHasDefaultOutPin` (`bool`): Controls whether standard In/Out pins appear automatically on the node.

## Key Lifecycle Events

- `ExecuteWithContext(FPCGContext& InContext, const FPCGDataCollection& Input, FPCGDataCollection& Output)`: Main entry point invoked when the PCG graph evaluates this custom node.

## Core Functions

### ExecuteWithContext

```cpp
void ExecuteWithContext(FPCGContext& InContext, const FPCGDataCollection& Input, FPCGDataCollection& Output)
```

Override this BlueprintNativeEvent to read incoming PCG point data collections and emit transformed or filtered output collections.

- `InContext`: Execution context providing the source UPCGComponent and deterministic random seed.
- `Input`: Tagged data collections arriving on the node's input pins.
- `Output`: Output collection where you append generated or modified UPCGPointData.

**Blueprint node:** Event Execute with Context

**Gotcha:** Always use the deterministic FRandomStream from the context/point seed rather than FMath::FRand() so re-running the graph produces identical worlds.

```cpp
void UMyBiomeFilterElement::ExecuteWithContext_Implementation(
    FPCGContext& InContext,
    const FPCGDataCollection& Input,
    FPCGDataCollection& Output)
{
    Output = Input; // Forward or replace tagged point data here
}
```

### PointLoop

```cpp
void PointLoop(FPCGContext& InContext, const UPCGPointData* InData, UPCGPointData*& OutData, UPCGPointData* OptionalOutData = nullptr)
```

Helper that creates an output UPCGPointData and invokes your PointLoopBody() override for every point in InData.

- `InContext`: Active PCG execution context.
- `InData`: Source point data to iterate over.
- `OutData`: Output point data populated with points kept by PointLoopBody.
- `OptionalOutData`: Optional pre-allocated output point data.

**Blueprint node:** Point Loop

**Gotcha:** Return false from PointLoopBody() to discard a point, or true to keep OutPoint in the output dataset.

```cpp
bool UMyAltitudeFilter::PointLoopBody_Implementation(
    const FPCGContext& InContext, const UPCGPointData* InData,
    const FPCGPoint& InPoint, FPCGPoint& OutPoint, UPCGMetadata* OutMetadata) const
{
    OutPoint = InPoint;
    return InPoint.Transform.GetLocation().Z >= MinElevationZ;
}
```

### GetContext

```cpp
FPCGContext& GetContext() const
```

Retrieves the active execution context while inside a Blueprint element callback.

**Blueprint node:** Get Context

**Gotcha:** Never store references to FPCGContext across frames — it is only valid during node execution.

```cpp
UPCGComponent* OwnerPCG = InContext.SourceComponent.Get();
```

### GetSeed

```cpp
int32 GetSeed(const FPCGContext& InContext) const
```

Returns the combined deterministic seed for this node execution.

- `InContext`: Active PCG execution context.

**Blueprint node:** Get Seed

**Gotcha:** Feed this seed into FRandomStream so procedural placement stays 100% reproducible across saves and multiplayer clients.

```cpp
FRandomStream RandStream(GetSeed(InContext));
const float Scale = RandStream.FRandRange(0.85f, 1.35f);
```
