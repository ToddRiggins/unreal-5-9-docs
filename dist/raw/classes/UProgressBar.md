# UProgressBar — Unreal Engine 5.9 Class Reference

> Fillable bar widget (0.0 to 1.0) for health, stamina, XP, cooldowns, and loading screens.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Components/ProgressBar.h"`
- **Category:** UI & HUD
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UProgressBar/

## Overview

UProgressBar renders a background brush and a fill brush clipped to a normalized percentage between 0.0 and 1.0. It supports horizontal, vertical, and center-out fill directions plus an indeterminate marquee mode for loading screens.

**When to use:** Use UProgressBar for linear bars (health, shields, casting bars, loading progress). For radial/circular cooldowns or custom shader effects, use a UImage driven by a UMaterialInstanceDynamic.

## Key Properties

- `Percent` (`float`): Normalized fill ratio in the range [0.0, 1.0].
- `FillColorAndOpacity` (`FLinearColor`): Tint color applied to the filled portion of the bar.
- `BarFillType` (`TEnumAsByte<EProgressBarFillType::Type>`): Fill direction (LeftToRight, RightToLeft, FillFromCenter, TopToBottom, BottomToTop).

## Core Functions

### SetPercent

```cpp
void SetPercent(float InPercent)
```

Sets the bar's fill ratio between 0.0 (empty) and 1.0 (full).

- `InPercent`: Normalized progress value (0.0f to 1.0f).

**Blueprint node:** Set Percent

**Gotcha:** Always divide by MaxHealth with a zero-guard (MaxHealth > 0.f) and clamp with FMath::Clamp so NaN never breaks the fill.

```cpp
void UMyHudWidget::SetHealth(float Current, float Max)
{
    const float Ratio = (Max > 0.f) ? FMath::Clamp(Current / Max, 0.f, 1.f) : 0.f;
    if (HealthBar)
    {
        HealthBar->SetPercent(Ratio);
        HealthBar->SetFillColorAndOpacity(Ratio < 0.25f
            ? FLinearColor(0.95f, 0.18f, 0.20f, 1.f)
            : FLinearColor(0.16f, 0.82f, 0.45f, 1.f));
    }
}
```

### GetPercent

```cpp
float GetPercent() const
```

Returns the bar's current normalized fill value.

**Blueprint node:** Get Percent

**Gotcha:** Useful for smoothly interpolating a delayed "damage trail" ghost bar toward the current HealthBar->GetPercent().

```cpp
const float Target = HealthBar->GetPercent();
const float Trail = FMath::FInterpTo(DamageTrailBar->GetPercent(), Target, DeltaTime, 4.f);
DamageTrailBar->SetPercent(Trail);
```

### SetFillColorAndOpacity

```cpp
void SetFillColorAndOpacity(FLinearColor InColor)
```

Tints the bar's fill image dynamically at runtime.

- `InColor`: Linear RGBA tint color for the fill brush.

**Blueprint node:** Set Fill Color and Opacity

**Gotcha:** Use a white or light-grey Fill Image texture in WidgetStyle so SetFillColorAndOpacity tints accurately.

```cpp
StaminaBar->SetFillColorAndOpacity(bExhausted
    ? FLinearColor(0.95f, 0.55f, 0.10f, 1.f)
    : FLinearColor(0.20f, 0.78f, 0.96f, 1.f));
```

### SetIsMarquee

```cpp
void SetIsMarquee(bool InbIsMarquee)
```

Toggles indeterminate sliding-bar animation when total progress is unknown (e.g., matchmaking or shader compilation).

- `InbIsMarquee`: True for indeterminate marquee mode; false for normal percentage mode.

**Blueprint node:** Set Is Marquee

**Gotcha:** Remember to turn marquee off once real percentage progress arrives.

```cpp
MatchmakingBar->SetIsMarquee(true);
```
