# UVerticalBox — Unreal Engine 5.9 Class Reference

> Auto-layout UMG container that stacks child widgets vertically with padding, horizontal/vertical alignment, and Auto vs Fill sizing.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Components/VerticalBox.h"`
- **Category:** CommonUI, Slate & Widgets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UVerticalBox/

## Overview

UVerticalBox is the workhorse layout panel for menus, quest trackers, settings rows, kill feeds, and dialogue choices. Add child widgets dynamically with AddChildToVerticalBox() and configure spacing via UVerticalBoxSlot without hardcoding pixel Y offsets. Add "UMG" to Build.cs.

**When to use:** Use UVerticalBox whenever UI items stack top-to-bottom (main menus, objective lists, chat logs, tooltip stat lines). For hundreds of scrollable rows, consider UListView/UTileView instead.

## Key Properties

- `Slots` (`TArray<TObjectPtr<UPanelSlot>>`): UVerticalBoxSlot entries storing Padding, Size (Auto/Fill), and Horizontal/Vertical Alignment.

## Key Lifecycle Events

- `AddChildToVerticalBox(UWidget* Content)`: Appends a widget to the bottom of the stack and returns its UVerticalBoxSlot*.

## Core Functions

### AddChildToVerticalBox

```cpp
UVerticalBoxSlot* AddChildToVerticalBox(UWidget* Content)
```

Appends a child widget to the vertical stack and returns its UVerticalBoxSlot for setting padding, alignment, and fill rules.

- `Content`: Child UWidget to append.

**Blueprint node:** Add Child to Vertical Box

**Gotcha:** Set Slot->SetPadding(FMargin(0.f, 0.f, 0.f, 8.f)) on the returned slot for crisp, uniform vertical spacing between rows.

```cpp
ObjectiveListBox->ClearChildren();
for (const FQuestObjective& Obj : ActiveObjectives)
{
    if (UObjectiveRowWidget* Row = CreateWidget<UObjectiveRowWidget>(GetOwningPlayer(), ObjectiveRowClass))
    {
        Row->SetupObjective(Obj);
        if (UVerticalBoxSlot* Slot = ObjectiveListBox->AddChildToVerticalBox(Row))
        {
            Slot->SetPadding(FMargin(0.f, 0.f, 0.f, 6.f));
        }
    }
}
```

### ClearChildren

```cpp
virtual void ClearChildren()
```

Removes all stacked child widgets so you can rebuild a dynamic list cleanly.

**Blueprint node:** Clear Children

**Gotcha:** Avoid calling ClearChildren() + CreateWidget() every Tick — rebuild only when the underlying data changes.

```cpp
NotificationStack->ClearChildren();
```

### GetChildAt

```cpp
UWidget* GetChildAt(int32 Index) const
```

Returns the child widget at a specific zero-based index in the vertical stack.

- `Index`: Zero-based slot index.

**Blueprint node:** Get Child At

**Gotcha:** Bounds-check Index against GetChildrenCount() before calling GetChildAt() to avoid nullptr returns.

```cpp
if (KillFeedBox->GetChildrenCount() >= 5)
{
    KillFeedBox->RemoveChildAt(0);
}
```

### HasAnyChildren

```cpp
bool HasAnyChildren() const
```

Returns true if at least one child widget is currently inside the Vertical Box.

**Blueprint node:** Has Any Children

**Gotcha:** Useful for collapsing an entire HUD panel when no active quests or buffs remain.

```cpp
QuestTrackerPanel->SetVisibility(ObjectiveListBox->HasAnyChildren() ? ESlateVisibility::SelfHitTestInvisible : ESlateVisibility::Collapsed);
```
