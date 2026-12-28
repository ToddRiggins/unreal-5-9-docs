# UExpandableArea — Unreal Engine 5.9 Class Reference

> Collapsible section with a clickable header and a body that expands or collapses.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Components/ExpandableArea.h"`
- **Category:** UMG Polish & Custom Slate Widgets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UExpandableArea/

## Overview

UExpandableArea has two named slots: Header Content and Body. Clicking the header toggles whether the body is visible. It is useful for settings groups, quest logs, codex entries, and editor-style panels where the player can hide details.

**When to use:** Use expandable areas to organize long menus into collapsible groups.

## Key Properties

- `bIsExpanded` (`bool`): Whether the body is currently shown.
- `HeaderContent` (`TObjectPtr<UWidget>`): Named slot widget shown in the clickable header.
- `BodyContent` (`TObjectPtr<UWidget>`): Named slot widget shown when expanded.
- `MaxHeight` (`float`): Maximum height of the body area (0 means unlimited).
- `OnExpansionChanged` (`FOnExpandableAreaExpansionChanged`): Event fired when the area expands or collapses.

## Core Functions

### SetIsExpanded

```cpp
void SetIsExpanded(bool bIsExpanded)
```

Expands or collapses the area.

- `bIsExpanded (bool)`: True to show the body.

**Blueprint node:** Set Is Expanded

**Gotcha:** Set the initial state in the Designer or on construct so players see the intended default.

```cpp
AdvancedSettingsArea->SetIsExpanded(true);
```

### GetIsExpanded

```cpp
bool GetIsExpanded() const
```

Returns whether the area is expanded.

**Blueprint node:** Get Is Expanded

**Gotcha:** Read this when saving UI preferences.

```cpp
Settings->bCodexLoreExpanded = LoreArea->GetIsExpanded();
```

### SetIsExpanded_Animated

```cpp
void SetIsExpanded_Animated(bool bIsExpanded)
```

Expands or collapses the area with an animation.

- `bIsExpanded (bool)`: True to animate open.

**Blueprint node:** Set Is Expanded Animated

**Gotcha:** Animated changes take time; do not read layout sizes immediately afterwards.

```cpp
QuestCategoryArea->SetIsExpanded_Animated(!QuestCategoryArea->GetIsExpanded());
```
