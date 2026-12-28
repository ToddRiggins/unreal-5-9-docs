# FNetBitWriter — Unreal Engine 5.9 Class Reference

> Bit-level archive writer that knows the package map, used to serialize network data compactly.

- **Module:** `CoreUObject` (`PublicDependencyModuleNames.Add("CoreUObject");`)
- **Include:** `#include "UObject/CoreNet.h"`
- **Category:** Multiplayer Deep-Dive & Iris Replication
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FNetBitWriter/

## Overview

Network data is packed bit by bit to save bandwidth. FNetBitWriter extends FBitWriter with a pointer to a UPackageMap, which maps UObject references and names to network IDs. Engine code uses it (and its subclass FOutBunch) to build bunches sent over connections. Game code rarely creates one directly, but custom NetSerialize implementations receive archives built on it.

**When to use:** Know FNetBitWriter when writing custom network serialization or debugging bandwidth usage of replicated data.

## Core Functions

### FNetBitWriter (constructor)

```cpp
FNetBitWriter(int64 InMaxBits)
```

Creates a writer with a maximum bit count. The package map is stored on the writer and set by the connection that uses it.

- `InMaxBits (int64)`: Maximum number of bits the writer can hold.

**Blueprint node:** C++ only

**Gotcha:** Writing past the maximum sets the archive error flag.

```cpp
#include "UObject/CoreNet.h"

FNetBitWriter Writer(1024);
Writer.PackageMap = Connection->PackageMap;
bool bFlag = true;
Writer.WriteBit(bFlag ? 1 : 0);
uint32 Value = 42;
Writer.SerializeInt(Value, 128);
```

### WriteBit

```cpp
void WriteBit(uint8 Value)
```

Writes a single bit.

- `Value (uint8)`: 0 or 1.

**Blueprint node:** C++ only

**Gotcha:** The reader must read bits in exactly the same order.

```cpp
Writer.WriteBit(bIsCriticalHit ? 1 : 0);
```

### GetNumBits

```cpp
int64 GetNumBits() const
```

Returns how many bits have been written.

**Blueprint node:** C++ only

**Gotcha:** Divide by 8 to estimate bytes sent.

```cpp
UE_LOG(LogNet, Verbose, TEXT("Payload bits: %lld"), Writer.GetNumBits());
```
