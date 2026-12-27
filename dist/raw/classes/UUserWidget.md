# UUserWidget — Unreal Engine 5.9 Class Reference

> The base class for every UMG screen, HUD overlay, menu, and reusable UI panel you design in the Widget Blueprint editor.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Blueprint/UserWidget.h"`
- **Category:** UI & HUD
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UUserWidget/

## Overview

UUserWidget is the Unreal equivalent of a Unity Canvas prefab or a Godot Control scene. You lay out visual elements (buttons, text, bars, animations) in a Widget Blueprint, then optionally reparent it to a C++ UUserWidget subclass using meta=(BindWidget) UPROPERTY pointers so C++ can drive health bars, inventory lists, and button callbacks without fragile Blueprint bindings.

**When to use:** Use UUserWidget for almost all game UI: HUDs, pause menus, inventory grids, tooltips, and world-space health bars (via UWidgetComponent). Only drop down to raw Slate (SWidget) for custom editor tools or ultra-high-frequency procedural widgets.

## Key Properties

- `bIsFocusable` (`bool`): Deprecated direct field — use SetIsFocusable(true) when the widget should accept keyboard or gamepad focus.
- `WidgetTree` (`TObjectPtr<UWidgetTree>`): Owns the hierarchy of child UWidget instances constructed for this UserWidget.
- `ActiveSequencePlayers` (`TArray<TObjectPtr<UUMGSequencePlayer>>`): Currently playing UWidgetAnimation timeline players.

## Key Lifecycle Events

- `NativeOnInitialized()`: Runs once when the widget is first created. Bind button OnClicked delegates here so they do not re-bind every time the widget is re-added to the viewport.
- `NativeConstruct()`: Runs every time the widget is added to the viewport or a parent panel. Refresh dynamic data and play intro animations here.
- `NativeDestruct()`: Runs when removed from parent. Unbind external gameplay delegates or stop looping UI sounds here.

## Core Functions

### CreateWidget (Template Helper)

```cpp
template <typename WidgetT = UUserWidget> WidgetT* CreateWidget(APlayerController* OwningPlayer, TSubclassOf<UUserWidget> UserWidgetClass)
```

Instantiates a UUserWidget (usually a Widget Blueprint class) owned by a local APlayerController, UGameInstance, or UWorld.

- `OwningPlayer`: Local APlayerController that owns this widget (sets input routing and local player context).
- `UserWidgetClass`: TSubclassOf<UUserWidget> pointing to your WBP_HUD or custom subclass.

**Blueprint node:** Create Widget

**Gotcha:** Never call CreateWidget on a dedicated server — check IsLocalController() on your APlayerController first.

```cpp
if (IsLocalController() && HudWidgetClass)
{
    HudWidget = CreateWidget<UMyHudWidget>(this, HudWidgetClass);
    if (HudWidget)
    {
        HudWidget->AddToViewport(/*ZOrder=*/0);
    }
}
```

### AddToViewport / AddToPlayerScreen

```cpp
void AddToViewport(int32 ZOrder = 0)
```

Attaches the widget to the game viewport so it renders on screen. Higher ZOrder values draw on top of lower ones.

- `ZOrder`: Layering order; higher integers draw in front (e.g. 0 for HUD, 10 for pause menu, 100 for modal dialogs).

**Blueprint node:** Add to Viewport / Add to Player Screen

**Gotcha:** In local split-screen multiplayer, use AddToPlayerScreen() instead of AddToViewport() so the widget stays inside that player's split-screen quadrant.

```cpp
if (PauseMenuWidget && !PauseMenuWidget->IsInViewport())
{
    PauseMenuWidget->AddToViewport(/*ZOrder=*/20);
    FInputModeUIOnly Mode;
    Mode.SetWidgetToFocus(PauseMenuWidget->TakeWidget());
    GetOwningPlayer()->SetInputMode(Mode);
    GetOwningPlayer()->bShowMouseCursor = true;
}
```

### RemoveFromParent

```cpp
virtual void RemoveFromParent() override
```

Detaches the widget from the viewport or its parent panel, triggering NativeDestruct() and allowing garbage collection once no UPROPERTY references remain.

**Blueprint node:** Remove from Parent

**Gotcha:** Calling RemoveFromParent() does not immediately destroy the UObject if you still store it in a UPROPERTY pointer — you can re-add the same instance later.

```cpp
void UMyPauseMenu::CloseMenu()
{
    RemoveFromParent();
    if (APlayerController* PC = GetOwningPlayer())
    {
        PC->SetInputMode(FInputModeGameOnly());
        PC->bShowMouseCursor = false;
    }
}
```

### PlayAnimation

```cpp
UUMGSequencePlayer* PlayAnimation(UWidgetAnimation* InAnimation, float StartAtTime = 0.0f, int32 NumLoopsToPlay = 1, EUMGSequencePlayMode::Type PlayMode = EUMGSequencePlayMode::Forward, float PlaybackSpeed = 1.0f, bool bRestoreState = false)
```

Plays a UMG timeline animation authored in the Widget Blueprint (bound in C++ via UPROPERTY(Transient, meta=(BindWidgetAnim))).

- `InAnimation`: Pointer to the bound UWidgetAnimation asset.
- `StartAtTime`: Offset in seconds from which playback begins.
- `NumLoopsToPlay`: Number of loops (pass 0 to loop infinitely).
- `PlayMode`: Forward, Reverse, or PingPong.
- `PlaybackSpeed`: Speed multiplier (1.0 = normal).
- `bRestoreState`: When true, resets animated properties when playback finishes.

**Blueprint node:** Play Animation

**Gotcha:** Always mark bound UWidgetAnimation pointers with the Transient UPROPERTY specifier alongside meta=(BindWidgetAnim).

```cpp
// In header: UPROPERTY(Transient, meta=(BindWidgetAnim)) TObjectPtr<UWidgetAnimation> DamageFlashAnim;
void UMyHudWidget::PlayDamageFlash()
{
    if (DamageFlashAnim)
    {
        PlayAnimation(DamageFlashAnim, 0.f, 1, EUMGSequencePlayMode::Forward, 1.25f);
    }
}
```

### GetOwningPlayer / GetOwningPlayerPawn

```cpp
APlayerController* GetOwningPlayer() const
```

Returns the local APlayerController (or its currently possessed APawn) that owns this widget.

**Blueprint node:** Get Owning Player / Get Owning Player Pawn

**Gotcha:** GetOwningPlayerPawn() can return nullptr during respawn transitions or spectator mode — always null-check it.

```cpp
if (APawn* Pawn = GetOwningPlayerPawn())
{
    if (UMyHealthComponent* Health = Pawn->FindComponentByClass<UMyHealthComponent>())
    {
        UpdateHealthBar(Health->GetHealthPercent());
    }
}
```
