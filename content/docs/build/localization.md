---
title: "Localization & Internationalization"
description: "Localize Unreal Engine 5.9 games cleanly with FText, String Tables, the Localization Dashboard, .po export/import, runtime culture switching, and pseudolocalization."
section: build
order: 7
level: Intermediate
tags: [localization, internationalization, ftext, string-table, culture, po, locres, ui]
updated: "2026-12-28"
official:
  - title: "Localization Overview for Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/localization-overview-for-unreal-engine?application_version=5.9"
  - title: "Text Localization in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/text-localization-in-unreal-engine?application_version=5.9"
---

Retrofitting localization onto a finished game is miserable. Building with Unreal Engine 5.9's localization rules from day one—using **`FText`** for every player-facing string and centralizing shared UI copy in **String Tables**—makes shipping in 10+ languages a smooth pipeline instead of a rewrite.

## `FText` vs. `FString` vs. `FName`

Unreal has three string types, and only **one** of them is localizable:

| Type | Blueprint Pin | Localizable? | Use it for |
| --- | --- | --- | --- |
| **`FText`** | Pink **Text** | **Yes** (gathered by Localization Dashboard, culture-aware numbers/dates/plurals) | **Every single string the player can read:** UI labels, subtitles, item names, HUD counters, error dialogs |
| **`FString`** | Magenta **String** | No | Debug logs, file paths, JSON/HTTP payloads, internal string manipulation |
| **`FName`** | Purple **Name** | No (case-insensitive hashed ID) | Bone/socket names, Data Table row keys, Gameplay Tags, input action identifiers |

:::warning Never concatenate localized `FText` pieces with `Append`
Word order changes between languages ("Found 3 Gold Coins" in English vs. Japanese or German). Always use **`FText::Format`** (or Blueprint **Format Text**) with named placeholders like `{Count}` and `{ItemName}` so translators can reorder tokens naturally.
:::

### Authoring Localizable `FText` in C++ & Blueprint

#### Authoring localizable text in C++

```cpp
// Define a namespace at the top of your .cpp file
#define LOCTEXT_NAMESPACE "InventoryUI"

FText Title = LOCTEXT("InventoryTitle", "Backpack");

// Formatted text with named arguments + pluralization
FFormatNamedArguments Args;
Args.Add(TEXT("Count"), ItemCount);
Args.Add(TEXT("Item"), ItemName);
FText PickupMsg = FText::Format(
    LOCTEXT("PickedUpItems", "Picked up {Count} {Count}|plural(one={Item},other={Item}s)"),
    Args
);

// Always undefine at the end of the .cpp file
#undef LOCTEXT_NAMESPACE

// Or specify namespace inline without a macro:
FText Explicit = NSLOCTEXT("MainMenu", "PlayButton", "Play Game");
```

#### Authoring localizable text in Blueprint

1. Make every player-facing variable or widget text binding type **Text** (pink), not **String**.
2. In the Details panel of any **Text** property, expand the dropdown next to the text box to inspect its **Namespace**, **Key**, and **Localize** checkbox (leave **Localize** checked; check **Culture Invariant** only for things that should never be translated, like brand acronyms or numeric version codes).
3. Use the **Format Text** node with curly-brace named arguments (e.g., `Score: {Points} / {Goal}`)—Unreal automatically creates typed input pins for each placeholder.

## String Tables

Instead of scattering identical labels ("Confirm", "Cancel", "Back", "Loading…") across dozens of UMG widgets and C++ files, put them in a **String Table** (`UStringTable`) so translators translate each phrase once and every reference stays in sync.

### Creating and Linking a String Table
1. **Asset-based (Blueprint & UMG friendly):** Right-click in the Content Browser → **Miscellaneous → String Table** (e.g., `ST_CommonUI`). Add **Key** / **Source String** pairs, or import/export directly from **CSV**.
2. **In UMG / Details panel:** Click the small **flag/table icon** beside any `FText` property and choose your String Table and Key.
3. **In C++:** Reference an existing table with `FText::FromStringTable(FName("/Game/Localization/ST_CommonUI.ST_CommonUI"), TEXT("Btn_Confirm"))` or load a CSV table at startup with `LOCTABLE_FROMFILE_GAME("CommonUI", "CommonUI", "Localization/CommonUI.csv")`.

## The Localization Dashboard Pipeline

Open **Tools → Localization Dashboard** to manage your game's **Game** target across all languages.

:::steps
1. **Configure Gather:** Under **Gather Text**, enable **Gather from Text Files** (point at `Source/` for C++ `LOCTEXT`/`NSLOCTEXT`) and **Gather from Packages** (point at `Content/` for Blueprints, UMG widgets, Data Assets, and String Tables).
2. **Add Cultures:** Set your **Native Culture** (e.g., `en`) and click **Add New Culture** for each target language (e.g., `es`, `fr`, `de`, `ja`, `ko`, `zh-Hans`).
3. **Gather Text:** Click **Gather Text** to scan your project and generate the manifest (`.manifest`) and per-culture archives (`.archive`).
4. **Export `.po`:** Click **Export Text** to produce standard Portable Object (`.po`) files under `Content/Localization/Game/<culture>/` that any translation vendor or CAT tool can edit.
5. **Import & Compile:** After translators return the `.po` files, click **Import Text** and then **Compile Text**. Compiling produces compact binary **`.locres`** files that Unreal loads at runtime.
6. **Check Word Count:** Click **Count Words** to verify translation coverage percentages per culture.
:::

## Runtime Culture Switching & Packaging

### Switching Languages at Runtime
You can switch the active language on the fly (for example, from an Options menu dropdown) without restarting the game:

#### Switching languages in C++

```cpp
#include "Internationalization/Internationalization.h"

void USettingsSubsystem::SetLanguage(const FString& CultureCode)
{
    // Examples: "en", "es", "fr", "ja", "de"
    FInternationalization::Get().SetCurrentCulture(CultureCode);
}
```

#### Switching languages in Blueprint

Call **Set Current Culture** (from **Utilities → Internationalization**) and pass the IETF culture code (such as `"es"`, `"ja"`, or `"fr"`), with **Save to Config** checked so Unreal remembers the player's choice on next launch.

### Packaging Settings (Critical!)
Compiled `.locres` files will **not** ship in your packaged build unless you include them:
1. Open **Project Settings → Project → Packaging → Localization**.
2. Check every culture you want bundled under **Localizations to Package**.
3. Set **Internationalization Support** to **EFIGS** (English, French, Italian, German, Spanish), **CJK** (East Asian), or **All** so ICU locale data (number formatting, sorting, calendar rules) is included in the build.

### Testing with Pseudolocalization & Layout Checks
Before paying translators, test that no strings were accidentally left as `FString` and that your UI survives 30–40% longer text (common in German and Russian):
- Launch your game (or PIE Standalone) with **`-culture=en-US-POSIX`** or enable **Enable Pseudolocalization** in your Localization Dashboard culture settings / command line (**`-EnablePseudolocalization`** in non-Shipping builds) to spot hard-coded English text and clipped UMG buttons immediately.
- Ensure your **Font Assets** include fallback typefaces covering CJK, Cyrillic, and accented Latin glyphs so translated text never renders as missing boxes (`□□□`).

## Related Guides

- [UMG & Slate UI](doc:audio-ui/umg-slate) — Building flexible auto-sizing widgets that handle long translated strings cleanly.
- [Packaging, Cooking & Shipping](doc:build/packaging) — Including localization data and font assets in packaged builds.
- [Strings, Containers & Memory](doc:cpp/strings-containers-memory) — Deep dive into `FName`, `FString`, and `FText` internals in C++.
