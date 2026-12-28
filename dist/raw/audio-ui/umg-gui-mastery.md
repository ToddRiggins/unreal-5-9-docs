# UMG GUI Mastery: Slots, Anchors, BindWidget & Input Modes

> Practical UE 5.9 UMG guide for C++ developers: the Parent Owns the Slot rule, Anchors & DPI scaling, BindWidget, Input Modes, gamepad focus, performance, and troubleshooting.

Canonical URL: https://toddriggins.github.io/unreal-5-9-docs/dist/docs/audio-ui/umg-gui-mastery/
Section: Audio & UI
Updated: 2026-12-28

If you come from C++ or web/desktop UI frameworks, Unreal Motion Graphics (UMG) can feel backwards until one mental model clicks: **a widget does not know its own position or layout rules—its parent container owns that via a Slot object.** Once you master Slots, Anchors, `BindWidget`, and Input Modes, UMG becomes predictable and fast to drive from C++.

Every Unreal Engine class below links to its [Class & Module Reference](../../../api/classes/index.html) page.

## 1. The Golden Rule: The Parent Owns the Slot

Every [UWidget](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UWidget/) placed inside a container (`UPanelWidget` subclass) gets a **Slot** object whose type depends on the **parent**, not the child:

| Parent Container | Slot Class Created on Each Child | What the Slot Controls |
| --- | --- | --- |
| [UCanvasPanel](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UCanvasPanel/) | [UCanvasPanelSlot](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UCanvasPanelSlot/) | Anchors, Offsets/Position, Size, Alignment, AutoSize, ZOrder |
| [UVerticalBox](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UVerticalBox/) | [UVerticalBoxSlot](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UVerticalBoxSlot/) | Padding, Size Rule (`Auto` vs `Fill`), Horizontal/Vertical Alignment |
| [UHorizontalBox](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UHorizontalBox/) | [UHorizontalBoxSlot](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UHorizontalBoxSlot/) | Padding, Size Rule (`Auto` vs `Fill`), Horizontal/Vertical Alignment |
| [UUniformGridPanel](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UUniformGridPanel/) | [UUniformGridSlot](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UUniformGridSlot/) | Row, Column, Horizontal/Vertical Alignment |
| [UOverlay](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UOverlay/) | `UOverlaySlot` | Padding, Horizontal/Vertical Alignment (stacks children on top of each other) |
| [USizeBox](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USizeBox/) | `USizeBoxSlot` | Single child constrained by `WidthOverride` / `HeightOverride` / Min & Max |

In C++, you position or size a child by reading its slot (or using [UWidgetLayoutLibrary](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UWidgetLayoutLibrary/)):

```cpp
#include "Blueprint/WidgetLayoutLibrary.h"
#include "Components/CanvasPanelSlot.h"
#include "Components/VerticalBoxSlot.h"

void PositionHudBadge(UWidget* BadgeWidget)
{
    if (UCanvasPanelSlot* CanvasSlot = UWidgetLayoutLibrary::SlotAsCanvasSlot(BadgeWidget))
    {
        // Pin to top-right corner with 24px margin
        CanvasSlot->SetAnchors(FAnchors(1.f, 0.f, 1.f, 0.f));
        CanvasSlot->SetAlignment(FVector2D(1.f, 0.f));
        CanvasSlot->SetPosition(FVector2D(-24.f, 24.f));
        CanvasSlot->SetAutoSize(true);
    }
}
```

:::tip Avoid Canvas Panels everywhere
Use [UCanvasPanel](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UCanvasPanel/) only for the root HUD layer or free-floating overlays. For menus, lists, and cards, nest [UOverlay](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UOverlay/), [UVerticalBox](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UVerticalBox/), [UHorizontalBox](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UHorizontalBox/), and [UUniformGridPanel](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UUniformGridPanel/)—they automatically adapt to different aspect ratios and localized text lengths without manual math.
:::

---

## 2. Anchors, Alignment, Safe Zones & DPI Scaling

- **Anchors** (`Minimum` and `Maximum` in `0..1` normalized parent space) define *which point or rectangle* of the parent the child follows when the viewport resizes:
  - **Point anchor** (`Min == Max`, e.g., `(0.5, 0.5)` center): the child keeps a fixed pixel size and stays glued to that relative point.
  - **Stretch anchor** (`Min != Max`, e.g., `(0, 0)` to `(1, 1)` full screen): `Position` / `Size` turn into **Left, Top, Right, Bottom margins**.
