# UScrollBox — Unreal Engine 5.9 Class Reference

> Scrollable vertical or horizontal container with mouse-wheel, touch drag, and gamepad focus auto-scrolling for quests, chat logs, and settings lists.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Components/ScrollBox.h"`
- **Category:** UMG Layout, Lists & Input Widgets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UScrollBox/

## Overview

UScrollBox wraps an arbitrary list of child widgets inside a smooth scrollable viewport with optional scrollbars, inertial touch scrolling, and automatic scroll-into-view when navigating with a gamepad or keyboard.

**When to use:** Use UScrollBox for small-to-medium scrollable lists (under ~100 items) like settings menus, quest descriptions, chat histories, and crafting recipes; use UListView for virtualized lists with hundreds of rows.

## Key Properties

- `Orientation` (`TEnumAsByte<EOrientation>`): Orient_Vertical or Orient_Horizontal scroll direction.
- `ScrollBarVisibility` (`ESlateVisibility`): Controls whether the scrollbar is always visible, auto-hidden, or collapsed.
- `bAnimateWheelScrolling` (`bool`): Enables smooth eased interpolation on mouse-wheel ticks.

## Core Functions

### ScrollToEnd

```cpp
void ScrollToEnd()
```

Scrolls immediately to the bottom (or right end) of the scroll box—ideal for chat logs and combat feeds.

**Blueprint node:** Scroll to End

**Gotcha:** If you just added a new child widget on the same frame, layout hasn't measured it yet—ScrollToEnd() handles deferred scroll cleanly in UE 5.

```cpp
ChatScrollBox->AddChild(NewChatLineWidget);
ChatScrollBox->ScrollToEnd();
```

### ScrollWidgetIntoView

```cpp
void ScrollWidgetIntoView(UWidget* WidgetToFind, bool AnimateScroll = true, EDescendantScrollDestination ScrollDestination = EDescendantScrollDestination::IntoView, float Padding = 0)
```

Smoothly scrolls until a specific descendant widget is visible inside the viewport.

- `WidgetToFind`: Child or nested descendant widget to reveal.
- `AnimateScroll`: True for smooth animation, false to snap.
- `ScrollDestination`: IntoView, TopOrLeft, Center, or BottomOrRight.
- `Padding`: Extra pixel margin around the revealed widget.

**Blueprint node:** Scroll Widget Into View

**Gotcha:** Essential for gamepad menus so the currently focused row stays centered as the player presses D-pad Up/Down.

```cpp
QuestScrollBox->ScrollWidgetIntoView(FocusedQuestRow, true, EDescendantScrollDestination::Center, 12.f);
```

### SetScrollOffset

```cpp
void SetScrollOffset(float NewScrollOffset)
```

Jumps directly to a pixel scroll offset from the top/start of the content.

- `NewScrollOffset`: Offset in Slate units (0.0 = top).

**Blueprint node:** Set Scroll Offset

**Gotcha:** Call ScrollToStart() (equivalent to offset 0) when switching tabs so the new tab doesn't start scrolled halfway down.

```cpp
ShopItemsScrollBox->ScrollToStart();
```

### GetScrollOffsetOfEnd

```cpp
float GetScrollOffsetOfEnd() const
```

Returns the maximum scroll offset in Slate units, useful for checking whether the user is already near the bottom.

**Blueprint node:** Get Scroll Offset of End

**Gotcha:** Check GetScrollOffset() >= GetScrollOffsetOfEnd() - 24.f before auto-scrolling a chat box so you don't yank the scroll bar away while the player is reading older messages.

```cpp
const bool bWasAtBottom = ChatScrollBox->GetScrollOffset() >= (ChatScrollBox->GetScrollOffsetOfEnd() - 24.f);
ChatScrollBox->AddChild(NewLine);
if (bWasAtBottom)
{
    ChatScrollBox->ScrollToEnd();
}
```
