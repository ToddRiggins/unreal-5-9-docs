# IDetailCustomization — Unreal Engine 5.9 Class Reference

> Interface for a class that customizes how an object or struct appears in the editor Details panel.

- **Module:** `PropertyEditor` (`PublicDependencyModuleNames.Add("PropertyEditor");`)
- **Include:** `#include "IDetailCustomization.h"`
- **Category:** Editor Tooling, Modules & Platform I/O
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/IDetailCustomization/

## Overview

IDetailCustomization lets an editor module change the Details panel layout for a class. Implement CustomizeDetails, then register the customization with the Property Editor module. The layout builder edits categories and adds rows. This is editor-only C++.

**When to use:** Use IDetailCustomization when the default Details panel for a class needs custom rows, buttons, or grouping. Runtime gameplay modules should not depend on PropertyEditor.

## Core Functions

### CustomizeDetails

```cpp
virtual void CustomizeDetails(IDetailLayoutBuilder& DetailBuilder)
```

Builds the custom Details panel layout.

- `DetailBuilder (IDetailLayoutBuilder&)`: Layout builder used to edit categories and add rows.

**Blueprint node:** C++ only (editor)

**Gotcha:** Do not keep the layout builder after CustomizeDetails returns.

```cpp
#include "IDetailCustomization.h"
#include "DetailLayoutBuilder.h"

void FMyDetails::CustomizeDetails(IDetailLayoutBuilder& DetailBuilder)
{
    DetailBuilder.EditCategory(TEXT("My Settings"));
}
```

### PendingDelete

```cpp
virtual void PendingDelete()
```

Called before the customization is destroyed, so it can release resources.

**Blueprint node:** C++ only (editor)

**Gotcha:** Unregister delegates here if the customization subscribed to them.

```cpp
void FMyDetails::PendingDelete()
{
    // Release editor resources held by this customization.
}
```
