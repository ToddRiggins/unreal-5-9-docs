---
title: "Saving & Loading"
description: "Implement save and load systems in Unreal Engine 5.9: USaveGame classes, sync and async slot APIs, JSON saves, versioning, save locations, and multiplayer security."
section: gameplay
order: 4
level: Intermediate
tags: [save-game, usavegame, persistence, json, cpp, blueprint]
updated: "2026-12-28"
official:
  - title: "Saving and Loading Your Game in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/saving-and-loading-your-game-in-unreal-engine?application_version=5.9"
---

Unreal Engine's built-in save system is deliberately small: you define a subclass of **`USaveGame`** that holds the data you want to keep, fill it from the current world, and hand it to `UGameplayStatics` to write to a named **slot**. Loading reverses the process and returns a populated `USaveGame` object you cast back to your class.

Because a save is just a serialized UObject, the hard part is deciding *what* to save (state, not actors), keeping old saves working after your game changes, and not trusting files that live on a player's machine.

## Creating a `USaveGame` class

### SaveGame class in C++

```cpp
// MySaveGame.h
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/SaveGame.h"
#include "MySaveGame.generated.h"

UCLASS()
class MYGAME_API UMySaveGame : public USaveGame
{
    GENERATED_BODY()

public:
    // Bump when the layout changes; used by the migration logic below.
    UPROPERTY()
    int32 SaveVersion = 2;

    UPROPERTY()
    FString PlayerName = TEXT("PlayerOne");

    UPROPERTY()
    FVector PlayerLocation = FVector::ZeroVector;

    UPROPERTY()
    float PlayTimeSeconds = 0.f;

    UPROPERTY()
    int32 Gold = 0;

    // TArray / TMap of reflected types serialize automatically.
    UPROPERTY()
    TArray<FName> UnlockedAbilities;

    UPROPERTY()
    TMap<FName, int32> InventoryCounts;
};
```

### SaveGame class in Blueprint

1. In the Content Browser, right-click and choose **Blueprint Class**.
2. Expand **All Classes**, search for **SaveGame**, and create `BP_MySaveGame`.
3. Open it: any variable you add in **My Blueprint** (with a type Blueprint can serialize — bool, int, float, string, name, text, vector/rotator/transform, structs, arrays, maps, sets, object/class references) is saved when the SaveGame object is serialized. Mark transient runtime-only variables with **Transient**.
4. Save and compile.

Keep slot names at the call site rather than inside the class so one save class can serve autosaves, manual slots, and profile data.

## Serialization rules

`SaveGameToSlot` serializes the object's **reflected properties** through the engine's archive:

- Only `UPROPERTY` members are written; plain C++ fields are silently skipped.
- Supported values include `bool`, integers, floats, `FString`, `FName`, `FText`, enums, `FVector`, `FRotator`, `FTransform`, `FGuid`, `FDateTime`, reflected `USTRUCT`s, `TArray`, `TSet`, and `TMap`.
- `UPROPERTY(Transient)` data is skipped.
- Object references serialize as asset/object paths; they are safe for stable assets, not for level actors that will be respawned. Save an identifier or soft object path and resolve it on load.
- Save is a snapshot: store primitive values and plain structs, then apply them to actors, the PlayerController, or the GameMode on load.

## The save/load API

`UGameplayStatics` (header `Kismet/GameplayStatics.h`) provides the whole slot API. These signatures are verified against 5.9 headers:

| Function | Purpose |
| --- | --- |
| `CreateSaveGameObject(TSubclassOf<USaveGame>)` | Creates a fresh, empty save object of your class |
| `SaveGameToSlot(USaveGame*, SlotName, UserIndex)` | Synchronous save; returns `bool` success |
| `LoadGameFromSlot(SlotName, UserIndex)` | Synchronous load; returns `USaveGame*` or `nullptr` |
| `AsyncSaveGameToSlot(SaveGameObject, SlotName, UserIndex, Delegate)` | Asynchronous save; recommended for large data and autosaves |
| `AsyncLoadGameFromSlot(SlotName, UserIndex, Delegate)` | Asynchronous load; result delivered through `FAsyncLoadGameFromSlotDelegate` |
| `DoesSaveGameExist(SlotName, UserIndex)` | Cheap check before showing "Continue" |
| `DeleteGameInSlot(SlotName, UserIndex)` | Removes the slot |
| `SaveGameToMemory(USaveGame*, TArray<uint8>&)` | Serialize to a memory buffer |
| `LoadGameFromMemory(const TArray<uint8>&)` | Deserialize from a memory buffer |
| `SaveDataToSlot(const TArray<uint8>&, SlotName, UserIndex)` | Write a raw buffer to a slot |
| `LoadDataFromSlot(TArray<uint8>&, SlotName, UserIndex)` | Read a raw buffer from a slot |

