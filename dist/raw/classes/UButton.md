# UButton — Unreal Engine 5.9 Class Reference

> Clickable single-slot UMG button with Normal, Hovered, Pressed, and Disabled states and dynamic click/hover events.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Components/Button.h"`
- **Category:** UI & HUD
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UButton/

## Overview

UButton is the standard interactive button in UMG. It holds a single child widget (usually a UTextBlock, UImage, or UHorizontalBox) and fires Blueprint-assignable delegates when clicked, pressed, released, hovered, or unhovered.

**When to use:** Use UButton for standard menus, inventory slots, and dialog actions. If you are shipping a cross-platform game with heavy gamepad navigation and reusable style presets, consider Epic's CommonUI plugin (UCommonButtonBase) on top of UMG.

## Key Properties

- `OnClicked` (`FOnButtonClickedEvent`): Dynamic multicast delegate fired when the button is clicked (press + release).
- `OnHovered / OnUnhovered` (`FOnButtonHoverEvent`): Delegates fired when the mouse cursor enters or leaves the button bounds.
- `WidgetStyle` (`FButtonStyle`): Brushes, padding, and sound effects for Normal, Hovered, Pressed, and Disabled states.

## Key Lifecycle Events

- `OnClicked`: Bind with AddDynamic(this, &UMyWidget::HandleClick) inside NativeOnInitialized().

## Core Functions

### OnClicked.AddDynamic

```cpp
OnClicked.AddDynamic(UserObject, FuncName)
```

Subscribes a UFUNCTION() callback on your UUserWidget to run whenever the player clicks or activates the button.

- `UserObject`: Pointer to the UObject receiving the callback (typically this).
- `FuncName`: Pointer to a parameterless UFUNCTION() method.

**Blueprint node:** On Clicked (Event)

**Gotcha:** The callback MUST be marked with UFUNCTION() — otherwise AddDynamic silently fails to invoke it at runtime.

```cpp
void UMainMenuWidget::NativeOnInitialized()
{
    Super::NativeOnInitialized();
    if (StartButton)
    {
        StartButton->OnClicked.AddDynamic(this, &UMainMenuWidget::HandleStartClicked);
    }
}

void UMainMenuWidget::HandleStartClicked()
{
    UGameplayStatics::OpenLevel(this, FName("L_FirstLevel"));
}
```

### SetBackgroundColor

```cpp
void SetBackgroundColor(FLinearColor InBackgroundColor)
```

Tints the button's background brush color at runtime without replacing the whole FButtonStyle.

- `InBackgroundColor`: Linear RGBA tint color.

**Blueprint node:** Set Background Color

**Gotcha:** FLinearColor uses 0.0–1.0 floats (not 0–255 bytes). Use FLinearColor::FromSRGBColor(FColor(...)) when converting hex/sRGB colors.

```cpp
SlotButton->SetBackgroundColor(bIsEquipped
    ? FLinearColor(0.12f, 0.75f, 0.45f, 1.f)
    : FLinearColor(0.15f, 0.17f, 0.22f, 1.f));
```

### SetClickMethod

```cpp
void SetClickMethod(EButtonClickMethod::Type InClickMethod)
```

Chooses whether OnClicked fires on DownAndUp, MouseDown, or PreciseClick (useful for buttons inside scroll boxes).

- `InClickMethod`: DownAndUp (default), MouseDown (snappier action buttons), MouseUp, or PreciseClick (best inside UScrollBox).

**Blueprint node:** Set Click Method

**Gotcha:** Buttons inside a UScrollBox should use PreciseClick so dragging to scroll does not accidentally trigger a click.

```cpp
ItemButton->SetClickMethod(EButtonClickMethod::PreciseClick);
ItemButton->SetTouchMethod(EButtonTouchMethod::PreciseTap);
```

### IsPressed

```cpp
bool IsPressed() const
```

Returns true while the player is actively holding down the button.

**Blueprint node:** Is Pressed

**Gotcha:** For hold-to-confirm mechanics, combine OnPressed / OnReleased with a timer instead of polling IsPressed() in Tick.

```cpp
if (HoldToSalvageButton && HoldToSalvageButton->IsPressed())
{
    AdvanceSalvageProgress(DeltaTime);
}
```
