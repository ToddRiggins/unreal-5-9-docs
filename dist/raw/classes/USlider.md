# USlider — Unreal Engine 5.9 Class Reference

> Draggable range slider widget for audio volume, mouse sensitivity, FOV, brightness, and character-creator morph sliders.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Components/Slider.h"`
- **Category:** UMG Layout, Lists & Input Widgets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USlider/

## Overview

USlider lets players drag a thumb handle (or step with a gamepad/keyboard via StepSize) between MinValue and MaxValue, broadcasting OnValueChanged continuously and OnMouseCaptureEnd / OnControllerCaptureEnd when the user releases the handle.

**When to use:** Use USlider for any continuous numeric setting in options menus, photo mode, or character customization screens.

## Key Properties

- `Value` (`float`): Current slider value clamped between MinValue and MaxValue.
- `MinValue` (`float`): Minimum numeric value (default 0.0).
- `MaxValue` (`float`): Maximum numeric value (default 1.0).
- `StepSize` (`float`): Increment applied when nudging the slider with a gamepad or arrow keys.

## Core Functions

### SetValue

```cpp
void SetValue(float InValue)
```

Sets the slider's current value programmatically (e.g., when loading saved GameUserSettings).

- `InValue`: Value clamped between MinValue and MaxValue.

**Blueprint node:** Set Value

**Gotcha:** SetValue() does NOT fire OnValueChanged—update any paired numeric text label manually after calling SetValue().

```cpp
MasterVolumeSlider->SetMinValue(0.f);
MasterVolumeSlider->SetMaxValue(1.f);
MasterVolumeSlider->SetValue(SavedMasterVolume);
MasterVolumeSlider->OnValueChanged.AddDynamic(this, &UAudioSettingsWidget::HandleMasterVolumeChanged);
```

### GetValue

```cpp
float GetValue() const
```

Returns the slider's current float value.

**Blueprint node:** Get Value

**Gotcha:** Persist heavy disk saves (like writing GameUserSettings.ini) in OnMouseCaptureEnd / OnControllerCaptureEnd rather than inside OnValueChanged which fires every frame while dragging!

```cpp
void UVideoSettingsWidget::HandleFovCaptureEnd()
{
    UserSettings->SetFieldOfView(FovSlider->GetValue());
    UserSettings->SaveSettings();
}
```

### SetMinValue

```cpp
void SetMinValue(float InValue)
```

Sets the lower bound of the slider range at runtime.

- `InValue`: Minimum allowed float value.

**Blueprint node:** Set Min Value

**Gotcha:** Set both MinValue and MaxValue before calling SetValue() so your initial value isn't prematurely clamped to [0, 1].

```cpp
FovSlider->SetMinValue(70.f);
FovSlider->SetMaxValue(110.f);
FovSlider->SetStepSize(1.f);
FovSlider->SetValue(90.f);
```

### SetLocked

```cpp
void SetLocked(bool InValue)
```

Locks or unlocks user interaction on the slider thumb without collapsing the widget.

- `InValue`: True to prevent dragging.

**Blueprint node:** Set Locked

**Gotcha:** Useful when a parent toggle (like 'Auto Exposure') disables manual brightness/gamma sliders.

```cpp
GammaSlider->SetLocked(bUseAutoHDR);
```
