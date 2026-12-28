# UUniformGridPanel — Unreal Engine 5.9 Class Reference

> Grid layout container where every row and column automatically shares the exact same cell size—ideal for Tetris previews, inventories, and tile boards.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Components/UniformGridPanel.h"`
- **Category:** UMG Layout, Lists & Input Widgets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UUniformGridPanel/

## Overview

Unlike `UGridPanel` (where each row and column can have a different size), `UUniformGridPanel` guarantees that every cell has identical width and height, with uniform padding between cells. It is the cleanest, fastest way to build a 4×4 Tetris Next Piece preview grid, a backpack inventory matrix, or a level-select tile screen in UMG.

**When to use:** Use UUniformGridPanel whenever every cell in your grid should be identically sized—such as a 4×4 Tetromino preview, an inventory grid, or a character-select roster.

## Key Properties

- `SlotPadding` (`FMargin`): Uniform margin applied around every cell in the grid.
- `MinDesiredSlotWidth` (`float`): Minimum width for every column cell.
- `MinDesiredSlotHeight` (`float`): Minimum height for every row cell.

## Core Functions

### AddChildToUniformGrid

```cpp
UUniformGridSlot* AddChildToUniformGrid(UWidget* Content, int32 InRow = 0, int32 InColumn = 0)
```

Places a child widget at the specified zero-based (Row, Column) coordinate and returns its UUniformGridSlot.

- `Content`: Child widget to place in the cell.
- `InRow`: Zero-based row index (top to bottom).
- `InColumn`: Zero-based column index (left to right).

**Blueprint node:** Add Child to Uniform Grid

**Gotcha:** Set both HorizontalAlignment(HAlign_Fill) and VerticalAlignment(VAlign_Fill) on the returned slot so UImage cells fill their square completely.

```cpp
NextPieceGrid->ClearChildren();
PreviewCells.Reset();
for (int32 Row = 0; Row < 4; ++Row)
{
    for (int32 Col = 0; Col < 4; ++Col)
    {
        UImage* Cell = WidgetTree->ConstructWidget<UImage>(UImage::StaticClass());
        if (UUniformGridSlot* GridSlot = NextPieceGrid->AddChildToUniformGrid(Cell, Row, Col))
        {
            GridSlot->SetHorizontalAlignment(HAlign_Fill);
            GridSlot->SetVerticalAlignment(VAlign_Fill);
        }
        PreviewCells.Add(Cell);
    }
}
```

### SetSlotPadding

```cpp
void SetSlotPadding(FMargin InSlotPadding)
```

Sets the uniform gap margin applied around every cell in the grid.

- `InSlotPadding`: Margin in Slate units between adjacent grid cells.

**Blueprint node:** Set Slot Padding

**Gotcha:** A 2px SlotPadding creates crisp 4px gutters between adjacent colored tiles without needing per-cell borders.

```cpp
NextPieceGrid->SetSlotPadding(FMargin(2.f));
```

### SetMinDesiredSlotWidth

```cpp
void SetMinDesiredSlotWidth(float InMinDesiredSlotWidth)
```

Sets the minimum pixel width enforced on every column in the uniform grid.

- `InMinDesiredSlotWidth`: Minimum cell width in Slate units.

**Blueprint node:** Set Min Desired Slot Width

**Gotcha:** Set both MinDesiredSlotWidth and MinDesiredSlotHeight to the same value (e.g. 28.f) to keep preview tiles perfectly square.

```cpp
NextPieceGrid->SetMinDesiredSlotWidth(28.f);
NextPieceGrid->SetMinDesiredSlotHeight(28.f);
```

### SetMinDesiredSlotHeight

```cpp
void SetMinDesiredSlotHeight(float InMinDesiredSlotHeight)
```

Sets the minimum pixel height enforced on every row in the uniform grid.

- `InMinDesiredSlotHeight`: Minimum cell height in Slate units.

**Blueprint node:** Set Min Desired Slot Height

**Gotcha:** Always pair with SetMinDesiredSlotWidth when displaying square icons or puzzle blocks.

```cpp
InventoryGrid->SetMinDesiredSlotHeight(bCompactMode ? 48.f : 64.f);
```
