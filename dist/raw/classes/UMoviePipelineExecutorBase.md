# UMoviePipelineExecutorBase — Unreal Engine 5.9 Class Reference

> Base class for executors that process a Movie Render Queue, such as rendering in the current process or in a separate process.

- **Module:** `MovieRenderPipelineCore` (`PublicDependencyModuleNames.Add("MovieRenderPipelineCore");`)
- **Include:** `#include "MoviePipelineExecutor.h"`
- **Category:** Sequencer & Movie Render Graph
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMoviePipelineExecutorBase/

## Overview

An executor takes a UMoviePipelineQueue and renders its jobs one after another. UMoviePipelinePIEExecutor renders in Play In Editor, and other executors launch separate processes. The executor reports progress and broadcasts OnExecutorFinished when the whole queue is done.

**When to use:** Use an executor to start renders from editor utilities or automation. Subclass it to build custom render workflows.

## Key Properties

- `OnExecutorFinishedDelegate` (`FMoviePipelineExecutorFinished`): Broadcast when the executor finishes all jobs.

## Core Functions

### Execute

```cpp
void Execute(UMoviePipelineQueue* InPipelineQueue)
```

Starts rendering the given queue.

- `InPipelineQueue (UMoviePipelineQueue*)`: Queue to render.

**Blueprint node:** Execute

**Gotcha:** Rendering is asynchronous; wait for OnExecutorFinished before using the output files.

```cpp
#include "MoviePipelineExecutor.h"
#include "MoviePipelinePIEExecutor.h"

void RenderQueue(UMoviePipelineQueue* Queue)
{
    UMoviePipelineExecutorBase* Executor = NewObject<UMoviePipelinePIEExecutor>();
    Executor->AddToRoot();
    Executor->Execute(Queue);
}
```

### IsRendering

```cpp
bool IsRendering() const
```

Returns whether the executor is currently rendering.

**Blueprint node:** Is Rendering

**Gotcha:** Poll this or bind the finished event; do not assume Execute finished synchronously.

```cpp
if (Executor->IsRendering())
{
    UE_LOG(LogTemp, Log, TEXT("Still rendering"));
}
```

### CancelAllJobs

```cpp
void CancelAllJobs()
```

Aborts the current job and skips the remaining jobs.

**Blueprint node:** Cancel All Jobs

**Gotcha:** Cancelled renders may leave partial output files.

```cpp
Executor->CancelAllJobs();
```
