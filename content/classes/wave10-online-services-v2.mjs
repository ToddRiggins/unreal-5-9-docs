// Wave 10 — Online Services v2, Matchmaking & Platform Subsystems (10 classes)
export const WAVE10_ONLINE_SERVICES_V2 = [
  {
    "name": "IOnlineServices",
    "category": "Online Services v2, Matchmaking & Platform Subsystems",
    "categoryId": "wave10-online-services-v2",
    "accent": "blue",
    "module": "OnlineServicesInterface",
    "buildCs": "OnlineServicesInterface",
    "include": "Online/OnlineServices.h",
    "kind": "Online Services v2 root interface (UE::Online::IOnlineServices)",
    "inherits": [
      "TSharedFromThis<IOnlineServices>"
    ],
    "children": [],
    "oneLiner": "Root Online Services v2 interface. It returns the auth, lobbies, sessions, stats, achievements, social, and presence interfaces.",
    "overview": "IOnlineServices is UE::Online::IOnlineServices, the entry point for Online Services v2. Get the services instance, then ask for a feature interface such as GetAuthInterface() or GetLobbiesInterface(). It is a plain C++ class, not a UObject. The page name is the URL-safe IOnlineServices; code uses the UE::Online namespace. Include Online/OnlineServices.h and add OnlineServicesInterface to Build.cs.",
    "whenToUse": "Use Online Services v2 for new online features. The older Online Subsystem is a separate API. Enable the Online Services plugins for the provider you use.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetAuthInterface",
        "signature": "IAuthPtr GetAuthInterface()",
        "summary": "Returns the auth interface for login and account queries.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "The pointer can be null if the provider does not implement auth.",
        "snippetTitle": "Get the auth interface",
        "snippet": "#include \"Online/OnlineServices.h\"\n\nUE::Online::IOnlineServicesPtr Services = UE::Online::GetServices();\nUE::Online::IAuthPtr Auth = Services.IsValid() ? Services->GetAuthInterface() : nullptr;"
      },
      {
        "name": "GetLobbiesInterface",
        "signature": "ILobbiesPtr GetLobbiesInterface()",
        "summary": "Returns the lobbies interface.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Check the pointer before calling lobby functions.",
        "snippetTitle": "Get the lobbies interface",
        "snippet": "UE::Online::ILobbiesPtr Lobbies = Services->GetLobbiesInterface();"
      },
      {
        "name": "GetServicesProvider",
        "signature": "EOnlineServices GetServicesProvider()",
        "summary": "Returns which online provider this instance uses.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Provider availability depends on plugin configuration.",
        "snippetTitle": "Read the provider",
        "snippet": "EOnlineServices Provider = Services->GetServicesProvider();"
      }
    ],
    "related": [
      "IAuth",
      "ILobbies",
      "ISessions",
      "ISocial",
      "UOnlineEngineInterface"
    ]
  },
  {
    "name": "IAuth",
    "category": "Online Services v2, Matchmaking & Platform Subsystems",
    "categoryId": "wave10-online-services-v2",
    "accent": "blue",
    "module": "OnlineServicesInterface",
    "buildCs": "OnlineServicesInterface",
    "include": "Online/Auth.h",
    "kind": "Online Services v2 auth interface (UE::Online::IAuth)",
    "inherits": [],
    "children": [],
    "oneLiner": "Online Services v2 interface for login, logout, and login-state checks.",
    "overview": "UE::Online::IAuth handles authentication. Login and Logout are asynchronous and return an async operation handle. IsLoggedIn checks a platform user or an account id. Get this interface from IOnlineServices::GetAuthInterface(). The page name is URL-safe IAuth.",
    "whenToUse": "Use IAuth to sign a local player into the online service before lobbies, sessions, or stats calls.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "Login",
        "signature": "TOnlineAsyncOpHandle<FAuthLogin> Login(FAuthLogin::Params&& Params)",
        "summary": "Starts an asynchronous login.",
        "params": [
          [
            "Params (FAuthLogin::Params&&)",
            "Login parameters, including the platform user and credentials."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Login is not complete when Login returns. Handle the completion callback.",
        "snippetTitle": "Start login",
        "snippet": "#include \"Online/Auth.h\"\n\nUE::Online::FAuthLogin::Params Params;\nParams.PlatformUserId = PlatformUserId;\nAuth->Login(MoveTemp(Params));"
      },
      {
        "name": "Logout",
        "signature": "TOnlineAsyncOpHandle<FAuthLogout> Logout(FAuthLogout::Params&& Params)",
        "summary": "Starts an asynchronous logout.",
        "params": [
          [
            "Params (FAuthLogout::Params&&)",
            "Logout parameters."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Other online operations can fail after logout.",
        "snippetTitle": "Log out",
        "snippet": "Auth->Logout(MoveTemp(LogoutParams));"
      },
      {
        "name": "IsLoggedIn",
        "signature": "bool IsLoggedIn(const FPlatformUserId& PlatformUserId) const",
        "summary": "Returns whether the platform user is logged in.",
        "params": [
          [
            "PlatformUserId (const FPlatformUserId&)",
            "Local platform user."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "An overload also accepts an account id.",
        "snippetTitle": "Check login state",
        "snippet": "if (!Auth->IsLoggedIn(PlatformUserId))\n{\n    // The local user is not logged in.\n}"
      }
    ],
    "related": [
      "IOnlineServices",
      "ILobbies",
      "ISessions",
      "IPresence"
    ]
  },
  {
    "name": "ILobbies",
    "category": "Online Services v2, Matchmaking & Platform Subsystems",
    "categoryId": "wave10-online-services-v2",
    "accent": "blue",
    "module": "OnlineServicesInterface",
    "buildCs": "OnlineServicesInterface",
    "include": "Online/Lobbies.h",
    "kind": "Online Services v2 lobbies interface (UE::Online::ILobbies)",
    "inherits": [],
    "children": [],
    "oneLiner": "Online Services v2 interface for creating, finding, joining, and leaving lobbies.",
    "overview": "UE::Online::ILobbies manages lobbies, which group players before or during a match. CreateLobby, FindLobbies, JoinLobby, and LeaveLobby are asynchronous. Lobby attributes can be modified, and events such as OnLobbyMemberJoined report changes. The page name is URL-safe ILobbies.",
    "whenToUse": "Use ILobbies for party and pre-game lobby flow in Online Services v2. Use ISessions when the provider flow is session-based.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "CreateLobby",
        "signature": "TOnlineAsyncOpHandle<FCreateLobby> CreateLobby(FCreateLobby::Params&& Params)",
        "summary": "Creates a lobby asynchronously.",
        "params": [
          [
            "Params (FCreateLobby::Params&&)",
            "Lobby creation parameters."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "The local user must be logged in.",
        "snippetTitle": "Create a lobby",
        "snippet": "#include \"Online/Lobbies.h\"\n\nUE::Online::FCreateLobby::Params Params;\nParams.LocalAccountId = AccountId;\nLobbies->CreateLobby(MoveTemp(Params));"
      },
      {
        "name": "FindLobbies",
        "signature": "TOnlineAsyncOpHandle<FFindLobbies> FindLobbies(FFindLobbies::Params&& Params)",
        "summary": "Searches for lobbies asynchronously.",
        "params": [
          [
            "Params (FFindLobbies::Params&&)",
            "Search filters."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Results arrive when the operation completes.",
        "snippetTitle": "Find lobbies",
        "snippet": "Lobbies->FindLobbies(MoveTemp(FindParams));"
      },
      {
        "name": "JoinLobby",
        "signature": "TOnlineAsyncOpHandle<FJoinLobby> JoinLobby(FJoinLobby::Params&& Params)",
        "summary": "Joins a lobby asynchronously.",
        "params": [
          [
            "Params (FJoinLobby::Params&&)",
            "Lobby to join and the local user."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Joining can fail if the lobby is full or closed.",
        "snippetTitle": "Join a lobby",
        "snippet": "Lobbies->JoinLobby(MoveTemp(JoinParams));"
      },
      {
        "name": "LeaveLobby",
        "signature": "TOnlineAsyncOpHandle<FLeaveLobby> LeaveLobby(FLeaveLobby::Params&& Params)",
        "summary": "Leaves a lobby asynchronously.",
        "params": [
          [
            "Params (FLeaveLobby::Params&&)",
            "Lobby to leave."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Handle the completion result before assuming the local user has left.",
        "snippetTitle": "Leave a lobby",
        "snippet": "Lobbies->LeaveLobby(MoveTemp(LeaveParams));"
      }
    ],
    "related": [
      "IOnlineServices",
      "ISessions",
      "IAuth",
      "IPresence"
    ]
  },
  {
    "name": "ISessions",
    "category": "Online Services v2, Matchmaking & Platform Subsystems",
    "categoryId": "wave10-online-services-v2",
    "accent": "blue",
    "module": "OnlineServicesInterface",
    "buildCs": "OnlineServicesInterface",
    "include": "Online/Sessions.h",
    "kind": "Online Services v2 sessions interface (UE::Online::ISessions)",
    "inherits": [],
    "children": [],
    "oneLiner": "Online Services v2 interface for creating, finding, joining, and updating online sessions, including matchmaking.",
    "overview": "UE::Online::ISessions is the sessions interface in Online Services v2. It creates and finds sessions, joins and leaves them, sends invites, and can start matchmaking. It is separate from the older Online Subsystem session interface. The page name is URL-safe ISessions.",
    "whenToUse": "Use ISessions for session-based online matches in Online Services v2. Use ILobbies when the flow is lobby-based.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "CreateSession",
        "signature": "TOnlineAsyncOpHandle<FCreateSession> CreateSession(FCreateSession::Params&& Params)",
        "summary": "Creates a session asynchronously.",
        "params": [
          [
            "Params (FCreateSession::Params&&)",
            "Session creation settings."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Later calls identify the session by the name or id returned by the service.",
        "snippetTitle": "Create a session",
        "snippet": "#include \"Online/Sessions.h\"\n\nSessions->CreateSession(MoveTemp(CreateParams));"
      },
      {
        "name": "FindSessions",
        "signature": "TOnlineAsyncOpHandle<FFindSessions> FindSessions(FFindSessions::Params&& Params)",
        "summary": "Finds sessions asynchronously.",
        "params": [
          [
            "Params (FFindSessions::Params&&)",
            "Search parameters."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Read results after the operation completes.",
        "snippetTitle": "Find sessions",
        "snippet": "Sessions->FindSessions(MoveTemp(FindParams));"
      },
      {
        "name": "JoinSession",
        "signature": "TOnlineAsyncOpHandle<FJoinSession> JoinSession(FJoinSession::Params&& Params)",
        "summary": "Joins a session asynchronously.",
        "params": [
          [
            "Params (FJoinSession::Params&&)",
            "Session join parameters."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Joining a session does not by itself travel the player to the host.",
        "snippetTitle": "Join a session",
        "snippet": "Sessions->JoinSession(MoveTemp(JoinParams));"
      },
      {
        "name": "StartMatchmaking",
        "signature": "TOnlineAsyncOpHandle<FStartMatchmaking> StartMatchmaking(FStartMatchmaking::Params&& Params)",
        "summary": "Starts matchmaking asynchronously.",
        "params": [
          [
            "Params (FStartMatchmaking::Params&&)",
            "Matchmaking parameters."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Provider support for matchmaking varies.",
        "snippetTitle": "Start matchmaking",
        "snippet": "Sessions->StartMatchmaking(MoveTemp(MatchmakingParams));"
      }
    ],
    "related": [
      "IOnlineServices",
      "ILobbies",
      "FOnlineSessionSettings",
      "IAuth"
    ]
  },
  {
    "name": "IStats",
    "category": "Online Services v2, Matchmaking & Platform Subsystems",
    "categoryId": "wave10-online-services-v2",
    "accent": "blue",
    "module": "OnlineServicesInterface",
    "buildCs": "OnlineServicesInterface",
    "include": "Online/Stats.h",
    "kind": "Online Services v2 stats interface (UE::Online::IStats)",
    "inherits": [],
    "children": [],
    "oneLiner": "Online Services v2 interface for querying and updating player stats.",
    "overview": "UE::Online::IStats reads and writes online stats. QueryStats fetches stats, UpdateStats writes changes, and GetCachedStats returns previously queried stats. The page name is URL-safe IStats.",
    "whenToUse": "Use IStats for online player statistics. Use IAchievements for achievement unlocks.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "QueryStats",
        "signature": "TOnlineAsyncOpHandle<FQueryStats> QueryStats(FQueryStats::Params&& Params)",
        "summary": "Queries stats asynchronously.",
        "params": [
          [
            "Params (FQueryStats::Params&&)",
            "User and stats to query."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Query stats before reading them from the cache.",
        "snippetTitle": "Query stats",
        "snippet": "#include \"Online/Stats.h\"\n\nStats->QueryStats(MoveTemp(QueryParams));"
      },
      {
        "name": "UpdateStats",
        "signature": "TOnlineAsyncOpHandle<FUpdateStats> UpdateStats(FUpdateStats::Params&& Params)",
        "summary": "Updates stats asynchronously.",
        "params": [
          [
            "Params (FUpdateStats::Params&&)",
            "Stat updates to send."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "The service can reject an update.",
        "snippetTitle": "Update stats",
        "snippet": "Stats->UpdateStats(MoveTemp(UpdateParams));"
      },
      {
        "name": "GetCachedStats",
        "signature": "TOnlineResult<FGetCachedStats> GetCachedStats(FGetCachedStats::Params&& Params) const",
        "summary": "Returns stats that were already queried.",
        "params": [
          [
            "Params (FGetCachedStats::Params&&)",
            "User whose cached stats to read."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "This fails if the stats have not been queried yet.",
        "snippetTitle": "Read cached stats",
        "snippet": "auto Cached = Stats->GetCachedStats(MoveTemp(CacheParams));"
      }
    ],
    "related": [
      "IOnlineServices",
      "IAchievements",
      "IAuth"
    ]
  },
  {
    "name": "IAchievements",
    "category": "Online Services v2, Matchmaking & Platform Subsystems",
    "categoryId": "wave10-online-services-v2",
    "accent": "blue",
    "module": "OnlineServicesInterface",
    "buildCs": "OnlineServicesInterface",
    "include": "Online/Achievements.h",
    "kind": "Online Services v2 achievements interface (UE::Online::IAchievements)",
    "inherits": [],
    "children": [],
    "oneLiner": "Online Services v2 interface for querying achievement definitions and unlocking achievements.",
    "overview": "UE::Online::IAchievements queries achievement definitions and player achievement state, and unlocks achievements. The page name is URL-safe IAchievements.",
    "whenToUse": "Use IAchievements for service achievements. Use IStats for numeric stats that are not achievements.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "QueryAchievementDefinitions",
        "signature": "TOnlineAsyncOpHandle<FQueryAchievementDefinitions> QueryAchievementDefinitions(FQueryAchievementDefinitions::Params&& Params)",
        "summary": "Queries achievement definitions asynchronously.",
        "params": [
          [
            "Params (FQueryAchievementDefinitions::Params&&)",
            "Query parameters."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Definitions describe achievements; states describe player progress.",
        "snippetTitle": "Query definitions",
        "snippet": "#include \"Online/Achievements.h\"\n\nAchievements->QueryAchievementDefinitions(MoveTemp(DefParams));"
      },
      {
        "name": "QueryAchievementStates",
        "signature": "TOnlineAsyncOpHandle<FQueryAchievementStates> QueryAchievementStates(FQueryAchievementStates::Params&& Params)",
        "summary": "Queries achievement states asynchronously.",
        "params": [
          [
            "Params (FQueryAchievementStates::Params&&)",
            "User to query."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Query states before reading them with GetAchievementState.",
        "snippetTitle": "Query states",
        "snippet": "Achievements->QueryAchievementStates(MoveTemp(StateParams));"
      },
      {
        "name": "UnlockAchievements",
        "signature": "TOnlineAsyncOpHandle<FUnlockAchievements> UnlockAchievements(FUnlockAchievements::Params&& Params)",
        "summary": "Unlocks achievements asynchronously.",
        "params": [
          [
            "Params (FUnlockAchievements::Params&&)",
            "Achievement ids to unlock."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Check the completion result to see whether the service accepted the unlock.",
        "snippetTitle": "Unlock an achievement",
        "snippet": "Achievements->UnlockAchievements(MoveTemp(UnlockParams));"
      }
    ],
    "related": [
      "IOnlineServices",
      "IStats",
      "IAuth"
    ]
  },
  {
    "name": "ISocial",
    "category": "Online Services v2, Matchmaking & Platform Subsystems",
    "categoryId": "wave10-online-services-v2",
    "accent": "blue",
    "module": "OnlineServicesInterface",
    "buildCs": "OnlineServicesInterface",
    "include": "Online/Social.h",
    "kind": "Online Services v2 social interface (UE::Online::ISocial)",
    "inherits": [],
    "children": [],
    "oneLiner": "Online Services v2 interface for friends lists, friend invites, and blocked users.",
    "overview": "UE::Online::ISocial is the friends and social relationships interface in Online Services v2. UE 5.9 does not define a UE::Online::IFriends interface; friends are handled by ISocial, which is why this page fills that slot. QueryFriends refreshes the list, GetFriends reads the cached list, and SendFriendInvite sends an invite.",
    "whenToUse": "Use ISocial for friends and blocked users. Use IPresence for the online status of those users.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "QueryFriends",
        "signature": "TOnlineAsyncOpHandle<FQueryFriends> QueryFriends(FQueryFriends::Params&& Params)",
        "summary": "Queries the friends list asynchronously.",
        "params": [
          [
            "Params (FQueryFriends::Params&&)",
            "Local user whose friends to query."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Query friends before reading the cached list.",
        "snippetTitle": "Query friends",
        "snippet": "#include \"Online/Social.h\"\n\nSocial->QueryFriends(MoveTemp(QueryParams));"
      },
      {
        "name": "GetFriends",
        "signature": "TOnlineResult<FGetFriends> GetFriends(FGetFriends::Params&& Params)",
        "summary": "Returns the previously queried friends list.",
        "params": [
          [
            "Params (FGetFriends::Params&&)",
            "Local user."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "The call fails if the friends list has not been queried.",
        "snippetTitle": "Read friends",
        "snippet": "auto Friends = Social->GetFriends(MoveTemp(GetParams));"
      },
      {
        "name": "SendFriendInvite",
        "signature": "TOnlineAsyncOpHandle<FSendFriendInvite> SendFriendInvite(FSendFriendInvite::Params&& Params)",
        "summary": "Sends a friend invite asynchronously.",
        "params": [
          [
            "Params (FSendFriendInvite::Params&&)",
            "Target user."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "The other user must accept the invite.",
        "snippetTitle": "Send a friend invite",
        "snippet": "Social->SendFriendInvite(MoveTemp(InviteParams));"
      }
    ],
    "related": [
      "IOnlineServices",
      "IPresence",
      "IAuth"
    ]
  },
  {
    "name": "IPresence",
    "category": "Online Services v2, Matchmaking & Platform Subsystems",
    "categoryId": "wave10-online-services-v2",
    "accent": "blue",
    "module": "OnlineServicesInterface",
    "buildCs": "OnlineServicesInterface",
    "include": "Online/Presence.h",
    "kind": "Online Services v2 presence interface (UE::Online::IPresence)",
    "inherits": [],
    "children": [],
    "oneLiner": "Online Services v2 interface for querying and updating a user's online presence.",
    "overview": "UE::Online::IPresence reports online status and joinability. QueryPresence fetches presence, UpdatePresence publishes the local user's presence, and GetCachedPresence reads a previous query. The page name is URL-safe IPresence.",
    "whenToUse": "Use IPresence to show online status or joinability. Use ISocial to get the friends list itself.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "QueryPresence",
        "signature": "TOnlineAsyncOpHandle<FQueryPresence> QueryPresence(FQueryPresence::Params&& Params)",
        "summary": "Queries presence asynchronously.",
        "params": [
          [
            "Params (FQueryPresence::Params&&)",
            "Local user and target account."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Read cached presence after the query completes.",
        "snippetTitle": "Query presence",
        "snippet": "#include \"Online/Presence.h\"\n\nPresence->QueryPresence(MoveTemp(QueryParams));"
      },
      {
        "name": "UpdatePresence",
        "signature": "TOnlineAsyncOpHandle<FUpdatePresence> UpdatePresence(FUpdatePresence::Params&& Params)",
        "summary": "Updates the local user's presence asynchronously.",
        "params": [
          [
            "Params (FUpdatePresence::Params&&)",
            "Presence values to publish."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Partial updates use PartialUpdatePresence.",
        "snippetTitle": "Publish presence",
        "snippet": "Presence->UpdatePresence(MoveTemp(UpdateParams));"
      },
      {
        "name": "GetCachedPresence",
        "signature": "TOnlineResult<FGetCachedPresence> GetCachedPresence(FGetCachedPresence::Params&& Params)",
        "summary": "Returns previously queried presence.",
        "params": [
          [
            "Params (FGetCachedPresence::Params&&)",
            "User whose cached presence to read."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "This fails if presence has not been queried.",
        "snippetTitle": "Read cached presence",
        "snippet": "auto Cached = Presence->GetCachedPresence(MoveTemp(CacheParams));"
      }
    ],
    "related": [
      "IOnlineServices",
      "ISocial",
      "ILobbies",
      "ISessions"
    ]
  },
  {
    "name": "UOnlineEngineInterface",
    "category": "Online Services v2, Matchmaking & Platform Subsystems",
    "categoryId": "wave10-online-services-v2",
    "accent": "blue",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Net/OnlineEngineInterface.h",
    "kind": "UObject online engine bridge",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Engine bridge that lets runtime networking code reach online services for login state, sessions, and voice.",
    "overview": "UOnlineEngineInterface is the engine-side UObject used by networking code to reach online services without depending directly on one online plugin. It can check login state and help with sessions and voice. Online plugins provide the implementation.",
    "whenToUse": "Use UOnlineEngineInterface when engine or gameplay code needs online helpers through the engine bridge. Use IOnlineServices for direct Online Services v2 calls.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "Get",
        "signature": "static UOnlineEngineInterface* Get()",
        "summary": "Returns the online engine interface.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "A default implementation may be present when no online plugin is active.",
        "snippetTitle": "Get the engine online bridge",
        "snippet": "#include \"Net/OnlineEngineInterface.h\"\n\nUOnlineEngineInterface* Online = UOnlineEngineInterface::Get();"
      },
      {
        "name": "IsLoggedIn",
        "signature": "virtual bool IsLoggedIn(UWorld* World, int32 LocalUserNum)",
        "summary": "Returns whether a local user is logged in to the online service.",
        "params": [
          [
            "World (UWorld*)",
            "World context."
          ],
          [
            "LocalUserNum (int32)",
            "Local user index."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "The result depends on the active online implementation.",
        "snippetTitle": "Check online login",
        "snippet": "if (Online && Online->IsLoggedIn(GetWorld(), 0))\n{\n    // Local user 0 is logged in.\n}"
      }
    ],
    "related": [
      "IOnlineServices",
      "FUniqueNetIdRepl",
      "AGameSession",
      "UNetDriver"
    ]
  },
  {
    "name": "FOnlineSessionSettings",
    "category": "Online Services v2, Matchmaking & Platform Subsystems",
    "categoryId": "wave10-online-services-v2",
    "accent": "blue",
    "module": "OnlineSubsystem",
    "buildCs": "OnlineSubsystem",
    "include": "OnlineSessionSettings.h",
    "kind": "Plain C++ Online Subsystem session settings",
    "inherits": [],
    "children": [],
    "oneLiner": "Settings for an Online Subsystem session, including public slots, LAN, presence, invites, and custom settings.",
    "overview": "FOnlineSessionSettings belongs to the older Online Subsystem, not Online Services v2. It describes how a session is advertised: public and private connections, LAN, invites, and presence. Custom key/value settings are stored with Set and read with Get. It is included because session configuration is part of matchmaking. The module is OnlineSubsystem.",
    "whenToUse": "Use FOnlineSessionSettings with the Online Subsystem session interface. For Online Services v2, session creation uses ISessions parameters instead.",
    "properties": [
      {
        "name": "NumPublicConnections",
        "type": "int32",
        "desc": "Number of public player slots."
      },
      {
        "name": "NumPrivateConnections",
        "type": "int32",
        "desc": "Number of private player slots."
      },
      {
        "name": "bShouldAdvertise",
        "type": "bool",
        "desc": "Whether the session is advertised."
      },
      {
        "name": "bIsLANMatch",
        "type": "bool",
        "desc": "Whether this is a LAN match."
      },
      {
        "name": "bAllowInvites",
        "type": "bool",
        "desc": "Whether invites are allowed."
      },
      {
        "name": "bUsesPresence",
        "type": "bool",
        "desc": "Whether the session uses presence."
      },
      {
        "name": "bAllowJoinInProgress",
        "type": "bool",
        "desc": "Whether players can join after the match starts."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "Set",
        "signature": "void Set(FName Key, const ValueType& Value, EOnlineDataAdvertisementType::Type InType)",
        "summary": "Sets a custom session setting.",
        "params": [
          [
            "Key (FName)",
            "Setting name."
          ],
          [
            "Value (const ValueType&)",
            "Setting value."
          ],
          [
            "InType (EOnlineDataAdvertisementType::Type)",
            "How the setting is advertised."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Custom settings are separate from the built-in flags.",
        "snippetTitle": "Advertise a map name",
        "snippet": "#include \"OnlineSessionSettings.h\"\n\nFOnlineSessionSettings Settings;\nSettings.NumPublicConnections = 4;\nSettings.bShouldAdvertise = true;\nSettings.Set(FName(TEXT(\"MAPNAME\")), FString(TEXT(\"Arena\")), EOnlineDataAdvertisementType::ViaOnlineService);"
      },
      {
        "name": "Get",
        "signature": "bool Get(FName Key, ValueType& Value) const",
        "summary": "Reads a custom session setting.",
        "params": [
          [
            "Key (FName)",
            "Setting name."
          ],
          [
            "Value (ValueType&)",
            "Receives the value."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Returns false if the key is missing or the type does not match.",
        "snippetTitle": "Read a custom setting",
        "snippet": "FString MapName;\nif (Settings.Get(FName(TEXT(\"MAPNAME\")), MapName))\n{\n    // Use MapName.\n}"
      }
    ],
    "related": [
      "ISessions",
      "IOnlineServices",
      "AGameSession",
      "UOnlineEngineInterface"
    ]
  }
];
