# IWebSocket — Unreal Engine 5.9 Class Reference

> Full-duplex WebSocket client interface for real-time chat, matchmaking lobbies, live-ops push events, and external tool bridges.

- **Module:** `WebSockets` (`PublicDependencyModuleNames.Add("WebSockets");`)
- **Include:** `#include "IWebSocket.h"`
- **Category:** HTTP, JSON, WebSockets & File I/O
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/IWebSocket/

## Overview

IWebSocket provides persistent ws:// and wss:// connections created via FWebSocketsModule::Get().CreateWebSocket(). It exposes event delegates for connection lifecycle, UTF-8 text messages, and binary frames, letting your game receive instant server pushes without HTTP polling.

**When to use:** Use IWebSocket for real-time bidirectional services like lobby chat, party presence, live telemetry, or local AI/tool bridges (not for high-frequency gameplay replication—use UE's net driver for that).

## Key Lifecycle Events

- `OnConnected()`: Fires when the WebSocket handshake succeeds.
- `OnMessage()`: Fires on the game thread whenever a complete UTF-8 text frame arrives.
- `OnClosed()`: Fires with status code and reason when the connection closes.

## Core Functions

### Connect

```cpp
virtual void Connect() = 0
```

Initiates the asynchronous WebSocket handshake with the remote server.

**Blueprint node:** N/A (C++ WebSockets module)

**Gotcha:** Bind OnConnected, OnConnectionError, OnMessage, and OnClosed BEFORE calling Connect(), and ensure FModuleManager::LoadModuleChecked<FWebSocketsModule>("WebSockets") has loaded.

```cpp
FModuleManager::Get().LoadModuleChecked<FWebSocketsModule>(TEXT("WebSockets"));
Socket = FWebSocketsModule::Get().CreateWebSocket(TEXT("wss://lobby.example.com/ws"), TEXT("wss"));

Socket->OnConnected().AddLambda([]() { UE_LOG(LogTemp, Log, TEXT("WebSocket connected")); });
Socket->OnMessage().AddUObject(this, &ULobbySubsystem::HandleSocketMessage);
Socket->Connect();
```

### Send

```cpp
virtual void Send(const FString& Data) = 0
```

Sends a UTF-8 text frame (typically a JSON command) over the open WebSocket connection.

- `Data`: UTF-8 string message to transmit.

**Blueprint node:** N/A (C++ WebSockets module)

**Gotcha:** Always verify Socket.IsValid() && Socket->IsConnected() before calling Send(); calling Send before OnConnected drops or fails the message.

```cpp
if (Socket.IsValid() && Socket->IsConnected())
{
    Socket->Send(TEXT("{"type":"chat","text":"Ready up!"}"));
}
```

### IsConnected

```cpp
virtual bool IsConnected() = 0
```

Returns true if the WebSocket handshake has completed and the connection is currently open.

**Blueprint node:** N/A (C++ WebSockets module)

**Gotcha:** Use IsConnected() to guard heartbeat timers and reconnect backoff loops.

```cpp
if (Socket.IsValid() && Socket->IsConnected())
{
    Socket->Send(TEXT("{"type":"ping"}"));
}
```

### Close

```cpp
virtual void Close(int32 Code = 1000, const FString& Reason = FString()) = 0
```

Gracefully closes the WebSocket connection with an RFC 6455 close code (1000 = normal closure).

- `Code`: WebSocket close status code (default 1000).
- `Reason`: Optional human-readable disconnect reason.

**Blueprint node:** N/A (C++ WebSockets module)

**Gotcha:** Always close and reset your TSharedPtr<IWebSocket> in Deinitialize() or EndPlay() so callbacks never fire after PIE ends.

```cpp
if (Socket.IsValid())
{
    Socket->Close(1000, TEXT("Client shutting down"));
    Socket.Reset();
}
```
