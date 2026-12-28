# FReply — Unreal Engine 5.9 Class Reference

> Return value of Slate input handlers that says whether the event was handled and requests focus, capture, or drag actions.

- **Module:** `SlateCore` (`PublicDependencyModuleNames.Add("SlateCore");`)
- **Include:** `#include "Input/Reply.h"`
- **Category:** UMG Polish & Custom Slate Widgets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FReply/

## Overview

When you override input handlers in a custom Slate widget, such as OnMouseButtonDown, OnKeyDown, or OnDragDetected, you return an FReply. FReply::Handled() tells Slate the event was consumed so it does not bubble to parent widgets; FReply::Unhandled() lets it continue. You can chain requests such as CaptureMouse, SetUserFocus, DetectDrag, or BeginDragDrop.

**When to use:** Return FReply from every Slate input override in custom widgets, and when a UMG widget overrides NativeOnMouseButtonDown or similar native events.

## Core Functions

### Handled

```cpp
static FReply Handled()
```

Creates a reply saying the event was handled.

**Blueprint node:** Slate C++ only

**Gotcha:** Returning Handled() stops the event from reaching widgets behind yours.

```cpp
#include "Input/Reply.h"

FReply SCardWidget::OnMouseButtonDown(const FGeometry& MyGeometry, const FPointerEvent& MouseEvent)
{
    if (MouseEvent.GetEffectingButton() == EKeys::LeftMouseButton)
    {
        OnCardClicked.ExecuteIfBound();
        return FReply::Handled();
    }
    return FReply::Unhandled();
}
```

### Unhandled

```cpp
static FReply Unhandled()
```

Creates a reply saying the event was not handled, so Slate continues routing it.

**Blueprint node:** Slate C++ only

**Gotcha:** Return Unhandled() for inputs your widget does not care about, otherwise you can block game input.

```cpp
return FReply::Unhandled();
```

### CaptureMouse

```cpp
FReply& CaptureMouse(TSharedRef<SWidget> InMouseCaptor)
```

Requests that the given widget capture the mouse until it is released.

- `InMouseCaptor (TSharedRef<SWidget>)`: Widget that should receive mouse events.

**Blueprint node:** Slate C++ only

**Gotcha:** Pair it with ReleaseMouseCapture() on mouse up, or the widget keeps receiving mouse moves.

```cpp
return FReply::Handled().CaptureMouse(SharedThis(this));
```

### DetectDrag

```cpp
FReply& DetectDrag(const TSharedRef<SWidget>& DetectDragInMe, FKey DragKey)
```

Asks Slate to watch for a drag starting with the given key, which later triggers OnDragDetected.

- `DetectDragInMe (const TSharedRef<SWidget>&)`: Widget that wants to detect the drag.
- `DragKey (FKey)`: Mouse button that starts the drag.

**Blueprint node:** Slate C++ only

**Gotcha:** Drag detection waits until the pointer moves past a threshold.

```cpp
return FReply::Handled().DetectDrag(SharedThis(this), EKeys::LeftMouseButton);
```
