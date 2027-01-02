# UDeveloperSettings — Unreal Engine 5.9 Class Reference

> Abstract base class for custom settings that automatically appear in Project Settings or Editor Preferences.

- **Module:** `DeveloperSettings` (`PublicDependencyModuleNames.Add("DeveloperSettings");`)
- **Include:** `#include "Engine/DeveloperSettings.h"`
- **Category:** Data Tables, Project Settings & Asset Loading
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UDeveloperSettings/

## Overview

Subclass UDeveloperSettings to give designers and programmers a single place for project-wide options, such as the default number of lives or the starting currency. The editor discovers settings classes automatically. The class Config specifier determines where the settings are saved and, by default, which category contains them: Config=Game places them under Game in Project Settings, while EditorSettings and EditorPerProjectUserSettings place them in the editor container. Read the class default object with GetDefault<T>().

**When to use:** Use developer settings for configuration shared by the whole project or for editor preferences. Use UGameUserSettings or a save game for choices an individual player makes while playing.

## Key Properties

- `CategoryName` (`FName`): Protected override for the settings category. It must name an existing category supported by the settings viewer; NAME_None selects the category from the config name.
- `SectionName` (`FName`): Protected short name of the settings section. If empty, the class FName is used.

## Core Functions

### GetContainerName

```cpp
virtual FName GetContainerName() const
```

Returns Project or Editor, depending on the class config. The example defines a complete project settings class in a header.

**Blueprint node:** C++ only

**Gotcha:** Mark both the class with Config and each saved property with UPROPERTY(Config). Replace MYGAME_API with your module export macro.

```cpp
// ArenaSettings.h
#pragma once
#include "CoreMinimal.h"
#include "Engine/DeveloperSettings.h"
#include "ArenaSettings.generated.h"

UCLASS(Config=Game, DefaultConfig, meta=(DisplayName="Arena Game"))
class MYGAME_API UArenaSettings : public UDeveloperSettings
{
    GENERATED_BODY()
public:
    UPROPERTY(Config, EditAnywhere, Category="Match", meta=(ClampMin="1"))
    int32 StartingLives = 3;
};
```

### GetCategoryName

```cpp
virtual FName GetCategoryName() const
```

Returns CategoryName if it is set; otherwise derives the category from the configuration file used by the class.

**Blueprint node:** C++ only

```cpp
#include "ArenaSettings.h"
#include "UObject/UObjectGlobals.h"

int32 GetStartingLives()
{
    const UArenaSettings* Settings = GetDefault<UArenaSettings>();
    return Settings->StartingLives;
}
```

### GetSectionName

```cpp
virtual FName GetSectionName() const
```

Returns the unique section name. It falls back to the class FName when SectionName is empty. In the editor, GetSectionText and GetSectionDescription provide the displayed title and tooltip.

**Blueprint node:** C++ only

```cpp
#include "ArenaSettings.h"

void LogArenaSettingsLocation()
{
    const UArenaSettings* Settings = UArenaSettings::StaticClass()->GetDefaultObject<UArenaSettings>();
    UE_LOG(LogTemp, Log, TEXT("%s / %s / %s"),
        *Settings->GetContainerName().ToString(),
        *Settings->GetCategoryName().ToString(),
        *Settings->GetSectionName().ToString());
}
```

### OnSettingChanged

```cpp
FOnSettingsChanged& OnSettingChanged()
```

Editor-only. Returns a multicast delegate broadcast after an editor property change on this settings object.

**Blueprint node:** N/A (editor only)

**Gotcha:** Remove the delegate binding before the object that receives the notification is destroyed.

```cpp
#if WITH_EDITOR
#include "ArenaSettings.h"
#include "UObject/UObjectGlobals.h"

FDelegateHandle WatchArenaSettings()
{
    UArenaSettings* Settings = GetMutableDefault<UArenaSettings>();
    return Settings->OnSettingChanged().AddLambda([](UObject* Object, FPropertyChangedEvent& Event)
    {
        UE_LOG(LogTemp, Log, TEXT("Arena settings changed"));
    });
}
#endif
```
