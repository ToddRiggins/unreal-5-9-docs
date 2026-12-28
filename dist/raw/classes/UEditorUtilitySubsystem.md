# UEditorUtilitySubsystem — Unreal Engine 5.9 Class Reference

> Editor subsystem that spawns editor utility widget tabs and runs editor utility assets.

- **Module:** `Blutility` (`PublicDependencyModuleNames.Add("Blutility");`)
- **Include:** `#include "EditorUtilitySubsystem.h"`
- **Category:** Editor Tooling, Modules & Platform I/O
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UEditorUtilitySubsystem/

## Overview

UEditorUtilitySubsystem manages Editor Utility Widgets and utility tasks. It can spawn dockable tabs from editor utility widget Blueprints and can try to run utility assets. Get it from the editor subsystem collection. It is editor-only. It replaces UEditorUtilityWidget in this wave because that widget already has a page.

**When to use:** Use this subsystem to open editor utility widget tabs from C++ or to run utility assets. UEditorUtilityWidget is the widget itself.

## Key Properties

- `OnBeginPIE` (`FOnEditorUtilityPIEEvent`): Event broadcast when Play In Editor begins.
- `OnEndPIE` (`FOnEditorUtilityPIEEvent`): Event broadcast when Play In Editor ends.

## Core Functions

### SpawnAndRegisterTab

```cpp
UEditorUtilityWidget* SpawnAndRegisterTab(UEditorUtilityWidgetBlueprint* InBlueprint)
```

Spawns an editor utility widget and registers it as a tab.

- `InBlueprint (UEditorUtilityWidgetBlueprint*)`: Widget Blueprint to spawn.

**Blueprint node:** BlueprintCallable (editor)

**Gotcha:** Returns nullptr if the tab cannot be created.

```cpp
#include "EditorUtilitySubsystem.h"
#include "Editor.h"

UEditorUtilitySubsystem* Subsystem = GEditor->GetEditorSubsystem<UEditorUtilitySubsystem>();
UEditorUtilityWidget* Widget = Subsystem->SpawnAndRegisterTab(UtilityWidgetBlueprint);
```

### CloseTabByID

```cpp
bool CloseTabByID(FName NewTabID)
```

Closes a registered editor utility tab.

- `NewTabID (FName)`: Tab id to close.

**Blueprint node:** BlueprintCallable (editor)

**Gotcha:** Returns false if no tab with that id is registered.

```cpp
Subsystem->CloseTabByID(TabID);
```

### TryRun

```cpp
bool TryRun(UObject* Asset)
```

Tries to run an editor utility asset.

- `Asset (UObject*)`: Utility asset to run.

**Blueprint node:** BlueprintCallable (editor)

**Gotcha:** Returns false if the asset is not a runnable editor utility.

```cpp
Subsystem->TryRun(UtilityAsset);
```