- **Alignment** (`0..1`) is the child's **pivot point**: `(0, 0)` is top-left, `(0.5, 0.5)` is dead center, `(1, 0)` is top-right. When anchoring to the right edge (`Anchor = 1, 0`), set `Alignment = (1, 0)` so the widget grows inward instead of hanging off-screen.
- **DPI Scaling:** Unreal scales all UMG coordinates using the **DPI Scale Rule** in **Project Settings → Engine → User Interface** (default design resolution is 1920×1080 at scale `1.0`). Wrap aspect-sensitive art in a [UScaleBox](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UScaleBox/) and wrap edge-pinned HUD elements in a [USafeZone](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USafeZone/) for TV overscan and mobile notches.

---

## 3. The C++ `BindWidget` Workflow

Instead of putting gameplay logic inside Widget Blueprints, create a C++ [UUserWidget](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UUserWidget/) subclass, declare your controls with `meta = (BindWidget)`, and reparent your Widget Blueprint (`WBP_PauseMenu`) to that C++ class.

```cpp
// PauseMenuWidget.h
#pragma once

#include "CoreMinimal.h"
#include "Blueprint/UserWidget.h"
#include "PauseMenuWidget.generated.h"

class UButton;
class UTextBlock;
class URichTextBlock;

UCLASS(Abstract)
class MYGAME_API UPauseMenuWidget : public UUserWidget
{
    GENERATED_BODY()

protected:
    virtual void NativeOnInitialized() override;
    virtual void NativeConstruct() override;
    virtual FReply NativeOnKeyDown(const FGeometry& InGeometry, const FKeyEvent& InKeyEvent) override;

    // MUST exist in WBP_PauseMenu with the exact same name & compatible type
    UPROPERTY(meta = (BindWidget))
    TObjectPtr<UButton> ResumeButton;

    UPROPERTY(meta = (BindWidget))
    TObjectPtr<UTextBlock> TitleText;

    // Optional: nullptr if designer omits it, does not break Blueprint compile
    UPROPERTY(meta = (BindWidgetOptional))
    TObjectPtr<URichTextBlock> HintText;

private:
    UFUNCTION()
    void HandleResumeClicked();
};
```

```cpp
// PauseMenuWidget.cpp
#include "PauseMenuWidget.h"
#include "Components/Button.h"
#include "Components/TextBlock.h"
#include "Components/RichTextBlock.h"

void UPauseMenuWidget::NativeOnInitialized()
{
    Super::NativeOnInitialized();

    // Bind button delegates once here (runs once per widget instance)
    if (ResumeButton)
    {
        ResumeButton->OnClicked.AddDynamic(this, &UPauseMenuWidget::HandleResumeClicked);
    }
}

void UPauseMenuWidget::NativeConstruct()
{
    Super::NativeConstruct();

    // Runs every time the widget is added to viewport
    if (TitleText)
    {
        TitleText->SetText(NSLOCTEXT("PauseMenu", "Title", "PAUSED"));
    }
    if (ResumeButton)
    {
        ResumeButton->SetKeyboardFocus();
    }
}

FReply UPauseMenuWidget::NativeOnKeyDown(const FGeometry& InGeometry, const FKeyEvent& InKeyEvent)
{
    if (InKeyEvent.GetKey() == EKeys::Escape || InKeyEvent.GetKey() == EKeys::Gamepad_FaceButton_Right)
    {
        HandleResumeClicked();
        return FReply::Handled();
    }
    return Super::NativeOnKeyDown(InGeometry, InKeyEvent);
}

void UPauseMenuWidget::HandleResumeClicked()
{
    RemoveFromParent();
}
```

:::important `NativeOnInitialized` vs `NativeConstruct`
Bind `OnClicked` delegates in **`NativeOnInitialized`** (called once when the widget is created), not `NativeConstruct` (called every time the widget is added to the viewport). Binding in `NativeConstruct` without unbinding in `NativeDestruct` causes duplicate callbacks when a menu is reopened.
:::

---

## 4. Input Modes, Mouse Cursor & Focus

When you show a menu, [APlayerController](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/APlayerController/) must switch its **Input Mode**—otherwise mouse clicks keep rotating the camera or keyboard presses never reach the UI.

