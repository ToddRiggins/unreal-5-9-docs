# UGridPanel — Unreal Engine 5.9 Class Reference

> Flexible UMG table layout container that places child widgets at explicit Row/Column coordinates with row and column spanning.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Components/GridPanel.h"`
- **Category:** Slate Core & UMG Layout Polish
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGridPanel/

## Overview

UGridPanel lets you arrange UMG widgets into a structured 2D grid where individual cells can span multiple rows or columns and define custom column/row fill ratios. Unlike UUniformGridPanel, cells can vary in width and height, making it great for scoreboards, skill trees, and asymmetric HUD panels.

**When to use:** Use UGridPanel for scoreboards, crafting matrices, skill trees, or settings tables where columns need independent widths or multi-cell spans.

## Key Lifecycle Events

- `AddChildToGrid(UWidget*, int32 Row, int32 Column)`: Adds a widget into a specific row and column and returns its UGridSlot for span and alignment tuning.

## Core Functions

### AddChildToGrid

```cpp
UGridSlot* AddChildToGrid(UWidget* Content, int32 InRow = 0, int32 InColumn = 0)
```

Inserts a child widget at the specified zero-based row and column and returns its UGridSlot.

- `Content`: Child UWidget to place in the grid.
- `InRow`: Zero-based row index.
- `InColumn`: Zero-based column index.

**Blueprint node:** Add Child to Grid

**Gotcha:** Always configure SetHorizontalAlignment, SetVerticalAlignment, and SetColumnSpan on the returned UGridSlot rather than on the child widget.

```cpp
if (UGridSlot* LabelSlot = KeybindGrid->AddChildToGrid(ActionLabel, RowIndex, 0))
{
    LabelSlot->SetVerticalAlignment(VAlign_Center);
    LabelSlot->SetPadding(FMargin(0.f, 4.f, 16.f, 4.f));
}
KeybindGrid->AddChildToGrid(KeyButton, RowIndex, 1);
```

### SetColumnFill

```cpp
void SetColumnFill(int32 ColumnIndex, float Coefficient)
```

Assigns a proportional stretch weight to a column so it expands to fill remaining horizontal space.

- `ColumnIndex`: Zero-based column index.
- `Coefficient`: Relative fill weight (0.0 means auto-size to content).

**Blueprint node:** Set Column Fill

**Gotcha:** Set Coefficient > 0 on the main description column so short labels stay compact while the main column stretches cleanly.

```cpp
ScoreboardGrid->SetColumnFill(0, 2.0f);
ScoreboardGrid->SetColumnFill(1, 1.0f);
```

### SetRowFill

```cpp
void SetRowFill(int32 RowIndex, float Coefficient)
```

Assigns a proportional vertical stretch weight to a specific grid row.

- `RowIndex`: Zero-based row index.
- `Coefficient`: Relative vertical fill weight.

**Blueprint node:** Set Row Fill

**Gotcha:** Leave RowFill unset (0) for standard scrollable tables so rows size naturally to their text height.

```cpp
MainLayoutGrid->SetRowFill(1, 1.0f);
```

### ClearChildren

```cpp
virtual void ClearChildren()
```

Removes all child widgets from the grid panel.

**Blueprint node:** Clear Children

**Gotcha:** Call ClearChildren() before rebuilding a dynamic scoreboard grid so old rows do not overlap new ones.

```cpp
ScoreboardGrid->ClearChildren();
for (int32 i = 0; i < Players.Num(); ++i)
{
    AddScoreboardRow(i, Players[i]);
}
```
