# UCommonUIActionRouterBase — Unreal Engine 5.9 Class Reference

> Local-player subsystem that routes UI input actions, manages CommonUI input modes (Menu vs Game), and displays context-sensitive gamepad/key prompts.

- **Module:** `CommonUI` (`PublicDependencyModuleNames.Add("CommonUI");`)
- **Include:** `#include "Input/CommonUIActionRouterBase.h"`
- **Category:** CommonUI, Slate & Widgets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UCommonUIActionRouterBase/

## Overview

UCommonUIActionRouterBase sits beneath CommonUI and tracks the active tree of UCommonActivatableWidget screens. Whenever a widget activates or deactivates, the router recomputes the active UI input mode, binds/unbinds Enhanced Input or DataTable UI actions, and updates bound action bars. Add "CommonUI" to Build.cs.

**When to use:** Query UCommonUIActionRouterBase when you need to inspect the active UI input mode, register custom UI action bindings in C++, or listen for input-config transitions.

## Key Properties

- `ActiveInputConfig` (`FUIInputConfig`): The currently active UI input mode and mouse capture configuration.

## Key Lifecycle Events

- `UCommonUIActionRouterBase::Get(const UWidget& ContextWidget)`: Static helper returning the owning LocalPlayer's action router.

## Core Functions

### Get

```cpp
static UCommonUIActionRouterBase* Get(const UWidget& ContextWidget)
```

Retrieves the UCommonUIActionRouterBase subsystem for the LocalPlayer that owns ContextWidget.

- `ContextWidget`: Any UWidget belonging to the local player.

**Blueprint node:** C++ CommonUI Router

**Gotcha:** Always null-check the result in editor preview or dedicated server builds where no LocalPlayer exists.

```cpp
if (UCommonUIActionRouterBase* Router = UCommonUIActionRouterBase::Get(*this))
{
    const bool bInMenu = Router->GetActiveInputMode() == ECommonInputMode::Menu;
}
```

### GetActiveInputMode

```cpp
ECommonInputMode GetActiveInputMode() const
```

Returns the current effective input mode (Game, Menu, or All) managed by CommonUI.

**Blueprint node:** C++ CommonUI Router

**Gotcha:** Avoid fighting the Action Router with manual PlayerController::SetInputMode() calls — let your UCommonActivatableWidget::GetDesiredInputConfig() drive it.

```cpp
if (UCommonUIActionRouterBase* Router = ULocalPlayer::GetSubsystem<UCommonUIActionRouterBase>(PC->GetLocalPlayer()))
{
    if (Router->GetActiveInputMode() == ECommonInputMode::Menu) { return; }
}
```

### RegisterUIActionBinding

```cpp
FUIActionBindingHandle RegisterUIActionBinding(const UWidget& Widget, const FBindUIActionArgs& BindActionArgs)
```

Registers a context-sensitive UI action (like "Compare Item" or "Sort Inventory") scoped to Widget's active lifetime.

- `Widget`: The widget owning this action binding.
- `BindActionArgs`: Action DataTable row or Enhanced InputAction plus the callback delegate.

**Blueprint node:** Register UI Action Binding

**Gotcha:** Store the returned FUIActionBindingHandle and call Handle.Unregister() if you need to remove the action early.

```cpp
FBindUIActionArgs Args(SortInventoryActionRow, /*bDisplayInActionBar=*/true, FSimpleDelegate::CreateUObject(this, &UInventoryScreen::SortItems));
SortActionHandle = RegisterUIActionBinding(Args);
```

### SetActiveUIInputConfig

```cpp
void SetActiveUIInputConfig(const FUIInputConfig& NewConfig, const UObject* InConfigSource = nullptr)
```

Explicitly overrides the active UI input config when no activatable widget owns the current state (such as returning to pure gameplay).

- `NewConfig`: Desired FUIInputConfig (Game, Menu, or All + mouse capture mode).
- `InConfigSource`: Optional source object for debugging who changed the config.

**Blueprint node:** C++ CommonUI Router

**Gotcha:** Prefer overriding GetDesiredInputConfig() on your UCommonActivatableWidget whenever a screen is open.

```cpp
Router->SetActiveUIInputConfig(FUIInputConfig(ECommonInputMode::Game, EMouseCaptureMode::CapturePermanently));
```
