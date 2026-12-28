# UMovieGraphConfig — Unreal Engine 5.9 Class Reference

> The Movie Render Graph asset: nodes for outputs, render layers, settings, and branches that describe how a shot is rendered.

- **Module:** `MovieRenderPipelineCore` (`PublicDependencyModuleNames.Add("MovieRenderPipelineCore");`)
- **Include:** `#include "Graph/MovieGraphConfig.h"`
- **Category:** Sequencer & Movie Render Graph
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMovieGraphConfig/

## Overview

UMovieGraphConfig is the graph you edit in the Movie Render Graph editor. Nodes define global output settings, render layers, file outputs (EXR, PNG, video), and branches per shot. Before rendering, the graph is flattened for a specific context into a UMovieGraphEvaluatedConfig, which resolves variables and branches into the final settings.

**When to use:** Assign a Movie Render Graph asset to a Movie Render Queue job to use graph-based rendering. Use the C++ API in tools that create or inspect graphs.

## Core Functions

### CreateFlattenedGraph

```cpp
UMovieGraphEvaluatedConfig* CreateFlattenedGraph(const FMovieGraphTraversalContext& InContext, FString& OutError)
```

Evaluates the graph for a context (job, shot, frame) and returns the resolved settings.

- `InContext (const FMovieGraphTraversalContext&)`: Traversal context.
- `OutError (FString&)`: Receives an error message if flattening fails.

**Blueprint node:** C++ only

**Gotcha:** Check OutError and the return value; an invalid graph returns nullptr.

```cpp
#include "Graph/MovieGraphConfig.h"

FMovieGraphTraversalContext Context;
FString Error;
if (UMovieGraphEvaluatedConfig* Evaluated = GraphConfig->CreateFlattenedGraph(Context, Error))
{
    // Read resolved settings from Evaluated.
}
else
{
    UE_LOG(LogTemp, Warning, TEXT("Graph error: %s"), *Error);
}
```

### AddNode

```cpp
void AddNode(UMovieGraphNode* InNode)
```

Adds an existing node to the graph.

- `InNode (UMovieGraphNode*)`: Node to add.

**Blueprint node:** C++ only

**Gotcha:** Connect nodes with edges after adding them so the graph evaluates correctly.

```cpp
GraphConfig->AddNode(NewNode);
```

### GetOutputDirectory

```cpp
bool GetOutputDirectory(FString& OutOutputDirectory) const
```

Finds the output directory configured in the graph's global output settings.

- `OutOutputDirectory (FString&)`: Receives the directory.

**Blueprint node:** C++ only

**Gotcha:** Returns false if no output directory is set.

```cpp
FString OutputDir;
if (GraphConfig->GetOutputDirectory(OutputDir))
{
    UE_LOG(LogTemp, Log, TEXT("Output: %s"), *OutputDir);
}
```
