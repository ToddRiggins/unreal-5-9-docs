# UEditorUtilityBlueprint — Unreal Engine 5.9 Class Reference

> Blueprint asset type for editor utility Blueprints that run tools inside the Unreal Editor.

- **Module:** `Blutility` (`PublicDependencyModuleNames.Add("Blutility");`)
- **Include:** `#include "EditorUtilityBlueprint.h"`
- **Category:** Editor Tooling, Modules & Platform I/O
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UEditorUtilityBlueprint/

## Overview

UEditorUtilityBlueprint is a Blueprint class used by editor utilities. It derives from UBlueprint and is editor-only. Editor Utility Widgets are the UMG-based editor tools; this asset is the editor utility Blueprint type. Do not reference Blutility assets from runtime game modules.

**When to use:** Use editor utility Blueprints for editor actions and tools. Use UEditorUtilityWidget when the tool is a UMG panel docked in the editor. UEditorUtilityWidget already has a reference page.

## Core Functions

### AlwaysCompileOnLoad

```cpp
virtual bool AlwaysCompileOnLoad()
```

Returns whether this Blueprint is compiled when it is loaded.

**Blueprint node:** C++ only (editor)

**Gotcha:** Editor utility Blueprints are editor assets and are not part of a packaged game.

```cpp
#include "EditorUtilityBlueprint.h"

const bool bCompileOnLoad = UtilityBlueprint->AlwaysCompileOnLoad();
```

### SupportedByDefaultBlueprintFactory

```cpp
virtual bool SupportedByDefaultBlueprintFactory()
```

Returns whether the default Blueprint factory supports this Blueprint type.

**Blueprint node:** C++ only (editor)

**Gotcha:** Editor utility assets are created through the editor utility workflow.

```cpp
if (!UtilityBlueprint->SupportedByDefaultBlueprintFactory())
{
    // Created through the editor utility workflow.
}
```