`UserIndex` identifies the local user profile (0 for the first local player; relevant on consoles and multi-user devices). The async delegate signatures are:

- Save: `void(const FString& SlotName, const int32 UserIndex, bool bSuccess)`
- Load: `void(const FString& SlotName, const int32 UserIndex, USaveGame* LoadedGameData)`

## Saving and loading a slot

### Saving and loading in C++

```cpp
#include "Kismet/GameplayStatics.h"
#include "MySaveGame.h"

void UMySaveService::SaveGame(int32 UserIndex)
{
    if (UMySaveGame* Save = Cast<UMySaveGame>(UGameplayStatics::CreateSaveGameObject(UMySaveGame::StaticClass())))
    {
        Save->PlayerName = CurrentPlayerName;
        Save->PlayerLocation = PlayerCharacter->GetActorLocation();
        Save->PlayTimeSeconds = TotalPlayTime;
        Save->Gold = Gold;
        Save->SaveVersion = 2;

        // Bind a completion delegate (optional) and save asynchronously.
        FAsyncSaveGameToSlotDelegate SavedDelegate;
        SavedDelegate.BindUObject(this, &UMySaveService::OnSaveCompleted);
        UGameplayStatics::AsyncSaveGameToSlot(Save, SlotName, UserIndex, SavedDelegate);
    }
}

void UMySaveService::OnSaveCompleted(const FString& InSlotName, const int32 InUserIndex, bool bSuccess)
{
    UE_LOG(LogTemp, Log, TEXT("Save %s (user %d): %s"),
        *InSlotName, InUserIndex, bSuccess ? TEXT("OK") : TEXT("FAILED"));
}

void UMySaveService::LoadGame(int32 UserIndex)
{
    if (!UGameplayStatics::DoesSaveGameExist(SlotName, UserIndex))
    {
        return;
    }

    if (UMySaveGame* Save = Cast<UMySaveGame>(UGameplayStatics::LoadGameFromSlot(SlotName, UserIndex)))
    {
        MigrateIfNeeded(Save);
        CurrentPlayerName = Save->PlayerName;
        Gold = Save->Gold;
        // Apply to the world after the level is ready, not before.
    }
}
```

For large worlds or autosaves, prefer `AsyncSaveGameToSlot` (write the data on a background thread to avoid a frame hitch); use `SaveGameToSlot` for small saves while paused or in a menu. Epic's docs recommend async for anything large or for autosaves during gameplay.

### Saving and loading in Blueprint

1. **Save:** construct the save object with **Create Save Game Object** (Class = `BP_MySaveGame`), set its variables, then call **Save Game to Slot** (Save Game Object, Slot Name, User Index). For non-blocking writes, use **Async Save Game to Slot** and bind its completed event.
2. **Check:** call **Does Save Game Exist** before showing a Continue button.
3. **Load:** call **Load Game from Slot** (Slot Name, User Index), cast the returned SaveGame object to `BP_MySaveGame`, and copy its variables into your GameInstance, PlayerController, or character.
4. **Delete:** call **Delete Game in Slot** to wipe a slot.
5. The async load node is **Async Load Game from Slot**; its completed pin delivers the loaded SaveGame object, which you cast exactly as in the synchronous path.

```blueprint
{
  "id": "save",
  "graph": "Event Graph",
  "gapX": 46,
  "rowGap": 50,
  "title": "Save Progress: Create Save Game Object of class BP_MySaveGame, set its Player Health from Health, then Save Game to Slot Slot1, user index 0",
  "caption": "Saving: Create Save Game Object returns a typed BP_MySaveGame (no cast needed). Copy live state into its variables with SET nodes that use the save object as Target (Player Health here; add one SET per field), then Save Game to Slot writes it synchronously and returns success. Use Async Save Game to Slot for large saves and autosaves.",
  "nodes": [
    {"id":"ev","type":"event","title":"Save Progress","subtitle":"Custom Event","col":0,"row":0,"outputs":["exec"]},
    {"id":"cso","type":"function","title":"Create Save Game Object","subtitle":"Target is Gameplay Statics","col":1,"row":0,"inputs":["exec","class:Save Game Class=BP_MySaveGame"],"outputs":["exec","object:Return Value"]},
    {"id":"h","type":"variable","title":"Health","col":1,"row":0,"dy":30,"outputs":["float"]},
    {"id":"s1","type":"set","col":2,"row":0,"inputs":["exec","object:Target","float:Player Health"],"outputs":["exec","float"],"dy":120},
    {"id":"sgs","type":"function","title":"Save Game to Slot","subtitle":"Target is Gameplay Statics","col":3,"row":0,"inputs":["exec","object:Save Game Object","string:Slot Name=Slot1","int:User Index=0"],"outputs":["exec","bool:Return Value"]}
  ],
  "links": ["ev -> cso","cso -> s1","cso.returnvalue -> s1.target","h.out -> s1.playerhealth","s1 -> sgs","cso.returnvalue -> sgs.savegameobject"]
}
```