| Mode Struct | Blueprint Helper ([UWidgetBlueprintLibrary](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UWidgetBlueprintLibrary/)) | Gameplay Input | UI Clicks & Focus | Typical Use |
| --- | --- | --- | --- | --- |
| `FInputModeGameOnly` | `Set Input Mode Game Only` | Yes | No | Active 3D gameplay / FPS |
| `FInputModeUIOnly` | `Set Input Mode UI Only` | Blocked | Yes | Fullscreen main menu, modal dialog |
| `FInputModeGameAndUI` | `Set Input Mode Game And UI` | Yes | Yes | Inventory, pause toggle (ESC), RTS/tactics HUD |

```cpp
void AMyPlayerController::OpenPauseMenu(TSubclassOf<UUserWidget> MenuClass)
{
    if (!MenuClass) return;

    ActiveMenu = CreateWidget<UUserWidget>(this, MenuClass);
    if (!ActiveMenu) return;

    ActiveMenu->AddToViewport(10); // Higher ZOrder sits above HUD (0)

    FInputModeGameAndUI Mode;
    Mode.SetWidgetToFocus(ActiveMenu->TakeWidget());
    Mode.SetLockMouseToViewportBehavior(EMouseLockMode::DoNotLock);
    Mode.SetHideCursorDuringCapture(false);
    SetInputMode(Mode);
    SetShowMouseCursor(true);
}

void AMyPlayerController::ClosePauseMenu()
{
    if (ActiveMenu)
    {
        ActiveMenu->RemoveFromParent();
        ActiveMenu = nullptr;
    }

    SetInputMode(FInputModeGameOnly());
    SetShowMouseCursor(false);
}
```

```blueprint
{
  "id": "umg-open-menu-input-mode",
  "graph": "Event Graph",
  "gapX": 52,
  "rowGap": 36,
  "title": "Opening a Pause Menu in PlayerController: Create Widget, Store ActiveMenu, Add to Viewport, Set Input Mode Game And UI, and Show Mouse Cursor",
  "caption": "Standard UMG menu opening flow: create the widget with Owning Player, store it in ActiveMenu so GC keeps it alive, add it to the viewport, focus it with Set Input Mode Game And UI, and reveal the mouse cursor.",
  "nodes": [
    {
      "id": "ev",
      "type": "event",
      "title": "OpenPauseMenu",
      "col": 0,
      "row": 0,
      "outputs": [
        "exec"
      ]
    },
    {
      "id": "pc1",
      "type": "pure",
      "title": "Get Player Controller",
      "col": 0,
      "row": 1,
      "outputs": [
        "object:PC"
      ]
    },
    {
      "id": "create",
      "type": "function",
      "title": "Create Widget",
      "col": 1,
      "row": 0,
      "inputs": [
        "exec",
        "class:Class=WBP_PauseMenu",
        "object:Owning Player"
      ],
      "outputs": [
        "exec",
        "object:Widget"
      ]
    },
    {
      "id": "setref",
      "type": "set",
      "col": 2,
      "row": 0,
      "inputs": [
        "exec",
        "object:ActiveMenu"
      ],
      "outputs": [
        "exec",
        "object"
      ]
    },
    {
      "id": "add",
      "type": "function",
      "title": "Add to Viewport",
      "col": 3,
      "row": 0,
      "inputs": [
        "exec",
        "object:Target",
        "int:ZOrder=10"
      ],
      "outputs": [
        "exec"
      ]
    },
    {
      "id": "getref",
      "type": "variable",
      "title": "ActiveMenu",
      "col": 3,
      "row": 1,
      "outputs": [
        "object"
      ]
    },
    {
      "id": "pc2",
      "type": "pure",
      "title": "Get Player Controller",
      "col": 3,
      "row": 1,
      "outputs": [
        "object:PC"
      ]
    },
    {
      "id": "mode",
      "type": "function",
      "title": "Set Input Mode Game And UI",
      "col": 4,
      "row": 0,
      "inputs": [
        "exec",
        "object:Player Controller",
        "object:In Widget to Focus"
      ],
      "outputs": [
        "exec"
      ]
    },
    {
      "id": "pc3",
      "type": "pure",
      "title": "Get Player Controller",
      "col": 4,
      "row": 1,
      "outputs": [
        "object:PC"
      ]
    },
    {
      "id": "cursor",
      "type": "set",
      "col": 5,
      "row": 0,
      "inputs": [
        "exec",
        "object:Target",
        "bool:Show Mouse Cursor=true"
      ],
      "outputs": [
        "exec",
        "bool"
      ]
    }
  ],
  "links": [
    "ev -> create",
    "pc1.pc -> create.owningplayer",
    "create -> setref",
    "create.widget -> setref.activemenu",
    "setref -> add",
    "setref.out -> add.target",
    "add -> mode",
    "pc2.pc -> mode.playercontroller",
    "getref.out -> mode.inwidgettofocus",
    "mode -> cursor",
    "pc3.pc -> cursor.target"
  ]
}
```

