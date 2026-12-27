# UEditableTextBox — Unreal Engine 5.9 Class Reference

> Single-line text input box with background styling, placeholder hint text, password masking, and live change/commit delegates.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Components/EditableTextBox.h"`
- **Category:** Inventory, Drag-and-Drop & Interactive UI
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UEditableTextBox/

## Overview

UEditableTextBox is the standard UMG input field for character names, server IP addresses, lobby codes, inventory search bars, and chat input. It fires OnTextChanged on every keystroke and OnTextCommitted when the user presses Enter or clicks away.

**When to use:** Use UEditableTextBox for player naming screens, inventory search filters, chat boxes, lobby passwords, and save-slot naming.

## Key Properties

- `Text` (`FText`): Current text content inside the input box.
- `HintText` (`FText`): Muted placeholder text shown when the field is empty.
- `IsPassword` (`bool`): Masks typed characters with bullets for private lobby passwords.
- `OnTextCommitted` (`FOnEditableTextBoxCommittedEvent`): Fires with ETextCommit::Type (OnEnter, OnUserMovedFocus, OnCleared).

## Key Lifecycle Events

- `NativeConstruct()`: Bind OnTextChanged and OnTextCommitted delegates.

## Core Functions

### GetText

```cpp
FText GetText() const
```

Returns the current localized FText typed by the player.

**Blueprint node:** Get Text

**Gotcha:** Trim leading/trailing whitespace with GetText().ToString().TrimStartAndEnd() before validating character names or join codes.

```cpp
const FString CleanName = NameInputBox->GetText().ToString().TrimStartAndEnd();
if (!CleanName.IsEmpty())
{
    PlayerState->ServerSetPlayerName(CleanName);
}
```

### SetText

```cpp
void SetText(FText InText)
```

Replaces the box's text programmatically (for example clearing a chat input right after sending a message).

- `InText`: New FText to display (pass FText::GetEmpty() to clear).

**Blueprint node:** Set Text

**Gotcha:** Calling SetText() programmatically inside OnTextChanged (e.g. enforcing max character length) should guard against re-entrant loops.

```cpp
void UChatWidget::HandleChatCommitted(const FText& Text, ETextCommit::Type CommitMethod)
{
    if (CommitMethod == ETextCommit::OnEnter && !Text.IsEmpty())
    {
        SendChatMessage(Text.ToString());
        ChatInputBox->SetText(FText::GetEmpty());
    }
}
```

### SetHintText

```cpp
void SetHintText(FText InText)
```

Updates the placeholder prompt text shown when the field is empty.

- `InText`: Localized placeholder prompt.

**Blueprint node:** Set Hint Text

**Gotcha:** Keep HintText short so it never clips on smaller 1280x720 or Steam Deck viewports.

```cpp
SearchTextBox->SetHintText(NSLOCTEXT("Inventory", "SearchHint", "Search items..."));
```

### SetError

```cpp
void SetError(FText InError)
```

Displays an inline validation error tooltip/highlight on the text box (pass FText::GetEmpty() to clear the error).

- `InError`: Validation error message, or empty text to clear.

**Blueprint node:** Set Error

**Gotcha:** Clear the error inside OnTextChanged as soon as the player starts fixing their input.

```cpp
if (Code.Len() < 6)
{
    LobbyCodeBox->SetError(NSLOCTEXT("Lobby", "ShortCode", "Enter a 6-character lobby code"));
}
else
{
    LobbyCodeBox->SetError(FText::GetEmpty());
}
```
