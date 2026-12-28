# UMovieGraphPipeline — Unreal Engine 5.9 Class Reference

> The runtime that renders a Movie Render Graph job: evaluates the graph per frame and writes image, video, or audio output.

- **Module:** `MovieRenderPipelineCore` (`PublicDependencyModuleNames.Add("MovieRenderPipelineCore");`)
- **Include:** `#include "Graph/MovieGraphPipeline.h"`
- **Category:** Sequencer & Movie Render Graph
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMovieGraphPipeline/

## Overview

UMovieGraphPipeline is the Movie Render Graph version of the Movie Render Queue renderer. Given a job that points at a Level Sequence and a UMovieGraphConfig, it walks the shots, evaluates the graph for each frame (render layers, output settings, anti-aliasing, file outputs), and writes the results to disk. It is the offline, high-quality rendering path used for cinematics, similar to Unity Recorder but graph-driven.

**When to use:** Use it through the Movie Render Queue UI or an executor for normal rendering. Use it directly from C++ or editor tools when building custom render automation.

## Core Functions

### Initialize

```cpp
void Initialize(UMoviePipelineExecutorJob* InJob, const FMovieGraphInitConfig& InitConfig)
```

Starts rendering the given job with the graph pipeline.

- `InJob (UMoviePipelineExecutorJob*)`: Job describing the sequence, map, and graph.
- `InitConfig (const FMovieGraphInitConfig&)`: Initialization options.

**Blueprint node:** Initialize

**Gotcha:** The job must reference a valid sequence and map. Rendering happens over many frames; do not expect output immediately.

```cpp
#include "Graph/MovieGraphPipeline.h"

void StartGraphRender(UMoviePipelineExecutorJob* Job)
{
    UMovieGraphPipeline* Pipeline = NewObject<UMovieGraphPipeline>();
    Pipeline->AddToRoot(); // Keep alive while rendering.
    FMovieGraphInitConfig InitConfig;
    Pipeline->Initialize(Job, InitConfig);
}
```

### GetCurrentJob

```cpp
UMoviePipelineExecutorJob* GetCurrentJob()
```

Returns the pipeline's copy of the job being rendered.

**Blueprint node:** Get Current Job

**Gotcha:** This is a duplicate of the original job, so edits to it do not change the queue asset.

```cpp
if (UMoviePipelineExecutorJob* Job = Pipeline->GetCurrentJob())
{
    UE_LOG(LogTemp, Log, TEXT("Rendering %s"), *Job->JobName);
}
```

### GetCurrentShotIndex

```cpp
int32 GetCurrentShotIndex() const
```

Returns the index of the shot currently being rendered.

**Blueprint node:** Get Current Shot Index

**Gotcha:** Disabled shots are removed from the active shot list, so indices refer to active shots.

```cpp
UE_LOG(LogTemp, Log, TEXT("Shot %d of %d"), Pipeline->GetCurrentShotIndex() + 1, Pipeline->GetActiveShotList().Num());
```