### Focus & Gamepad Navigation Checklist
- Set **`SetIsFocusable(true)`** on your root menu [UUserWidget](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UUserWidget/) if you override `NativeOnKeyDown` (returning [FReply](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FReply/)`::Handled()` to consume the key).
- Call `SetKeyboardFocus()` on the first [UButton](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UButton/) inside `NativeConstruct` so gamepad D-pad/stick navigation works immediately without clicking first.
- For multi-screen console/PC menus with a back-button stack, adopt CommonUI's [UCommonActivatableWidget](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UCommonActivatableWidget/) (covered in [UMG ViewModel & CommonUI](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/audio-ui/viewmodel-commonui/)).

---

## 5. Polish & Performance Widgets

- **Push data instead of Blueprint Property Bindings:** Blueprint `GetText` / `GetPercent` bindings run **every single frame**. Update [UTextBlock](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UTextBlock/), [UProgressBar](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UProgressBar/), and [UImage](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UImage/) only when values change via C++ delegates or UMG ViewModel.
- **[URichTextBlock](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/URichTextBlock/):** Inline colored text, bold spans, and inline icons using a DataTable style set (`<Bold>Press</> <Icon id="KeyE"/>`).
- **[UInvalidationBox](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UInvalidationBox/):** Caches Slate vertex geometry for mostly-static HUD panels so they don't re-layout every frame.
- **[URetainerBox](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/URetainerBox/):** Renders a subtree to a texture for curved HUD shaders or throttled update rates (e.g., 15 Hz minimap), trading VRAM for lower per-frame cost.
- **[UBackgroundBlur](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UBackgroundBlur/)**, **[UMenuAnchor](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMenuAnchor/)** (tooltips/context menus), and **[UExpandableArea](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UExpandableArea/)** (collapsible settings sections) cover common desktop/game UI patterns without custom [SCompoundWidget](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/SCompoundWidget/) Slate code.

---

## 6. Diagnostic Checklist: "Why Isn't My Widget Showing or Clickable?"

1. **Not on screen at all:**
   - Did you call `AddToViewport()` (or `AddToPlayerScreen()` for split-screen)?
   - Is your widget's root visibility `Collapsed` or `Hidden`, or `RenderOpacity == 0`?
   - Is the widget anchored off-screen (e.g., `Anchor (1, 0)` with `Alignment (0, 0)` pushes it right past the viewport edge)?
   - Did `CreateWidget` return `nullptr` because the `TSubclassOf<UUserWidget>` property wasn't assigned in the Blueprint Details panel?
2. **Visible, but buttons ignore mouse clicks:**
   - **Invisible blocker above it:** Another fullscreen [UCanvasPanel](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UCanvasPanel/) or [UImage](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UImage/) at a higher `ZOrder` has Visibility set to `Visible` instead of **`Not Hit-Testable (Self Only)`** (`ESlateVisibility::SelfHitTestInvisible`).
   - **Wrong Input Mode:** Still in `FInputModeGameOnly`, or `bShowMouseCursor` is `false`.
   - **Child widget is `HitTestInvisible`:** Check the [UButton](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UButton/) and its parent containers—if a parent is `HitTestInvisible` (Self & All Children), no child can receive clicks.
3. **`BindWidget` compile error:**
   - The widget name in the Designer Hierarchy must match the C++ variable name **character-for-character**, and its class must match (or inherit from) the C++ pointer type.

## Where to go next

- [UI with UMG & Slate](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/audio-ui/umg-slate/) — Slate architecture, accessibility, and Widget Reflector debugging.
- [UMG ViewModel & CommonUI in 5.9](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/audio-ui/viewmodel-commonui/) — MVVM data bindings and CommonUI input routing.
- [Using C++ and Blueprints Together](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/cpp-and-blueprints-together/) — hybrid C++ base + Blueprint child patterns.