```blueprint
{
  "id": "load",
  "graph": "Event Graph",
  "gapX": 50,
  "rowGap": 80,
  "title": "Top: a main-menu widget's Event Construct calls Does Save Game Exist for Slot1 and enables the Continue button from the result. Bottom: Load Progress calls Load Game from Slot, casts to BP_MySaveGame, and copies Player Health back into Health",
  "caption": "Top (main menu widget): Does Save Game Exist is the cheap check that decides whether Continue is clickable. Bottom: Load Game from Slot returns a plain SaveGame reference (None if the slot is missing), so cast it to BP_MySaveGame, then read its variables — Player Health here — back into the game.",
  "nodes": [
    {"id":"ec","type":"event","title":"Event Construct","col":0,"row":0,"outputs":["exec"]},
    {"id":"dse","type":"function","title":"Does Save Game Exist","subtitle":"Target is Gameplay Statics","col":1,"row":0,"inputs":["exec","string:Slot Name=Slot1","int:User Index=0"],"outputs":["exec","bool:Return Value"]},
    {"id":"btn","type":"variable","title":"Continue Button","col":1,"row":0,"dy":26,"outputs":["object"]},
    {"id":"en","type":"function","title":"Set Is Enabled","subtitle":"Target is Widget","col":2,"row":0,"inputs":["exec","object:Target","bool:In Is Enabled"],"outputs":["exec"],"dy":60},
    {"id":"ev","type":"event","title":"Load Progress","subtitle":"Custom Event","col":0,"row":1,"outputs":["exec"]},
    {"id":"lgs","type":"function","title":"Load Game from Slot","subtitle":"Target is Gameplay Statics","col":1,"row":1,"inputs":["exec","string:Slot Name=Slot1","int:User Index=0"],"outputs":["exec","object:Return Value"]},
    {"id":"cast","type":"cast","title":"Cast To BP_MySaveGame","col":2,"row":1,"inputs":["exec","object:Object"],"outputs":["exec","exec:Cast Failed","object:As BP My Save Game"]},
    {"id":"ph","type":"variable","title":"Player Health","col":3,"row":1,"dy":80,"inputs":["object:Target"],"outputs":["float"]},
    {"id":"set","type":"set","col":4,"row":1,"inputs":["exec","float:Health"],"outputs":["exec","float"]}
  ],
  "links": ["ec -> dse","dse -> en","dse.returnvalue -> en.inisenabled","btn.out -> en.target","ev -> lgs","lgs -> cast","lgs.returnvalue -> cast.object","cast.asbpmysavegame -> ph.target","cast -> set","ph.out -> set.health"],
  "comments": [
    {"title":"WBP_MainMenu · enable Continue only when a save exists","nodes":["ec","dse","btn","en"],"color":"#3d86c6"},
    {"title":"Load Progress","nodes":["ev","lgs","cast","ph","set"],"color":"#3fa35f"}
  ]
}
```

## Where saves live

On development and desktop platforms, slot saves are binary files named after the slot with the `.sav` extension, under:

```text
<Project>/Saved/SaveGames/<SlotName>.sav
```

In packaged builds the `Saved` directory lives in the platform's per-user location (for example, AppData on Windows); consoles and some mobile platforms store or format saves differently, with per-user separation via `UserIndex`. Treat `Saved/` as writable runtime data, never as packaged content. For the path in C++, use `FPaths::ProjectSavedDir() / TEXT("SaveGames")`.

## Alternative: JSON save files

For human-readable saves, diffs, or flexible migrations, bypass `USaveGame` and write JSON with `FJsonObject`, `FJsonSerializer`, and `FFileHelper`. Add `"Json"` to `Build.cs` and include:

```cpp
#include "Dom/JsonObject.h"
#include "Serialization/JsonReader.h"
#include "Serialization/JsonWriter.h"
#include "Serialization/JsonSerializer.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
```

