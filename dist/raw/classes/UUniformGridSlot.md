# UUniformGridSlot — Unreal Engine 5.9 Class Reference

> The layout slot for a child inside a UUniformGridPanel, choosing its row, column, and alignment.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Components/UniformGridSlot.h"`
- **Category:** Learning Path Essentials
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UUniformGridSlot/

## Overview

UUniformGridPanel gives every cell the same size. Each child sits in a UUniformGridSlot that stores the row and column, plus horizontal and vertical alignment inside that cell. The Tetris tutorial uses a 4x4 uniform grid for the Next Piece preview.

**When to use:** Use UUniformGridSlot when placing inventory cells, Tetris preview blocks, or any evenly spaced grid item.

## Core Functions

### SetRow

```cpp
void SetRow(int32 InRow)
```

Sets the zero-based row of this child in the uniform grid.

- `InRow`: Zero-based row index.

**Blueprint node:** Set Row

**Gotcha:** Rows start at 0. A row beyond the current grid expands the grid.

```cpp
if (UUniformGridSlot* Cell = Cast<UUniformGridSlot>(PreviewTile->Slot))
{
    Cell->SetRow(2);
}
```

### SetColumn

```cpp
void SetColumn(int32 InColumn)
```

Sets the zero-based column of this child in the uniform grid.

- `InColumn`: Zero-based column index.

**Blueprint node:** Set Column

**Gotcha:** Columns start at 0. Two children in the same cell overlap.

```cpp
if (UUniformGridSlot* Cell = Cast<UUniformGridSlot>(PreviewTile->Slot))
{
    Cell->SetColumn(1);
}
```

### SetHorizontalAlignment

```cpp
void SetHorizontalAlignment(EHorizontalAlignment InHorizontalAlignment)
```

Sets horizontal alignment of the child inside its grid cell.

- `InHorizontalAlignment`: Left, center, right, or fill.

**Blueprint node:** Set Horizontal Alignment

**Gotcha:** Use Fill when tiles should occupy the whole cell, as in a block preview.

```cpp
if (UUniformGridSlot* Cell = Cast<UUniformGridSlot>(PreviewTile->Slot))
{
    Cell->SetHorizontalAlignment(HAlign_Fill);
}
```

### SetVerticalAlignment

```cpp
void SetVerticalAlignment(EVerticalAlignment InVerticalAlignment)
```

Sets vertical alignment of the child inside its grid cell.

- `InVerticalAlignment`: Top, center, bottom, or fill.

**Blueprint node:** Set Vertical Alignment

**Gotcha:** Match horizontal and vertical alignment so square tiles do not look offset.

```cpp
if (UUniformGridSlot* Cell = Cast<UUniformGridSlot>(PreviewTile->Slot))
{
    Cell->SetVerticalAlignment(VAlign_Fill);
}
```
