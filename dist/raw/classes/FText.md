# FText — Unreal Engine 5.9 Class Reference

> Localization-ready player-facing text type supporting translation tables, pluralization, gender rules, and culture-aware number/date formatting.

- **Module:** `Core` (`PublicDependencyModuleNames.Add("Core");`)
- **Include:** `#include "Internationalization/Text.h"`
- **Category:** Core C++ Types & Smart Pointers
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FText/

## Overview

FText is the standard type for every string shown to players in UMG widgets, HUDs, item tooltips, subtitles, and error messages. Unlike FString, FText tracks localization namespaces/keys (via LOCTEXT / NSLOCTEXT or String Tables) and supports rich named-argument formatting (FText::Format) so translators can reorder words naturally in any language.

**When to use:** Use FText for ALL player-visible UI copy, tooltips, item names, quest descriptions, and localized notifications.

## Core Functions

### Format

```cpp
static FText Format(FTextFormat Fmt, const FFormatNamedArguments& InArguments)
```

Formats a localized text pattern using named placeholders like {PlayerName} or {Damage} so translators can reorder clauses safely.

- `Fmt`: Localized FText pattern containing {ArgName} placeholders.
- `InArguments`: Map of named FFormatArgumentValue entries.

**Blueprint node:** Format Text

**Gotcha:** Prefer named placeholders ({Count} {Item}) over positional ({0} {1}) so localization teams understand each token's meaning.

```cpp
FFormatNamedArguments Args;
Args.Add(TEXT("Target"), EnemyDisplayName);
Args.Add(TEXT("Damage"), FText::AsNumber(FMath::RoundToInt(DamageDealt)));

const FText Msg = FText::Format(
    NSLOCTEXT("Combat", "HitLog", "Hit {Target} for {Damage} damage!"), Args);
CombatLogTextBlock->SetText(Msg);
```

### AsNumber

```cpp
static FText AsNumber(int32 Val, const FNumberFormattingOptions* const Options = nullptr, const FInternationalization::FCulturePtr& TargetCulture = nullptr)
```

Formats an integer or float with culture-appropriate thousand separators and decimal precision.

- `Val`: Numeric value to format.
- `Options`: Optional FNumberFormattingOptions controlling min/max fractional digits.
- `TargetCulture`: Optional culture override (defaults to active user culture).

**Blueprint node:** To Text (Integer / Float)

**Gotcha:** Set MaximumFractionalDigits = 1 on FNumberFormattingOptions for clean cooldown timers like "2.4s" without trailing zeros.

```cpp
GoldText->SetText(FText::AsNumber(PlayerGold));
```

### FromString

```cpp
static FText FromString(FString&& String)
```

Wraps a dynamic non-localized FString (such as a player's gamer tag or server IP) into an FText for UI display.

- `String`: Runtime FString value.

**Blueprint node:** To Text (String)

**Gotcha:** FText::FromString() creates culture-invariant text that will NEVER be gathered for translation — only use it for dynamic user/runtime strings, never hardcoded UI labels.

```cpp
PlayerNameLabel->SetText(FText::FromString(PlayerState->GetPlayerName()));
```

### IsEmpty

```cpp
bool IsEmpty() const
```

Returns true if the text contains zero characters.

**Blueprint node:** Text Is Empty

**Gotcha:** Use IsEmptyOrWhitespace() when validating user chat or character-name input fields.

```cpp
SubtitleBlock->SetVisibility(FlavorText.IsEmpty() ? ESlateVisibility::Collapsed : ESlateVisibility::Visible);
```
