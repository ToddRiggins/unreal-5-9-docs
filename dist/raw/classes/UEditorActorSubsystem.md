# UEditorActorSubsystem — Unreal Engine 5.9 Class Reference

> Official UE 5 Editor subsystem for querying, selecting, spawning, duplicating, and deleting actors in the Level Editor.

- **Module:** `UnrealEd` (`PublicDependencyModuleNames.Add("UnrealEd");`)
- **Include:** `#include "Subsystems/EditorActorSubsystem.h"`
- **Category:** Editor Subsystems, Asset Registry & Validation
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UEditorActorSubsystem/

## Overview

UEditorActorSubsystem replaces the older deprecated UEditorLevelLibrary actor functions. Accessed via GEditor->GetEditorSubsystem<UEditorActorSubsystem>(), it gives editor C++ tools, Editor Utility Widgets, and Python scripts clean, undo-aware control over every actor in the currently open level.

**When to use:** Use UEditorActorSubsystem in Editor plugins, Editor Utility Widgets, and level-auditing tools that inspect, select, spawn, or batch-fix actors in the Level Editor.

## Key Lifecycle Events

- `GEditor->GetEditorSubsystem<UEditorActorSubsystem>()`: Retrieves the active subsystem instance inside editor-only code.

## Core Functions

### GetAllLevelActors

```cpp
TArray<AActor*> GetAllLevelActors()
```

Returns an array of all actors currently loaded in the Level Editor world.

**Blueprint node:** Get All Level Actors

**Gotcha:** Wrap editor subsystem code in #if WITH_EDITOR or place it in an Editor-type module so packaged game builds never depend on UnrealEd.

```cpp
#if WITH_EDITOR
if (UEditorActorSubsystem* ActorSub = GEditor->GetEditorSubsystem<UEditorActorSubsystem>())
{
    for (AActor* Actor : ActorSub->GetAllLevelActors())
    {
        if (Actor && Actor->Tags.IsEmpty())
        {
            UE_LOG(LogTemp, Warning, TEXT("Untagged actor: %s"), *Actor->GetActorLabel());
        }
    }
}
#endif
```

### GetSelectedLevelActors

```cpp
TArray<AActor*> GetSelectedLevelActors()
```

Returns every actor currently selected by the user in the Level Editor viewport or Outliner.

**Blueprint node:** Get Selected Level Actors

**Gotcha:** Wrap batch edits on selected actors inside an FScopedTransaction so the level designer can press Ctrl+Z to undo your tool's changes cleanly.

```cpp
if (UEditorActorSubsystem* ActorSub = GEditor->GetEditorSubsystem<UEditorActorSubsystem>())
{
    const FScopedTransaction Tx(LOCTEXT("SnapGrid", "Snap Selected Actors to Grid"));
    for (AActor* Actor : ActorSub->GetSelectedLevelActors())
    {
        Actor->Modify();
        Actor->SetActorLocation(Actor->GetActorLocation().GridSnap(50.f));
    }
}
```

### SpawnActorFromClass

```cpp
AActor* SpawnActorFromClass(TSubclassOf<AActor> ActorClass, FVector Location, FRotator Rotation = FRotator::ZeroRotator, bool bTransient = false)
```

Spawns a new actor into the active Level Editor world at the given location and rotation.

- `ActorClass`: AActor subclass to spawn.
- `Location`: World position for the spawned actor.
- `Rotation`: World rotation for the spawned actor.
- `bTransient`: When true, marks the actor transient so it is not saved with the map.

**Blueprint node:** Spawn Actor from Class (Editor)

**Gotcha:** Pass bTransient = false for actors you want saved into the level map.

```cpp
if (UEditorActorSubsystem* ActorSub = GEditor->GetEditorSubsystem<UEditorActorSubsystem>())
{
    ActorSub->SpawnActorFromClass(AMyWaypoint::StaticClass(), FVector::ZeroVector);
}
```

### SetSelectedLevelActors

```cpp
void SetSelectedLevelActors(const TArray<AActor*>& ActorsToSelect)
```

Replaces the current Level Editor viewport selection with the provided list of actors.

- `ActorsToSelect`: Actors to select in the Level Editor.

**Blueprint node:** Set Selected Level Actors

**Gotcha:** Great for QA validation tools—select all offending actors automatically so the designer can press F to focus them.

```cpp
if (UEditorActorSubsystem* ActorSub = GEditor->GetEditorSubsystem<UEditorActorSubsystem>())
{
    ActorSub->SetSelectedLevelActors(BrokenActors);
}
```
