---
title: "Epic Online Services (EOS) & Online Services Multiplayer"
navTitle: "Epic Online Services (EOS)"
description: "Epic Online Services in UE 5.9: Developer Portal setup, Online Subsystem EOS vs Online Services EOS, config, Dev Auth Tool, login, lobbies, sessions, and P2P."
section: gameplay
order: 6
level: Intermediate
tags: [eos, epic-online-services, online-services, online-subsystem, multiplayer, lobbies, sessions, p2p, networking]
updated: "2026-12-27"
official:
  - title: "Online Subsystem EOS Plugin in Unreal Engine (5.9)"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/online-subsystem-eos-plugin-in-unreal-engine?application_version=5.9"
  - title: "Enable and Configure Online Services EOS in Unreal Engine (5.9)"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/enable-and-configure-online-services-eos-in-unreal-engine?application_version=5.9"
  - title: "Epic Online Services (EOS) Overview"
    url: "https://dev.epicgames.com/docs/epic-online-services/eos-overview"
  - title: "Lobbies and Sessions Introduction (EOS)"
    url: "https://dev.epicgames.com/docs/epic-online-services/multiplayer/lobbies-and-sessions/lobbies-and-sessions-introduction"
---

[Multiplayer & Networking](doc:gameplay/networking) explains how Unreal replicates gameplay between a server and its clients. This guide covers the layer *around* that: how players sign in, find each other, and connect across the internet without you running matchmaking or relay servers yourself. **Epic Online Services (EOS)** is Epic's free, cross-platform backend for exactly that, and Unreal Engine 5.9 ships the EOS SDK plus plugins that expose it to C++ and Blueprints.

:::important Standalone Unreal Engine 5.9
Everything here targets a standalone Unreal Engine 5.9 project using the engine's built-in EOS plugins. The EOS SDK included with UE 5.9 is listed in the 5.9 release notes as **1.20.0.3-60063259 binaries with 1.19.1.2 headers**, so you do not need to download the SDK separately.
:::

## What Epic Online Services offers (and what's free)

Epic describes EOS as "free, games-platform-agnostic services to launch, operate, and scale your game", usable from any engine or none. The anti-cheat service is free too; Epic notes that additional anti-cheat support and features are available through a paid enterprise agreement.

| Area | Services | What it gives your game |
| --- | --- | --- |
| Accounts & Social | Epic Account Services: friends, presence, crossplay, Social Overlay, user info | Epic account sign-in, a cross-platform friends list, invites, and the overlay UI |
| Multiplayer | Peer-to-Peer (P2P / NAT P2P), Lobbies, Sessions, Voice and RTC | Find and group players, connect peers through NAT, cross-platform voice chat |
| Player & Game Data | Stats, Achievements, Leaderboards, Player Data Storage, Title Storage, Metrics | Persistent progression, rankings, encrypted cloud saves and downloadable title data |
| Trust & Safety | Anti-Cheat (Easy Anti-Cheat), Reports, Sanctions | Cheat prevention/detection, player reports, and sanction lookups |
| Fundamentals | Platform, Connect, Logging, Client & Client Policy, Identity Providers | SDK initialization, Game Services login, diagnostics, and access control |

### The two sides of EOS: Epic Account Services vs. Game Services

EOS has two kinds of service, and the difference decides how players sign in:

| | **EOS Epic Account Services (EAS)** | **EOS Game Services** |
| --- | --- | --- |
| Authenticates with | The **Auth** interface | The **Connect** interface |
| Account needed | An Epic Games account (or proxy account) | Any supported identity provider: Steam, Google, Amazon, console accounts, and others, or an Epic account |
| Covers | Accounts & Social: friends, presence, Social Overlay, crossplay friends | Multiplayer, Player & Game Data, Trust & Safety, Fundamentals |
| Player identity | Epic Account ID | **Product User ID (PUID)** |

The practical takeaway: **lobbies, sessions, P2P, stats, leaderboards, storage, and anti-cheat are Game Services**, so players do not need an Epic Games account to use them. Add Epic Account Services when you want Epic login, Epic friends, or the Social Overlay. Epic notes one catch: if your game uses both, players log in to Game Services with their Epic Games account or a proxy account.

In Unreal's Online Subsystem EOS settings these map to two flags: `bUseEAS` ("Login to EOS Auth, and use Epic Account Services") and `bUseEOSConnect` ("Login to EOS Connect, and use EOS Game Services").

## Online Services vs. Online Subsystem in UE 5.9

Unreal Engine has two frameworks for online backends:

- **Online Subsystem (OSS)**, the older framework, with the **Online Subsystem EOS** plugin.
- **Online Services**, the newer modular framework (marked **Beta** in the 5.9 docs), with the **Online Services EOSGS** and **Online Services EOS** plugins.