```cpp
bool SaveJson(const FString& FileName, const FString& PlayerName, const FVector& Location, int32 Gold)
{
    TSharedRef<FJsonObject> Root = MakeShared<FJsonObject>();
    Root->SetNumberField(TEXT("Version"), 2);
    Root->SetStringField(TEXT("PlayerName"), PlayerName);
    Root->SetNumberField(TEXT("Gold"), Gold);

    TSharedRef<FJsonObject> Loc = MakeShared<FJsonObject>();
    Loc->SetNumberField(TEXT("X"), Location.X);
    Loc->SetNumberField(TEXT("Y"), Location.Y);
    Loc->SetNumberField(TEXT("Z"), Location.Z);
    Root->SetObjectField(TEXT("Location"), Loc);

    FString Output;
    TSharedRef<TJsonWriter<>> Writer = TJsonWriterFactory<>::Create(&Output);
    FJsonSerializer::Serialize(Root, Writer);

    const FString Path = FPaths::ProjectSavedDir() / TEXT("SaveGames") / (FileName + TEXT(".json"));
    return FFileHelper::SaveStringToFile(Output, *Path);
}

bool LoadJson(const FString& FileName, FString& OutName, FVector& OutLocation, int32& OutGold)
{
    const FString Path = FPaths::ProjectSavedDir() / TEXT("SaveGames") / (FileName + TEXT(".json"));
    FString Input;
    if (!FFileHelper::LoadFileToString(Input, *Path))
    {
        return false;
    }

    TSharedPtr<FJsonObject> Root;
    TSharedRef<TJsonReader<>> Reader = TJsonReaderFactory<>::Create(Input);
    if (!FJsonSerializer::Deserialize(Reader, Root) || !Root.IsValid())
    {
        return false;
    }

    OutName = Root->GetStringField(TEXT("PlayerName"));
    OutGold = Root->GetIntegerField(TEXT("Gold"));
    if (Root->HasField(TEXT("Location")))
    {
        const TSharedPtr<FJsonObject> Loc = Root->GetObjectField(TEXT("Location"));
        OutLocation = FVector(Loc->GetNumberField(TEXT("X")), Loc->GetNumberField(TEXT("Y")), Loc->GetNumberField(TEXT("Z")));
    }
    return true;
}
```

JSON is slower and larger than the binary `.sav` format but makes migrations and debugging easier. For binary custom formats, `FFileHelper::SaveArrayToFile` / `LoadFileToArray` work with `TArray<uint8>`.

## Versioning and migration

Games change after release, and saves from version 1 must still load in version 5. Rules that keep that working:

- Put a `UPROPERTY() int32 SaveVersion` at the top of the save class; never rename or remove it.
- On load, compare the stored version to the current constant and upgrade in place: default new fields, remap renamed IDs, convert moved data.
- Keep old fields with migration code until you drop support; never reuse a field name for different data.
- With JSON, read fields with `TryGet*` and default missing keys.
- Split a small global "profile" save (unlocks, settings) from per-playthrough saves; `USaveGame` supports multiple slots and classes.
- `FCustomVersionRegistry` versioning is for custom engine serializers; a plain version integer is the standard tool for game saves.

## Security and multiplayer

Save files live on the player's machine and are therefore **untrusted input**:

- Never trust client-side save values in multiplayer. Gold, unlocks, rank, and inventory that affect other players must be owned by a server or backend service; a local save should be a cache or single-player record.
- Validate everything loaded: clamp ranges, reject unknown item/ability IDs, and check that referenced content exists before applying it.
- Do not rely on a local save to prove a purchase, achievement, or entitlement. Use platform/online services.
- Encryption or obfuscation only raises the effort; it does not make client files trustworthy.
- On load, handle corrupted or missing files gracefully: fall back to defaults, keep the old save if a write fails, and surface a clear error rather than crashing.

## Auto-save and checkpoints

- **Checkpoints:** save at clear points (level start, checkpoint actor, menu exit, before a boss) from one function so the snapshot matches a well-defined moment.
- **Auto-save:** use a timer (`FTimerManager::SetTimer`) to trigger `AsyncSaveGameToSlot` every 60–300 seconds or on meaningful events, and never start a second async save while one is in flight.
- **Restore timing:** apply loaded state after the level and player pawn exist (GameMode/PlayerController `BeginPlay` or a GameInstance restore step), not in `InitGame` or a constructor.
- Keep one save service (commonly a `UGameInstanceSubsystem`) and let actors register what they contribute.

## Pitfalls checklist

- Fields missing `UPROPERTY` are silently not saved.
- Saving level actor references: they deserialize as stale after travel. Save IDs and respawn.
- Applying saved state before the world is ready.
- Calling `SaveGameToSlot` every frame or pickup; use async saves and debounce.
- Forgetting `UserIndex` consistency between save and load.
- No version field: the first schema change breaks existing saves.
- Ignoring the delegate success flag: handle disk-full and permission failures.

## Where to go next

- [Gameplay Framework](doc:gameplay/framework) for where a save service belongs (`GameInstanceSubsystem`) and when the world is ready.
- [Multiplayer & Networking](doc:gameplay/networking) for keeping authoritative state on the server.
- [Gameplay Ability System (GAS)](doc:gameplay/ability-system) for persisting abilities and attribute progression.
- [Blueprint Language Fundamentals](doc:blueprints/language-fundamentals) for Blueprint variable types and structs used in save classes.
