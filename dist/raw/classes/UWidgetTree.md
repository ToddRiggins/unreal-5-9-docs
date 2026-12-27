# UWidgetTree — Unreal Engine 5.9 Class Reference

> Hierarchy owner inside every UUserWidget that creates, stores, searches, and traverses all child UMG widgets.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Blueprint/WidgetTree.h"`
- **Category:** Slate Core & UMG Layout Polish
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UWidgetTree/

## Overview

Every UUserWidget owns a WidgetTree pointer that holds its RootWidget and creates runtime child widgets cleanly with the proper Outer chain. Whenever you spawn UMG widgets dynamically in C++ inside a UserWidget—or need to walk every child widget to apply a theme or collect buttons—UWidgetTree is the right API.

**When to use:** Use UWidgetTree::ConstructWidget() when building dynamic UI sub-widgets in C++, and ForEachWidget() when traversing a widget hierarchy.

## Key Lifecycle Events

- `ConstructWidget<T>(...)`: Instantiates a new child UWidget owned by this WidgetTree.
- `ForEachWidget(TFunctionRef<void(UWidget*)>)`: Walks every widget in the hierarchy depth-first.

## Core Functions

### ConstructWidget

```cpp
template <typename WidgetT> WidgetT* ConstructWidget(TSubclassOf<UWidget> WidgetClass = WidgetT::StaticClass(), FName WidgetName = NAME_None)
```

Creates a new UWidget owned by this WidgetTree so it participates cleanly in UMG serialization and Garbage Collection.

- `WidgetClass`: Class of widget to instantiate.
- `WidgetName`: Optional unique name for the widget.

**Blueprint node:** Construct Object from Class (C++ preferred via WidgetTree)

**Gotcha:** Inside a UUserWidget, use WidgetTree->ConstructWidget<UTextBlock>() for primitive UMG widgets (TextBlock, Image, Button) instead of CreateWidget(), which is meant for UUserWidget subclasses.

```cpp
if (UTextBlock* Line = WidgetTree->ConstructWidget<UTextBlock>(UTextBlock::StaticClass()))
{
    Line->SetText(FText::FromString(CombatLogEntry));
    CombatLogBox->AddChildToVerticalBox(Line);
}
```

### ForEachWidget

```cpp
void ForEachWidget(TFunctionRef<void(UWidget*)> Predicate) const
```

Iterates over every widget in the UUserWidget's hierarchy.

- `Predicate`: Lambda invoked once for each UWidget in the tree.

**Blueprint node:** C++ only

**Gotcha:** ForEachWidget visits direct children of this UUserWidget's tree—it does not recurse into nested UUserWidget sub-trees unless you invoke their WidgetTree too.

```cpp
TArray<UButton*> MenuButtons;
WidgetTree->ForEachWidget([&MenuButtons](UWidget* Widget)
{
    if (UButton* Btn = Cast<UButton>(Widget))
    {
        MenuButtons.Add(Btn);
    }
});
```

### FindWidget

```cpp
UWidget* FindWidget(const FName& Name) const
```

Searches the widget tree for a child widget with the exact designer name.

- `Name`: FName assigned to the widget in the UMG Designer.

**Blueprint node:** C++ only

**Gotcha:** Prefer UPROPERTY(meta=(BindWidget)) for compile-time safety; use FindWidget() only for dynamic or optional designer slots.

```cpp
if (UImage* OptionalBadge = Cast<UImage>(WidgetTree->FindWidget(FName(TEXT("NewBadgeIcon")))))
{
    OptionalBadge->SetVisibility(ESlateVisibility::Visible);
}
```

### RemoveWidget

```cpp
bool RemoveWidget(UWidget* Widget)
```

Detaches a widget from its parent panel and removes it from the tree.

- `Widget`: Child widget to remove.

**Blueprint node:** Remove from Parent (on child)

**Gotcha:** If you are removing all children of a panel, calling Panel->ClearChildren() is cleaner and faster than removing one by one.

```cpp
if (ActiveStatusChip)
{
    WidgetTree->RemoveWidget(ActiveStatusChip);
    ActiveStatusChip = nullptr;
}
```
