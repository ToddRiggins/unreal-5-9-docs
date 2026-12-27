# USaveGame — Unreal Engine 5.9 Class Reference

> Serializable UObject container for saving and loading player progress, inventory, settings, and world state to disk.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "GameFramework/SaveGame.h"`
- **Category:** Systems, Rendering & Net
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USaveGame/

## Overview

USaveGame is Unreal's built-in persistence base class. You create a C++ or Blueprint subclass containing UPROPERTY() fields (player name, level, transform, inventory structs, quest flags), then serialize it to a named slot via UGameplayStatics::SaveGameToSlot() or AsyncSaveGameToSlot().

**When to use:** Use USaveGame for player profiles, campaign checkpoints, settings, and RPG save slots. Remember that raw UObject* pointers to world actors cannot be serialized directly — save plain structs, FNames, FTransforms, FGameplayTags, and FSoftObjectPaths instead.

## Key Properties

- `Your UPROPERTY() fields` (`int32 / FString / TArray / UStruct`): Only fields marked with UPROPERTY() are serialized by Unreal's SaveGame archive.

## Core Functions

### CreateSaveGameObject (via UGameplayStatics)

```cpp
static USaveGame* CreateSaveGameObject(TSubclassOf<USaveGame> SaveGameClass)
```

Instantiates a fresh USaveGame object in memory ready to populate with your current game state.

- `SaveGameClass`: Your custom USaveGame subclass (e.g. UMySaveGame::StaticClass()).

**Blueprint node:** Create Save Game Object

**Gotcha:** Always include a SaveVersion int32 property on your USaveGame subclass so you can gracefully migrate old save files after patches.

```cpp
if (UMySaveGame* SaveObj = Cast<UMySaveGame>(UGameplayStatics::CreateSaveGameObject(UMySaveGame::StaticClass())))
{
    SaveObj->PlayerLocation = PlayerChar->GetActorLocation();
    SaveObj->Gold = PlayerInventory->GetGold();
    SaveObj->SaveVersion = 2;
    UGameplayStatics::AsyncSaveGameToSlot(SaveObj, TEXT("Slot_01"), /*UserIndex=*/0);
}
```

### AsyncSaveGameToSlot (via UGameplayStatics)

```cpp
static void AsyncSaveGameToSlot(USaveGame* SaveGameObject, const FString& SlotName, const int32 UserIndex, FAsyncSaveGameToSlotDelegate SavedDelegate = FAsyncSaveGameToSlotDelegate())
```

Writes the serialized USaveGame object to disk on a background thread so autosaves never stutter gameplay.

- `SaveGameObject`: Populated USaveGame instance.
- `SlotName`: File slot identifier (e.g. "Slot_01", "Autosave").
- `UserIndex`: Platform user index (0 for single-player/primary user).
- `SavedDelegate`: Optional callback receiving (SlotName, UserIndex, bSuccess).

**Blueprint node:** Async Save Game to Slot

**Gotcha:** Never mutate SaveGameObject while AsyncSaveGameToSlot is still writing — create a fresh snapshot object for each save.

```cpp
FAsyncSaveGameToSlotDelegate Done;
Done.BindLambda([](const FString& Slot, const int32 UserIdx, bool bOk)
{
    UE_LOG(LogTemp, Log, TEXT("Save %s: %s"), *Slot, bOk ? TEXT("OK") : TEXT("FAILED"));
});
UGameplayStatics::AsyncSaveGameToSlot(SaveObj, TEXT("Autosave"), 0, Done);
```

### LoadGameFromSlot (via UGameplayStatics)

```cpp
static USaveGame* LoadGameFromSlot(const FString& SlotName, const int32 UserIndex)
```

Loads and deserializes a saved slot from disk (returns nullptr if the slot does not exist or failed to read).

- `SlotName`: Slot name to load.
- `UserIndex`: Platform user index (0).

**Blueprint node:** Load Game from Slot / Async Load Game from Slot

**Gotcha:** Check DoesSaveGameExist(SlotName, 0) first or handle nullptr cleanly for first-time players.

```cpp
if (UGameplayStatics::DoesSaveGameExist(TEXT("Slot_01"), 0))
{
    if (UMySaveGame* Loaded = Cast<UMySaveGame>(UGameplayStatics::LoadGameFromSlot(TEXT("Slot_01"), 0)))
    {
        PlayerChar->SetActorLocation(Loaded->PlayerLocation);
        PlayerInventory->SetGold(Loaded->Gold);
    }
}
```

### DeleteGameInSlot (via UGameplayStatics)

```cpp
static bool DeleteGameInSlot(const FString& SlotName, const int32 UserIndex)
```

Deletes a save slot file from disk and returns true if deletion succeeded.

- `SlotName`: Slot name to delete.
- `UserIndex`: Platform user index.

**Blueprint node:** Delete Game in Slot

**Gotcha:** Always prompt the player for confirmation before deleting a save slot.

```cpp
UGameplayStatics::DeleteGameInSlot(TEXT("Slot_01"), 0);
```
