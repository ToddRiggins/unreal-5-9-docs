# AEditorUtilityActor — Unreal Engine 5.9 Class Reference

> Editor-only actor that can run editor utility logic and optionally receive editor input.

- **Module:** `Blutility` (`PublicDependencyModuleNames.Add("Blutility");`)
- **Include:** `#include "EditorUtilityActor.h"`
- **Category:** Editor Tooling, Modules & Platform I/O
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/AEditorUtilityActor/

## Overview

AEditorUtilityActor is an actor for editor tools. It has a Run event and can receive editor input when bReceivesEditorInput is enabled. The fallback name UEditorUtilityActor is not the UE 5.9 class name; the verified class is AEditorUtilityActor. It replaces UAssetEditorSubsystem, which already has a page.

**When to use:** Use AEditorUtilityActor for editor tools that need an actor. Use UEditorUtilityWidget for dockable editor UI.

## Key Properties

- `bReceivesEditorInput` (`bool`): Whether this actor receives input in the editor.

## Core Functions

### Run

```cpp
void Run()
```

Runs the editor utility actor. This is exposed as an editor utility event.

**Blueprint node:** Blueprint event (editor)

**Gotcha:** This is editor tooling, not gameplay BeginPlay.

```cpp
#include "EditorUtilityActor.h"

UtilityActor->Run();
```

### SetReceivesEditorInput

```cpp
void SetReceivesEditorInput(bool bInValue)
```

Sets whether the actor receives editor input.

- `bInValue (bool)`: True to receive editor input.

**Blueprint node:** BlueprintCallable (editor)

**Gotcha:** Editor input is separate from Play In Editor gameplay input.

```cpp
UtilityActor->SetReceivesEditorInput(true);
```

### GetReceivesEditorInput

```cpp
bool GetReceivesEditorInput()
```

Returns whether the actor receives editor input.

**Blueprint node:** BlueprintCallable (editor)

**Gotcha:** Check this before relying on editor input callbacks.

```cpp
if (UtilityActor->GetReceivesEditorInput())
{
    // The actor is set to receive editor input.
}
```