| | Online Subsystem EOS (OSS) | Online Services EOS (EOSGS + EOS) |
| --- | --- | --- |
| Status in 5.9 docs | Established plugin with Blueprint session nodes | Beta: "Learn to use this Beta feature, but use caution when shipping with it." |
| Epic's shipping guidance | "Use the Online Subsystem for any title shipping in the near future…" | "The Online Services plugins have not been tested in shipping titles." Epic recommends it for teams targeting their own backend or planning several engine upgrades before shipping. |
| Plugins | Online Subsystem EOS; enabling it also enables EOS Plus, EOS Shared, and EOS Voice Chat by default | **Online Services EOSGS** (Game Services) and **Online Services EOS** (Epic Account Services); enable both for both |
| Config section | `[OnlineSubsystem]`, `[OnlineSubsystemEOS]`, `[/Script/OnlineSubsystemEOS.EOSSettings]` | `[OnlineServices]` with `DefaultServices=Epic`, and `[OnlineServices.EOS]` |
| C++ style | Interfaces such as `IOnlineIdentity` and `IOnlineSession` with delegates | `UE::Online::GetServices()`, per-feature interfaces, and `TOnlineAsyncOpHandle` with `OnComplete` callbacks |
| Blueprint | Built-in async nodes: **Create Session**, **Find Sessions**, **Join Session**, **Destroy Session** | No equivalent built-in Blueprint session nodes are documented; plan on C++ |
| Interfaces | Achievements, Store/Purchase, External UI, Identity, Leaderboards, Presence, Sessions, Friends, Stats, Title File, User Cloud | EOSGS: Achievements, Auth, Leaderboards, Lobbies, Sessions, Stats, Title File, User File. EOS: Auth, Commerce, External UI, Presence, Social, User Info |
| P2P net driver | `SocketSubsystemEOS.NetDriverEOSBase` | Same: Epic says network driver configuration "is independent of the online systems" |

:::tip Which should you pick?
For a UE 5.9 game you expect to ship soon, or if designers need Blueprint nodes for hosting and joining, start with **Online Subsystem EOS**. Choose **Online Services EOS** if you want the newer async C++ API, are building on your own backend, or are comfortable with a Beta feature. The rest of this guide uses Online Subsystem EOS for the hands-on steps and shows the Online Services equivalents where they differ.
:::

**EOS Plus** is an optional OSS add-on that combines EOS with another platform service such as Steam. Epic describes it as a Beta "temporary solution" for platform mirroring, and says to use plain OSS EOS when shipping on the Epic Games Store.

## Step 1: Epic Developer Portal setup

