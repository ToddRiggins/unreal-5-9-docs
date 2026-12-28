# FStreamableHandle — Unreal Engine 5.9 Class Reference

> Handle returned by async asset loads that tracks progress, fires completion delegates, and keeps loaded assets alive.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/StreamableManager.h"`
- **Category:** C++ Async, Threading & Asset Streaming
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FStreamableHandle/

## Overview

When FStreamableManager::RequestAsyncLoad() loads soft references in the background, it returns a TSharedPtr<FStreamableHandle>. The handle lets you bind a completion delegate, check progress, cancel the load, and get the loaded assets. While an active handle is kept alive, the assets it loaded stay referenced and are not garbage collected.

**When to use:** Keep an FStreamableHandle for every async load whose assets you need to use later, such as preloading weapons, levels, or UI textures.

## Core Functions

### BindCompleteDelegate

```cpp
bool BindCompleteDelegate(FStreamableDelegate NewDelegate)
```

Sets a delegate called when the load completes. If already complete, it is executed immediately.

- `NewDelegate (FStreamableDelegate)`: Delegate to execute on completion.

**Blueprint node:** C++ only

**Gotcha:** Bind the delegate right after requesting the load; the load may finish very quickly.

```cpp
#include "Engine/StreamableManager.h"
#include "Engine/AssetManager.h"

WeaponHandle = UAssetManager::GetStreamableManager().RequestAsyncLoad(WeaponMeshPath);
WeaponHandle->BindCompleteDelegate(FStreamableDelegate::CreateUObject(this, &AHeroCharacter::OnWeaponLoaded));
```

### HasLoadCompleted

```cpp
bool HasLoadCompleted() const
```

Returns true if the requested assets have finished loading.

**Blueprint node:** C++ only

**Gotcha:** A completed load can still have failed or been canceled; check WasCanceled() or HasError() if that matters.

```cpp
const bool bReady = WeaponHandle.IsValid() && WeaponHandle->HasLoadCompleted();
LoadingSpinner->SetVisibility(bReady ? ESlateVisibility::Collapsed : ESlateVisibility::Visible);
```

### GetLoadedAsset

```cpp
UObject* GetLoadedAsset() const
```

Returns the first loaded asset, or nullptr if not loaded.

**Blueprint node:** C++ only

**Gotcha:** Cast the result to the expected asset type.

```cpp
void AHeroCharacter::OnWeaponLoaded()
{
    if (UStaticMesh* Mesh = Cast<UStaticMesh>(WeaponHandle->GetLoadedAsset()))
    {
        WeaponMeshComp->SetStaticMesh(Mesh);
    }
}
```

### ReleaseHandle

```cpp
void ReleaseHandle()
```

Releases the handle's reference on its loaded assets so they can be unloaded.

**Blueprint node:** C++ only

**Gotcha:** After release, assets may be garbage collected unless something else references them.

```cpp
if (AreaHandle.IsValid())
{
    AreaHandle->ReleaseHandle();
    AreaHandle.Reset();
}
```
