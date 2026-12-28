# UMoviePipelineQueue — Unreal Engine 5.9 Class Reference

> A list of Movie Render Queue jobs, each describing a sequence, map, and render configuration.

- **Module:** `MovieRenderPipelineCore` (`PublicDependencyModuleNames.Add("MovieRenderPipelineCore");`)
- **Include:** `#include "MoviePipelineQueue.h"`
- **Category:** Sequencer & Movie Render Graph
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMoviePipelineQueue/

## Overview

UMoviePipelineQueue is the list shown in the Movie Render Queue window. Each job (UMoviePipelineExecutorJob) points to a Level Sequence, a map, and either a legacy preset or a Movie Render Graph. Queues can be saved as assets and rendered later, locally or on a render farm.

**When to use:** Use it to build or modify render queues from editor utilities, Python, or C++ tools, then hand the queue to an executor.

## Core Functions

### AllocateNewJob

```cpp
UMoviePipelineExecutorJob* AllocateNewJob(TSubclassOf<UMoviePipelineExecutorJob> InJobType)
```

Creates and adds a new job to the queue.

- `InJobType (TSubclassOf<UMoviePipelineExecutorJob>)`: Job class, usually UMoviePipelineExecutorJob.

**Blueprint node:** Allocate New Job

**Gotcha:** Set the job's sequence and map after creating it.

```cpp
#include "MoviePipelineQueue.h"

UMoviePipelineExecutorJob* Job = Queue->AllocateNewJob(UMoviePipelineExecutorJob::StaticClass());
Job->JobName = TEXT("Intro Cutscene");
Job->Sequence = FSoftObjectPath(IntroSequence);
```

### GetJobs

```cpp
TArray<UMoviePipelineExecutorJob*> GetJobs()
```

Returns all jobs in the queue.

**Blueprint node:** Get Jobs

**Gotcha:** Jobs can be disabled individually; check each job before assuming it will render.

```cpp
UE_LOG(LogTemp, Log, TEXT("%d jobs queued"), Queue->GetJobs().Num());
```

### DeleteJob

```cpp
void DeleteJob(UMoviePipelineExecutorJob* InJob)
```

Removes a job from the queue.

- `InJob (UMoviePipelineExecutorJob*)`: Job to remove.

**Blueprint node:** Delete Job

**Gotcha:** Do not delete jobs while an executor is rendering this queue.

```cpp
Queue->DeleteJob(OldJob);
```