1. **Account and organization.** Go to the [Developer Portal](https://dev.epicgames.com/portal) and sign in with an Epic Games account (or create one). On first sign-in the portal asks you to create an **organization**.
2. **Product.** Under **Your products**, click **Create Product** and follow the prompts. Only members with the Owner or Admin role can create products. A new product automatically gets a public **sandbox** named after the product.
3. **Sandboxes and deployments.** A sandbox is an environment for versions of your product (for example private Dev and Stage sandboxes plus the public one). A **deployment** holds a unique set of player progression data such as achievements, stats, and sessions. Manage both on the **Sandboxes** tab of **Product Settings**. Each deployment gets a **Deployment ID**.
4. **Client policy.** Open **Product Settings > Clients**, scroll to **Client policies**, and click **Add new client policy**. Pick a predefined policy or **Create custom policy**. The predefined types are:
   - **Peer2Peer**: untrusted clients that host peer-to-peer multiplayer matches.
   - **GameClient**: untrusted client software.
   - **GameClient /w UnlockAchievements**: GameClient plus permission to unlock achievements.
   - **TrustedServer**: dedicated servers or trusted software; can create matchmaking sessions and ingest stats on behalf of users.
5. **Client.** Still on the **Clients** tab, click **Add new client**, name it, and assign the policy. A client cannot exist without a client policy.
6. **Application / brand settings (Epic Account Services only).** If you use Epic Account Services, accept the Epic Account Services agreement on the organization's **Agreements** tab and set up an application for your product. Epic notes that until brand review is complete, non-organization members are denied access to products using Epic Account Services.
7. **Credentials.** On **Product Settings > SDK Download & Credentials**, use **Use credentials in header file** (or copy the values directly) to collect:
   - **Product ID**
   - **Sandbox ID**
   - **Deployment ID**
   - **Client ID** (starts with `xyz`)
   - **Client Secret**
   - **Client Encryption Key**: a 64-character hexadecimal string that you choose. EOS does not store it. If you do not use Player or Title storage, Epic's documented default is 64 ones (`1111…`); if you do, choose your own key and keep it private.

:::warning Protect secrets and limit client permissions
- A **client policy** decides which EOS features a client may call. For a shipped game, Epic recommends a custom policy so clients get only the features the game uses. If a call fails with `EOS_ClientPolicyMissingAction`, the policy is missing that permission.
- Epic warns: **never ship a client ID and client secret tied to a trusted server policy with a public game build.** Trusted-server clients can also be restricted by an IP allow list.
- Treat `ClientSecret` and a custom encryption key as sensitive. Anything packaged into a game client can be extracted from the build, which is why the client policy, not secrecy alone, is what limits what a client can do. Keep real credentials out of public repositories where you can, for example by keeping them in a local, untracked config.
:::

## Step 2: Unreal Engine 5.9 project setup

### Enable the plugins

1. Open **Edit > Plugins**.
2. For the Online Subsystem route, enable **Online Subsystem EOS**. Epic's docs say this also enables **EOS Plus**, **EOS Shared** (EOS SDK initialization and shutdown), and **EOS Voice Chat** by default. **Socket Subsystem EOS** (EOS P2P sockets) lists Online Subsystem EOS as a dependent plugin.
3. For the Online Services route, enable **Online Services EOSGS**, **Online Services EOS**, or both.
4. Restart the editor when prompted.

The equivalent `.uproject` entry (as used by Epic's EOS OSS sample project):

```json
"Plugins": [
    { "Name": "OnlineSubsystemEOS", "Enabled": true }
]
```

### Configure `DefaultEngine.ini` (Online Subsystem EOS)

```ini
[OnlineSubsystemEOS]
bEnabled=true

[OnlineSubsystem]
DefaultPlatformService=EOS

[/Script/Engine.Engine]
!NetDriverDefinitions=ClearArray
+NetDriverDefinitions=(DefName="GameNetDriver",DriverClassName="/Script/SocketSubsystemEOS.NetDriverEOSBase",DriverClassNameFallback="/Script/OnlineSubsystemUtils.IpNetDriver")
+NetDriverDefinitions=(DefName="DemoNetDriver",DriverClassName="/Script/Engine.DemoNetDriver",DriverClassNameFallback="/Script/Engine.DemoNetDriver")

; Credentials live in an "artifact" entry read by the EOS settings object.
[/Script/OnlineSubsystemEOS.EOSSettings]
DefaultArtifactName=MyGame
bEnableOverlay=True
bEnableSocialOverlay=True
bEnableEditorOverlay=True
bUseEAS=True
bUseEOSConnect=True
+Artifacts=(ArtifactName="MyGame",ClientId="xyz...",ClientSecret="...",ProductId="...",SandboxId="...",DeploymentId="...",EncryptionKey="...")
```

Notes, all from Epic's documentation and 5.9 API reference:

- The `NetDriverDefinitions` lines switch the game net driver to the EOS driver so connections can travel over EOS P2P. The fallback `IpNetDriver` keeps ordinary IP connections working.
- Epic's 5.9 OSS EOS page also lists `[/Script/SocketSubsystemEOS.NetDriverEOSBase]` `bIsUsingP2PSockets=true` as optional. In the UE 5.9 API reference, `bIsUsingP2PSockets` on `UNetDriverEOS` is marked deprecated: "This property is obsolete. All code that used it now operates as if it were true." You can leave it out.
- The artifact fields match the **Project Settings > Plugins > Online Subsystem EOS** panel. `DefaultArtifactName` must match one `ArtifactName`. When launched from the Epic Games Launcher, `-epicapp` overrides the default artifact name.
- Set `bEnableEditorOverlay` if you want overlays while running in the editor.

### Configure `DefaultEngine.ini` (Online Services EOS)

```ini
[OnlineServices]
DefaultServices=Epic

[OnlineServices.EOS]
ProductId=PRODUCT_ID
SandboxId=SANDBOX_ID
DeploymentId=DEPLOYMENT_ID
ClientId=CLIENT_ID
ClientSecret=CLIENT_SECRET
ClientEncryptionKey=CLIENT_ENCRYPTION_KEY
```

Epic's Online Services EOS page also lists the same net driver definitions under both `[/Script/Engine.Engine]` and `[/Script/Engine.GameEngine]`.

### `Build.cs` module dependencies

```csharp
// Online Subsystem EOS
PublicDependencyModuleNames.AddRange(new string[] {
    "Core", "CoreUObject", "Engine",
    "OnlineSubsystem", "OnlineSubsystemUtils", "OnlineSubsystemEOS"
});

// Online Services EOS (instead of, or alongside, the OSS modules)
PublicDependencyModuleNames.AddRange(new string[] {
    "OnlineServicesInterface", "CoreOnline"
});
```

The OSS module list matches Epic's EOS OSS sample; `OnlineServicesInterface` and `CoreOnline` are the modules Epic's Online Services setup guide says to add.

## Step 3: Local testing with the EOS Dev Auth Tool

The **Developer Authentication Tool** stands in for the Epic Games Launcher during development. You log in once and stay logged in across relaunches, and it can store credentials for several users so you can run multiple game instances for multiplayer tests.

1. Download the EOS SDK from the Developer Portal (**Dashboard > Downloads & Release notes > EOS SDK**). The tool is in the `SDK/Tools` folder.
2. Launch it and enter the TCP port it should listen on. Epic's example uses **6547**, so the tool runs at `localhost:6547`.
3. Log in through the Epic Games Account Portal and give the credentials a **name**.
4. Repeat with a different Epic Games account for each extra test user. Epic notes that one named credential maps to only one Epic Games account, so local multiplayer testing needs at least two accounts.

Then log in with the **Developer** login type, passing `localhost:<PORT>` as the ID and the credential name as the token. With Auto Login, the command-line form is:

```text
-AUTH_TYPE="developer" -AUTH_LOGIN="localhost:6547" -AUTH_PASSWORD="<NAME_IN_DEV_AUTH_TOOL>"
```

For Play-In-Editor with several clients, add these arguments to the launch options (or use separate standalone instances), one credential name per client.

## Step 4: Core multiplayer flows (Blueprint + C++)

### Authentication and login

OSS EOS starts login through the Online Identity interface with either `AutoLogin(LocalUserNum)` or `Login(LocalUserNum, Credentials)`. `FOnlineAccountCredentials` has `Type`, `Id`, and `Token`:

| Login type | `Type` | `Id` | `Token` | Use it for |
| --- | --- | --- | --- | --- |
| Account Portal | `AccountPortal` | empty | empty | General-purpose Epic login; shows the overlay (EOS SDK 1.15+) or a browser window |
| Developer | `Developer` | `localhost:<PORT>` | credential name | Development on desktop, with the Dev Auth Tool running |
| Exchange Code | `ExchangeCode` | empty | exchange code from the launcher | Games launched from the Epic Games Launcher, including shipping builds on EGS |
| Persistent Auth | via `AutoLogin` | | | With `bPreferPersistentAuth=True`, AutoLogin reuses a cached EAS token, or falls back to Account Portal and saves the token |

On success, OSS EOS fires `OnLoginComplete` and `OnLoginStatusChanged`. Do not start lobby or session calls until login has completed.

For Online Services, Epic's Auth interface example logs in like this:

```cpp
UE::Online::IOnlineServicesPtr OnlineServices = UE::Online::GetServices();
UE::Online::IAuthPtr AuthInterface = OnlineServices->GetAuthInterface();

UE::Online::FAuthLogin::Params Params;
Params.PlatformUserId = PlatformUserId;
Params.CredentialsType = LoginCredentialsType::ExchangeCode;
Params.CredentialsToken = TEXT("1234567890"); // Exchange code from command-line

AuthInterface->Login(MoveTemp(Params)).OnComplete([](const UE::Online::TOnlineResult<UE::Online::FAuthLogin>& Result)
{
    // Check Result.IsOk() / Result.IsError()
});
```

### Lobbies vs. sessions

| | **Lobbies** | **Sessions** |
| --- | --- | --- |
| Connection | Persistent WebSocket connection; members stay in sync automatically | No persistent connection; each call is an HTTP request and your game pushes updates |
| Player registration | Automatic on join and leave | Your game registers and unregisters players |
| Built-in extras | Voice chat integration, host migration, owner can kick players | None |
| Dedicated servers | **Not supported**: "If your game uses dedicated servers, you must use sessions." | Supported, including dedicated servers |
| Good for | Parties, co-op rooms, player-hosted P2P games | Matchmaking and dedicated-server matches |

Both support searchable attributes, invites, joining a friend's presence lobby or session, and bucket IDs to narrow searches. In OSS, lobbies and sessions share the `IOnlineSession` interface: set `bUseLobbiesIfAvailable = true` to create a lobby, and add `SEARCH_LOBBIES` to a search to find lobbies.

### Host, find, join, and travel

The flow for a player-hosted lobby game:

1. **Log in** (above).
2. **Host:** create a lobby, then open the gameplay map as a listen server with `?listen`.
3. **Join:** find lobbies, join one, get the connect string with `GetResolvedConnectString`, then `ClientTravel` to it.
4. Once connected, normal replication from [Multiplayer & Networking](doc:gameplay/networking) takes over.

A `UGameInstanceSubsystem` is a good home for this because it lives for the whole game session and survives level travel.

```cpp
// EOSLobbySubsystem.h
#pragma once

#include "CoreMinimal.h"
#include "Subsystems/GameInstanceSubsystem.h"
#include "Interfaces/OnlineSessionInterface.h"
#include "OnlineSessionSettings.h"
#include "EOSLobbySubsystem.generated.h"

DECLARE_DYNAMIC_MULTICAST_DELEGATE_OneParam(FEOSBoolEvent, bool, bSuccess);
DECLARE_DYNAMIC_MULTICAST_DELEGATE_OneParam(FEOSLobbiesFoundEvent, int32, NumFound);

UCLASS()
class MYGAME_API UEOSLobbySubsystem : public UGameInstanceSubsystem
{
    GENERATED_BODY()
public:
    UFUNCTION(BlueprintCallable, Category="EOS")
    void LoginWithDevAuth(const FString& HostAndPort, const FString& CredentialName);

    UFUNCTION(BlueprintCallable, Category="EOS")
    void LoginWithAccountPortal();

    UFUNCTION(BlueprintCallable, Category="EOS")
    void CreateLobby(int32 MaxPlayers, const FString& MapPath);

    UFUNCTION(BlueprintCallable, Category="EOS")
    void FindLobbies();

    UFUNCTION(BlueprintCallable, Category="EOS")
    void JoinLobbyByIndex(int32 Index);

    UPROPERTY(BlueprintAssignable, Category="EOS") FEOSBoolEvent OnLoginFinished;
    UPROPERTY(BlueprintAssignable, Category="EOS") FEOSBoolEvent OnLobbyCreated;
    UPROPERTY(BlueprintAssignable, Category="EOS") FEOSLobbiesFoundEvent OnLobbiesFound;

private:
    void Login(const FOnlineAccountCredentials& Creds);
    void HandleLogin(int32 LocalUserNum, bool bWasSuccessful, const FUniqueNetId& UserId, const FString& Error);
    void HandleCreateLobby(FName SessionName, bool bWasSuccessful);
    void HandleFindLobbies(bool bWasSuccessful);
    void HandleJoinLobby(FName SessionName, EOnJoinSessionCompleteResult::Type Result);

    FString MapToHost;
    FString ConnectString;
    TSharedPtr<FOnlineSessionSearch> Search;
    TOptional<FOnlineSessionSearchResult> LobbyToJoin;
};
```

```cpp
// EOSLobbySubsystem.cpp
#include "EOSLobbySubsystem.h"
#include "OnlineSubsystem.h"
#include "OnlineSubsystemUtils.h"
#include "Interfaces/OnlineIdentityInterface.h"
#include "Online/OnlineSessionNames.h"
#include "Kismet/GameplayStatics.h"

static const FName LobbySessionName = NAME_GameSession;

void UEOSLobbySubsystem::Login(const FOnlineAccountCredentials& Creds)
{
    IOnlineSubsystem* OSS = Online::GetSubsystem(GetWorld());
    IOnlineIdentityPtr Identity = OSS ? OSS->GetIdentityInterface() : nullptr;
    if (!Identity.IsValid()) { OnLoginFinished.Broadcast(false); return; }

    Identity->AddOnLoginCompleteDelegate_Handle(0,
        FOnLoginCompleteDelegate::CreateUObject(this, &UEOSLobbySubsystem::HandleLogin));
    if (!Identity->Login(0, Creds)) { OnLoginFinished.Broadcast(false); }
}

void UEOSLobbySubsystem::LoginWithDevAuth(const FString& HostAndPort, const FString& CredentialName)
{
    FOnlineAccountCredentials Creds;
    Creds.Type = TEXT("developer");
    Creds.Id = HostAndPort;          // e.g. "localhost:6547"
    Creds.Token = CredentialName;    // name shown in the Dev Auth Tool
    Login(Creds);
}

void UEOSLobbySubsystem::LoginWithAccountPortal()
{
    FOnlineAccountCredentials Creds;
    Creds.Type = TEXT("accountportal");
    Login(Creds);
}

void UEOSLobbySubsystem::HandleLogin(int32 LocalUserNum, bool bWasSuccessful, const FUniqueNetId& UserId, const FString& Error)
{
    OnLoginFinished.Broadcast(bWasSuccessful);
}

void UEOSLobbySubsystem::CreateLobby(int32 MaxPlayers, const FString& MapPath)
{
    MapToHost = MapPath;
    IOnlineSubsystem* OSS = Online::GetSubsystem(GetWorld());
    IOnlineSessionPtr Sessions = OSS ? OSS->GetSessionInterface() : nullptr;
    if (!Sessions.IsValid()) { OnLobbyCreated.Broadcast(false); return; }

    Sessions->AddOnCreateSessionCompleteDelegate_Handle(
        FOnCreateSessionCompleteDelegate::CreateUObject(this, &UEOSLobbySubsystem::HandleCreateLobby));

    FOnlineSessionSettings Settings;
    Settings.NumPublicConnections = MaxPlayers;
    Settings.bShouldAdvertise = true;
    Settings.bUsesPresence = true;
    Settings.bAllowJoinViaPresence = true;
    Settings.bAllowInvites = true;
    Settings.bIsDedicated = false;
    Settings.bUseLobbiesIfAvailable = true;            // EOS lobby, not a session
    Settings.bUseLobbiesVoiceChatIfAvailable = true;   // lobby voice chat

    if (!Sessions->CreateSession(0, LobbySessionName, Settings)) { OnLobbyCreated.Broadcast(false); }
}

void UEOSLobbySubsystem::HandleCreateLobby(FName SessionName, bool bWasSuccessful)
{
    OnLobbyCreated.Broadcast(bWasSuccessful);
    if (bWasSuccessful)
    {
        // Host becomes a listen server; the EOS net driver carries traffic over P2P.
        UGameplayStatics::OpenLevel(GetWorld(), FName(*MapToHost), true, TEXT("listen"));
    }
}

void UEOSLobbySubsystem::FindLobbies()
{
    IOnlineSubsystem* OSS = Online::GetSubsystem(GetWorld());
    IOnlineSessionPtr Sessions = OSS ? OSS->GetSessionInterface() : nullptr;
    if (!Sessions.IsValid()) { OnLobbiesFound.Broadcast(0); return; }

    Search = MakeShared<FOnlineSessionSearch>();
    Search->MaxSearchResults = 20;
    Search->QuerySettings.Set(SEARCH_LOBBIES, true, EOnlineComparisonOp::Equals);

    Sessions->AddOnFindSessionsCompleteDelegate_Handle(
        FOnFindSessionsCompleteDelegate::CreateUObject(this, &UEOSLobbySubsystem::HandleFindLobbies));
    if (!Sessions->FindSessions(0, Search.ToSharedRef())) { OnLobbiesFound.Broadcast(0); }
}

void UEOSLobbySubsystem::HandleFindLobbies(bool bWasSuccessful)
{
    OnLobbiesFound.Broadcast(bWasSuccessful && Search.IsValid() ? Search->SearchResults.Num() : 0);
}

void UEOSLobbySubsystem::JoinLobbyByIndex(int32 Index)
{
    IOnlineSubsystem* OSS = Online::GetSubsystem(GetWorld());
    IOnlineSessionPtr Sessions = OSS ? OSS->GetSessionInterface() : nullptr;
    if (!Sessions.IsValid() || !Search.IsValid() || !Search->SearchResults.IsValidIndex(Index)) { return; }

    LobbyToJoin = Search->SearchResults[Index];
    if (!Sessions->GetResolvedConnectString(LobbyToJoin.GetValue(), NAME_GamePort, ConnectString)) { return; }

    Sessions->AddOnJoinSessionCompleteDelegate_Handle(
        FOnJoinSessionCompleteDelegate::CreateUObject(this, &UEOSLobbySubsystem::HandleJoinLobby));
    if (!Sessions->JoinSession(0, LobbySessionName, LobbyToJoin.GetValue())) { return; }
}

void UEOSLobbySubsystem::HandleJoinLobby(FName SessionName, EOnJoinSessionCompleteResult::Type Result)
{
    if (Result == EOnJoinSessionCompleteResult::Success)
    {
        if (APlayerController* PC = GetGameInstance()->GetFirstLocalPlayerController())
        {
            PC->ClientTravel(ConnectString, TRAVEL_Absolute);
        }
    }
}
```

This follows the structure of Epic's EOS OSS sample: create a lobby with `bUseLobbiesIfAvailable`, open the map with `?listen`, search with `SEARCH_LOBBIES`, resolve the connect string, join, then `ClientTravel`. For a dedicated-server session, the sample instead creates the session on the server with `bIsDedicated = true` and `bUseLobbiesIfAvailable = false`.

In production code, also clear each delegate handle in its callback and guard against starting the same request twice.

### Driving it from Blueprints

Because the subsystem functions are `BlueprintCallable` and the results are `BlueprintAssignable` multicast delegates, a menu widget can stay simple:

1. Get **Game Instance Subsystem** (class `EOSLobbySubsystem`).
2. Bind **On Login Finished**, **On Lobby Created**, and **On Lobbies Found**.
3. Call **Login with Dev Auth**, then **Create Lobby** or **Find Lobbies**, then **Join Lobby by Index**.

```blueprint
{
  "id": "eos-host-flow",
  "graph": "Event Graph",
  "gapX": 70,
  "rowGap": 110,
  "title": "Host flow in a menu widget: Login with Dev Auth, then on On Login Finished success call Create Lobby; when On Lobby Created succeeds the subsystem opens the map with ?listen",
  "caption": "Host path. The widget logs in through the EOS lobby subsystem, waits for On Login Finished, then creates the lobby. The subsystem opens the gameplay map with the ?listen option once the lobby exists, turning the host into a listen server reachable over EOS P2P.",
  "nodes": [
    {"id":"ev","type":"event","title":"On Clicked (Host Button)","col":0,"row":0,"outputs":["exec"]},
    {"id":"sub","type":"pure","title":"Get EOSLobbySubsystem","subtitle":"Game Instance Subsystem","col":0,"row":1,"outputs":["object:Return Value"]},
    {"id":"login","type":"function","title":"Login with Dev Auth","subtitle":"Target is EOSLobby Subsystem","col":1,"row":0,"inputs":["exec","object:Target","string:Host And Port=localhost:6547","string:Credential Name=Player1"],"outputs":["exec"]},
    {"id":"done","type":"event","title":"On Login Finished","subtitle":"Event Dispatcher","col":0,"row":2,"outputs":["exec","bool:b Success"]},
    {"id":"br","type":"flow","title":"Branch","col":1,"row":2,"inputs":["exec","bool:Condition"],"outputs":["exec:True","exec:False"]},
    {"id":"create","type":"function","title":"Create Lobby","subtitle":"Target is EOSLobby Subsystem","col":2,"row":2,"inputs":["exec","object:Target","int:Max Players=4","string:Map Path=/Game/Maps/Arena"],"outputs":["exec"]},
    {"id":"fail","type":"function","title":"Print String","col":2,"row":3,"inputs":["exec","string:In String=EOS login failed"],"outputs":["exec"]},
    {"id":"created","type":"event","title":"On Lobby Created","subtitle":"Event Dispatcher","col":3,"row":2,"outputs":["exec","bool:b Success"]},
    {"id":"note","type":"function","title":"Print String","col":4,"row":2,"inputs":["exec","string:In String=Lobby ready, travelling"],"outputs":["exec"]}
  ],
  "links": [
    "ev -> login",
    "sub.returnvalue -> login.target",
    "done -> br",
    "done.bsuccess -> br.condition",
    "br.true -> create",
    "br.false -> fail",
    "created -> note"
  ],
  "comments": [
    {"title":"1 · Sign in","nodes":["ev","sub","login"],"color":"#3d86c6"},
    {"title":"2 · Create lobby after login","nodes":["done","br","create","fail"],"color":"#d19a2a"},
    {"title":"3 · Subsystem opens map ?listen","nodes":["created","note"],"color":"#3fa35f"}
  ]
}
```

```blueprint
{
  "id": "eos-join-flow",
  "graph": "Event Graph",
  "gapX": 70,
  "rowGap": 110,
  "title": "Join flow in a menu widget: Find Lobbies, then on On Lobbies Found, if any were found, call Join Lobby by Index 0; the subsystem joins and ClientTravels to the host",
  "caption": "Join path. After login, the widget searches for lobbies. When results arrive and at least one lobby was found, it joins the first result; the subsystem resolves the EOS connect string and calls ClientTravel to the host.",
  "nodes": [
    {"id":"ev","type":"event","title":"On Clicked (Find Games Button)","col":0,"row":0,"outputs":["exec"]},
    {"id":"sub","type":"pure","title":"Get EOSLobbySubsystem","subtitle":"Game Instance Subsystem","col":0,"row":1,"outputs":["object:Return Value"]},
    {"id":"find","type":"function","title":"Find Lobbies","subtitle":"Target is EOSLobby Subsystem","col":1,"row":0,"inputs":["exec","object:Target"],"outputs":["exec"]},
    {"id":"found","type":"event","title":"On Lobbies Found","subtitle":"Event Dispatcher","col":0,"row":2,"outputs":["exec","int:Num Found"]},
    {"id":"gt","type":"pure","title":"integer > integer","col":1,"row":3,"inputs":["int:A","int:B=0"],"outputs":["bool:Return Value"]},
    {"id":"br","type":"flow","title":"Branch","col":1,"row":2,"inputs":["exec","bool:Condition"],"outputs":["exec:True","exec:False"]},
    {"id":"join","type":"function","title":"Join Lobby by Index","subtitle":"Target is EOSLobby Subsystem","col":2,"row":2,"inputs":["exec","object:Target","int:Index=0"],"outputs":["exec"]},
    {"id":"none","type":"function","title":"Print String","col":2,"row":3,"inputs":["exec","string:In String=No lobbies found"],"outputs":["exec"]}
  ],
  "links": [
    "ev -> find",
    "sub.returnvalue -> find.target",
    "found -> br",
    "found.numfound -> gt.a",
    "gt.returnvalue -> br.condition",
    "br.true -> join",
    "br.false -> none"
  ],
  "comments": [
    {"title":"1 · Search for lobbies","nodes":["ev","sub","find"],"color":"#3d86c6"},
    {"title":"2 · Join the first result","nodes":["found","gt","br","join","none"],"color":"#3fa35f"}
  ]
}
```

If you prefer the built-in nodes, OSS provides the async Blueprint nodes **Create Session**, **Find Sessions**, and **Join Session** (category **Online | Session**). Create Session and Find Sessions each take a **Use Lobbies If Available** / **Use Lobbies** option. They do not resolve the connect string or travel for you, so you still need to handle travel.

## P2P relay vs. dedicated servers

**EOS P2P** lets players' game clients connect to each other and exchange data. In Unreal, the **Socket Subsystem EOS** net driver carries normal Unreal networking over those P2P connections, so one player can host a **listen server** and other players connect to the host's Product User ID instead of an IP address. Epic's EOS OSS sample describes this path as lobby members calling `ClientTravel` to the host's PUID through the EOS net driver, and presents lobbies plus P2P transport as a multiplayer stack that needs no dedicated servers.

| | Player-hosted listen server over EOS P2P | Dedicated servers with EOS Sessions |
| --- | --- | --- |
| Who runs the server | One of the players | Your servers |
| Finding the host | Lobby/session plus EOS P2P connect string | Session registered by the server |
| Authority | The host's machine (a player) | Your server |
| Lobbies allowed | Yes | No, dedicated servers must use sessions |
| Anti-cheat model | Anti-Cheat Client interface validated by another game client (peer-to-peer) | Anti-Cheat Server interface validated by the game server |
| Best for | Co-op, casual, and small indie multiplayer | Competitive games and games that need trusted authority |

Epic's client policy reference is explicit that peer-to-peer clients acting as servers are **untrusted**, because players might run modified code. If fairness depends on the server being trustworthy, use dedicated servers.

## Other EOS services quick map

| Service | In Unreal | Notes | Official docs |
| --- | --- | --- | --- |
| **EOS Voice** | **EOS Voice Chat** plugin (enabled with OSS EOS) | Cross-platform voice rooms hosted through EOS Lobbies or your own trusted server. Requires EOS SDK 1.13+; Linux is not supported. | [Voice overview](https://dev.epicgames.com/docs/epic-online-services/multiplayer/voice-and-rtc-interface/voice-interface/voice-overview) |
| **Achievements & Leaderboards** | OSS Achievements and Leaderboards interfaces; Online Services Achievements and Leaderboards | Define stats in the Developer Portal; stats drive achievement unlocks and leaderboard ranking. OSS EOS uppercases stat names, so define them in uppercase. | [Achievements](https://dev.epicgames.com/docs/epic-online-services/player-and-game-data/achievements-interface/achievements-guide/achievements-intro), [Leaderboards](https://dev.epicgames.com/docs/epic-online-services/player-and-game-data/leaderboards-interface/leaderboards-guide/leaderboards-intro) |
| **Player & Title Data Storage** | OSS User Cloud / Title File; Online Services User File / Title File | Encrypted cloud storage. Uses the Client Encryption Key; choose your own key when using storage. | [Player Data Storage](https://dev.epicgames.com/docs/epic-online-services/player-and-game-data/player-data-storage-interface/player-data-storage-overview), [Title Storage](https://dev.epicgames.com/docs/epic-online-services/player-and-game-data/title-storage-interface/title-storage-overview) |
| **Easy Anti-Cheat** | EOS Anti-Cheat interfaces | Starts the client in a protected mode validated by a game server or another client. Not supported on Android, iOS, consoles, or Linux ARM64 (client). Free, with paid enterprise options. | [Anti-Cheat interfaces](https://dev.epicgames.com/docs/epic-online-services/trust-and-safety/anti-cheat-interfaces/anti-cheat-interfaces) |
| **Reports & Sanctions** | EOS Reports and Sanctions interfaces | Collect player reports and check sanctions, for example before matchmaking. | [Reports](https://dev.epicgames.com/docs/epic-online-services/trust-and-safety/reports-interface/reports-guide/reports-intro), [Sanctions](https://dev.epicgames.com/docs/epic-online-services/trust-and-safety/sanctions-interface/sanctions-guide/sanctions-intro) |

## Common pitfalls and troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| EOS call fails with `EOS_ClientPolicyMissingAction` | The client's policy lacks the required feature | Edit the custom client policy in **Product Settings > Clients** and enable the feature, or assign a suitable predefined policy |
| Login or lobby calls fail after copying settings | Wrong **Sandbox ID** or **Deployment ID**, or `DefaultArtifactName` does not match an `ArtifactName` | Re-copy the IDs from **SDK Download & Credentials**; remember deployments hold separate player data |
| Clients cannot reach a player host | `NetDriverDefinitions` still points at `IpNetDriver` | Use the EOS net driver definitions above and restart the editor |
| Clients connect to nothing after the host creates a lobby | The host opened the map without `?listen` | Pass `listen` in the `OpenLevel` options (or `ServerTravel` URL) |
| Developer login fails | Dev Auth Tool not running, wrong port, or wrong credential name | Start the tool, and match `localhost:<PORT>` and the credential name exactly |
| Only one test account works locally | One named credential maps to one Epic account | Log in a second Epic account in the Dev Auth Tool under a different name |
| Overlay missing in PIE | Editor overlay disabled | Enable **Enable Editor Overlay** (`bEnableEditorOverlay`) and **Enable Overlay** in the EOS settings |
| Dedicated server cannot create a lobby | Lobbies are not supported on dedicated servers | Use sessions (`bUseLobbiesIfAvailable = false`) |
| Players outside your organization cannot sign in with Epic accounts | Brand review not complete for Epic Account Services | Finish brand review, or use Game Services login through Connect during development |

## Where to go next

- [Multiplayer & Networking](doc:gameplay/networking) for replication, RPCs, and authority once players are connected.
- [Online Subsystem EOS Plugin (5.9)](https://dev.epicgames.com/documentation/en-us/unreal-engine/online-subsystem-eos-plugin-in-unreal-engine?application_version=5.9) for the full OSS EOS settings and login reference.
- [Enable and Configure Online Services EOS (5.9)](https://dev.epicgames.com/documentation/en-us/unreal-engine/enable-and-configure-online-services-eos-in-unreal-engine?application_version=5.9) for the Online Services route.
- [Lobbies and Sessions Introduction](https://dev.epicgames.com/docs/epic-online-services/multiplayer/lobbies-and-sessions/lobbies-and-sessions-introduction) for EOS-level lobby and session design.
- [Epic's EOS Getting Started repository](https://github.com/EpicGames/EOS-Getting-Started) for Epic's OSS sample project (login, lobbies, sessions, storage, anti-cheat, voice).
