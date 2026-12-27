// Wave 5 — HTTP, JSON, WebSockets & File I/O (8 classes)
export const HTTP_JSON_IO = [
  {
    "name": "IHttpRequest",
    "category": "HTTP, JSON, WebSockets & File I/O",
    "categoryId": "http-json-io",
    "accent": "cyan",
    "module": "HTTP",
    "buildCs": "HTTP",
    "include": "Interfaces/IHttpRequest.h",
    "kind": "C++ Interface",
    "inherits": [
      "IHttpBase"
    ],
    "children": [],
    "oneLiner": "Asynchronous HTTP/HTTPS request interface for calling REST APIs, telemetry endpoints, leaderboards, and backend game services.",
    "overview": "IHttpRequest represents an outbound HTTP call created via FHttpModule::Get().CreateRequest(). You configure the URL, HTTP verb (GET, POST, PUT, DELETE), headers, and JSON body, bind an OnProcessRequestComplete() delegate, and call ProcessRequest()—Unreal executes the network I/O asynchronously off the game thread and invokes your callback safely on the game thread.",
    "whenToUse": "Use IHttpRequest whenever your game needs to talk to REST web services, backend auth/save APIs, remote config servers, or webhooks.",
    "properties": [],
    "lifecycle": [
      {
        "name": "OnProcessRequestComplete()",
        "desc": "Delegate invoked on the game thread when the response arrives or the request times out."
      }
    ],
    "functions": [
      {
        "name": "SetURL",
        "signature": "virtual void SetURL(const FString& URL) = 0",
        "summary": "Sets the destination HTTP or HTTPS endpoint URL for the request.",
        "params": [
          [
            "URL",
            "Full URL including scheme (https://...) and optional query parameters."
          ]
        ],
        "blueprint": "N/A (C++ HTTP module)",
        "gotcha": "Always URL-encode user-supplied query values using FGenericPlatformHttp::UrlEncode() before appending them to the URL.",
        "snippetTitle": "Configure and dispatch a JSON POST request to a backend API",
        "snippet": "TSharedRef<IHttpRequest, ESPMode::ThreadSafe> Req = FHttpModule::Get().CreateRequest();\nReq->SetURL(TEXT(\"https://api.example.com/v1/scores\"));\nReq->SetVerb(TEXT(\"POST\"));\nReq->SetHeader(TEXT(\"Content-Type\"), TEXT(\"application/json\"));\nReq->SetContentAsString(TEXT(\"{\"score\":4200}\"));\nReq->OnProcessRequestComplete().BindUObject(this, &UMyBackendSubsystem::OnScorePosted);\nReq->ProcessRequest();"
      },
      {
        "name": "SetHeader",
        "signature": "virtual void SetHeader(const FString& HeaderName, const FString& HeaderValue) = 0",
        "summary": "Adds or replaces an HTTP request header such as Authorization, Content-Type, or Accept.",
        "params": [
          [
            "HeaderName",
            "HTTP header key (e.g., 'Authorization')."
          ],
          [
            "HeaderValue",
            "Header value string."
          ]
        ],
        "blueprint": "N/A (C++ HTTP module)",
        "gotcha": "Never embed long-lived secret API keys directly in shipped client binaries—use short-lived player session tokens.",
        "snippetTitle": "Attach a bearer token and JSON accept header",
        "snippet": "Req->SetHeader(TEXT(\"Authorization\"), FString::Printf(TEXT(\"Bearer %s\"), *SessionToken));\nReq->SetHeader(TEXT(\"Accept\"), TEXT(\"application/json\"));"
      },
      {
        "name": "ProcessRequest",
        "signature": "virtual bool ProcessRequest() = 0",
        "summary": "Queues the HTTP request for asynchronous execution and returns true if dispatch succeeded.",
        "params": [],
        "blueprint": "N/A (C++ HTTP module)",
        "gotcha": "Never bind a raw pointer lambda without a TWeakObjectPtr guard—if the owning UObject is destroyed before the response arrives, dereferencing this crashes.",
        "snippetTitle": "Safely capture a weak UObject pointer in an async HTTP callback",
        "snippet": "TWeakObjectPtr<UMyBackendSubsystem> WeakThis(this);\nReq->OnProcessRequestComplete().BindLambda([WeakThis](FHttpRequestPtr Request, FHttpResponsePtr Response, bool bConnected)\n{\n    if (!WeakThis.IsValid() || !bConnected || !Response.IsValid()) return;\n    WeakThis->HandleLeaderboardJson(Response->GetContentAsString());\n});\nReq->ProcessRequest();"
      },
      {
        "name": "CancelRequest",
        "signature": "virtual void CancelRequest() = 0",
        "summary": "Aborts an in-flight HTTP request if it has not already completed.",
        "params": [],
        "blueprint": "N/A (C++ HTTP module)",
        "gotcha": "Keep a TSharedPtr<IHttpRequest> member if you want to cancel stale polling requests when leaving a menu or shutting down.",
        "snippetTitle": "Cancel a pending request during subsystem teardown",
        "snippet": "if (ActiveRequest.IsValid())\n{\n    ActiveRequest->OnProcessRequestComplete().Unbind();\n    ActiveRequest->CancelRequest();\n    ActiveRequest.Reset();\n}"
      }
    ]
  },
  {
    "name": "IHttpResponse",
    "category": "HTTP, JSON, WebSockets & File I/O",
    "categoryId": "http-json-io",
    "accent": "cyan",
    "module": "HTTP",
    "buildCs": "HTTP",
    "include": "Interfaces/IHttpResponse.h",
    "kind": "C++ Interface",
    "inherits": [
      "IHttpBase"
    ],
    "children": [],
    "oneLiner": "Completed HTTP response interface delivering status codes, response headers, UTF-8 body text, and raw binary payloads.",
    "overview": "IHttpResponse is passed as a FHttpResponsePtr (TSharedPtr<IHttpResponse, ESPMode::ThreadSafe>) to your OnProcessRequestComplete callback. It gives you the HTTP status code (200, 404, 500), headers, and either a decoded FString for JSON/text APIs or a raw TArray<uint8> byte buffer for downloading images, saves, or patches.",
    "whenToUse": "Use IHttpResponse inside your HTTP completion delegate to validate status codes and read JSON or binary server responses.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetResponseCode",
        "signature": "virtual int32 GetResponseCode() const = 0",
        "summary": "Returns the numeric HTTP status code (e.g., 200 OK, 201 Created, 401 Unauthorized, 503 Service Unavailable).",
        "params": [],
        "blueprint": "N/A (C++ HTTP module)",
        "gotcha": "bConnectedSuccessfully can be true even for HTTP 404 or 500 errors! Always check EHttpResponseCodes::IsOk(Response->GetResponseCode()).",
        "snippetTitle": "Check both connection success and HTTP 2xx status code",
        "snippet": "void UMyBackendSubsystem::OnResponse(FHttpRequestPtr Req, FHttpResponsePtr Resp, bool bConnected)\n{\n    if (!bConnected || !Resp.IsValid() || !EHttpResponseCodes::IsOk(Resp->GetResponseCode()))\n    {\n        UE_LOG(LogTemp, Warning, TEXT(\"HTTP error: code=%d\"), Resp.IsValid() ? Resp->GetResponseCode() : -1);\n        return;\n    }\n    ParsePayload(Resp->GetContentAsString());\n}"
      },
      {
        "name": "GetContentAsString",
        "signature": "virtual FString GetContentAsString() const = 0",
        "summary": "Decodes the UTF-8 response body into an Unreal FString ready for JSON parsing.",
        "params": [],
        "blueprint": "N/A (C++ HTTP module)",
        "gotcha": "Only call GetContentAsString() for text/JSON payloads; for binary files (PNG, zip, pak), use GetContent() instead.",
        "snippetTitle": "Read a JSON string from an HTTP response",
        "snippet": "const FString JsonBody = Resp->GetContentAsString();\nUE_LOG(LogTemp, Verbose, TEXT(\"Server returned %d chars\"), JsonBody.Len());"
      },
      {
        "name": "GetContent",
        "signature": "virtual const TArray<uint8>& GetContent() const = 0",
        "summary": "Returns the raw byte buffer of the response payload without UTF-8 conversion.",
        "params": [],
        "blueprint": "N/A (C++ HTTP module)",
        "gotcha": "Ideal for downloading avatars, dynamic textures (via IImageWrapper), or binary save blobs.",
        "snippetTitle": "Save a downloaded binary image directly to the local cache",
        "snippet": "const TArray<uint8>& Bytes = Resp->GetContent();\nFFileHelper::SaveArrayToFile(Bytes, *(FPaths::ProjectSavedDir() / TEXT(\"Cache/Avatar.png\")));"
      },
      {
        "name": "GetHeader",
        "signature": "virtual FString GetHeader(const FString& HeaderName) const = 0",
        "summary": "Retrieves the value of a specific HTTP response header (case-insensitive), or an empty string if absent.",
        "params": [
          [
            "HeaderName",
            "Name of the response header (e.g., 'ETag', 'Retry-After')."
          ]
        ],
        "blueprint": "N/A (C++ HTTP module)",
        "gotcha": "Check !Value.IsEmpty() before parsing numeric headers like Retry-After or Content-Length.",
        "snippetTitle": "Read an ETag header for client-side response caching",
        "snippet": "const FString ETag = Resp->GetHeader(TEXT(\"ETag\"));\nif (!ETag.IsEmpty())\n{\n    CachedETag = ETag;\n}"
      }
    ]
  },
  {
    "name": "FJsonObject",
    "category": "HTTP, JSON, WebSockets & File I/O",
    "categoryId": "http-json-io",
    "accent": "cyan",
    "module": "Json",
    "buildCs": "Json",
    "include": "Dom/JsonObject.h",
    "kind": "C++ class",
    "inherits": [],
    "children": [],
    "oneLiner": "In-memory JSON key-value document node for reading, building, and serializing dynamic JSON payloads in C++.",
    "overview": "FJsonObject represents a JSON object ({ ... }) in Unreal's Json DOM module. Paired with FJsonSerializer and TJsonReaderFactory / TJsonWriterFactory, it lets you safely inspect dynamic REST payloads, read modding/config files, and build outbound JSON bodies without rigid compile-time structs.",
    "whenToUse": "Use FJsonObject when parsing arbitrary or nested JSON APIs; use FJsonObjectConverter when mapping JSON directly into reflected USTRUCTs.",
    "properties": [
      {
        "name": "Values",
        "type": "TMap<FString, TSharedPtr<FJsonValue>>",
        "desc": "Map of field names to typed JSON values (string, number, bool, array, or nested object)."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "TryGetStringField",
        "signature": "bool TryGetStringField(FStringView FieldName, FString& OutString) const",
        "summary": "Safely reads a string field if it exists and is convertible to string, returning false without asserting if missing.",
        "params": [
          [
            "FieldName",
            "JSON property key to look up."
          ],
          [
            "OutString",
            "Receives the parsed string value when true is returned."
          ]
        ],
        "blueprint": "N/A (C++ Json module)",
        "gotcha": "Prefer TryGet*Field over Get*Field on untrusted network JSON—GetStringField logs warnings/errors when a key is missing.",
        "snippetTitle": "Deserialize an HTTP JSON response and safely read fields",
        "snippet": "TSharedPtr<FJsonObject> Root;\nTSharedRef<TJsonReader<>> Reader = TJsonReaderFactory<>::Create(JsonString);\nif (FJsonSerializer::Deserialize(Reader, Root) && Root.IsValid())\n{\n    FString PlayerName;\n    int32 Rank = 0;\n    Root->TryGetStringField(TEXT(\"name\"), PlayerName);\n    Root->TryGetNumberField(TEXT(\"rank\"), Rank);\n}"
      },
      {
        "name": "SetStringField",
        "signature": "void SetStringField(FString&& FieldName, FString&& StringValue)",
        "summary": "Assigns or overwrites a string property on the JSON object.",
        "params": [
          [
            "FieldName",
            "JSON key name."
          ],
          [
            "StringValue",
            "String value to store."
          ]
        ],
        "blueprint": "N/A (C++ Json module)",
        "gotcha": "Pair with SetNumberField, SetBoolField, and SetArrayField to construct outbound payloads before calling FJsonSerializer::Serialize.",
        "snippetTitle": "Build and serialize a JSON telemetry payload",
        "snippet": "TSharedRef<FJsonObject> Payload = MakeShared<FJsonObject>();\nPayload->SetStringField(TEXT(\"event\"), TEXT(\"boss_defeated\"));\nPayload->SetNumberField(TEXT(\"durationSec\"), 142.5);\nFString OutJson;\nTSharedRef<TJsonWriter<>> Writer = TJsonWriterFactory<>::Create(&OutJson);\nFJsonSerializer::Serialize(Payload, Writer);"
      },
      {
        "name": "TryGetArrayField",
        "signature": "bool TryGetArrayField(FStringView FieldName, const TArray<TSharedPtr<FJsonValue>>*& OutArray) const",
        "summary": "Retrieves a pointer to a JSON array field so you can iterate over nested items or objects.",
        "params": [
          [
            "FieldName",
            "JSON array property name."
          ],
          [
            "OutArray",
            "Pointer set to the underlying array of FJsonValue pointers."
          ]
        ],
        "blueprint": "N/A (C++ Json module)",
        "gotcha": "Always check both the return value and that each element's AsObject() is valid before reading nested properties.",
        "snippetTitle": "Iterate an array of inventory items in a JSON response",
        "snippet": "const TArray<TSharedPtr<FJsonValue>>* Items = nullptr;\nif (Root->TryGetArrayField(TEXT(\"items\"), Items))\n{\n    for (const TSharedPtr<FJsonValue>& Val : *Items)\n    {\n        if (const TSharedPtr<FJsonObject>* ItemObj = nullptr; Val->TryGetObject(ItemObj))\n        {\n            FString Id;\n            (*ItemObj)->TryGetStringField(TEXT(\"id\"), Id);\n        }\n    }\n}"
      },
      {
        "name": "HasTypedField",
        "signature": "template<EJson JsonType> bool HasTypedField(FStringView FieldName) const",
        "summary": "Checks whether a field exists AND matches a specific JSON value type (String, Number, Boolean, Array, Object).",
        "params": [
          [
            "FieldName",
            "JSON property key to check."
          ]
        ],
        "blueprint": "N/A (C++ Json module)",
        "gotcha": "Useful when an API can return either null or an object for an optional section.",
        "snippetTitle": "Guard optional nested profile data before reading",
        "snippet": "if (Root->HasTypedField<EJson::Object>(TEXT(\"profile\")))\n{\n    TSharedPtr<FJsonObject> Profile = Root->GetObjectField(TEXT(\"profile\"));\n}"
      }
    ]
  },
  {
    "name": "FJsonObjectConverter",
    "category": "HTTP, JSON, WebSockets & File I/O",
    "categoryId": "http-json-io",
    "accent": "cyan",
    "module": "JsonUtilities",
    "buildCs": "JsonUtilities",
    "include": "JsonObjectConverter.h",
    "kind": "C++ class",
    "inherits": [],
    "children": [],
    "oneLiner": "Zero-boilerplate reflection bridge that automatically converts any Unreal USTRUCT to and from JSON strings.",
    "overview": "FJsonObjectConverter uses Unreal's UPROPERTY reflection system to serialize and deserialize entire USTRUCT hierarchies (including nested structs, TArrays, TMaps, enums, and FNames) in a single function call—eliminating hundreds of lines of manual FJsonObject boilerplate.",
    "whenToUse": "Use FJsonObjectConverter whenever your JSON schema maps cleanly to C++ USTRUCTs (save configs, REST DTOs, dialogue tables, or tool exports).",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "UStructToJsonObjectString",
        "signature": "template<typename InStructType> static bool UStructToJsonObjectString(const InStructType& InStruct, FString& OutJsonString, int64 CheckFlags = 0, int64 SkipFlags = 0, int32 Indent = 0, const CustomExportCallback* ExportCb = nullptr, bool bPrettyPrint = true)",
        "summary": "Serializes any reflected USTRUCT directly into a formatted or compact JSON string.",
        "params": [
          [
            "InStruct",
            "The USTRUCT instance to serialize."
          ],
          [
            "OutJsonString",
            "Receives the resulting JSON text."
          ],
          [
            "bPrettyPrint",
            "True for human-readable indentation, false for compact wire JSON."
          ]
        ],
        "blueprint": "N/A (C++ JsonUtilities module)",
        "gotcha": "Only members marked with UPROPERTY() are serialized; plain C++ struct fields without UPROPERTY() are silently skipped.",
        "snippetTitle": "Serialize a player loadout USTRUCT to JSON in one line",
        "snippet": "FPlayerLoadoutDTO Loadout;\nLoadout.PrimaryWeapon = TEXT(\"Rifle_MK2\");\nLoadout.AmmoCount = 90;\n\nFString JsonOut;\nFJsonObjectConverter::UStructToJsonObjectString(Loadout, JsonOut, 0, 0, 0, nullptr, false);"
      },
      {
        "name": "JsonObjectStringToUStruct",
        "signature": "template<typename OutStructType> static bool JsonObjectStringToUStruct(const FString& JsonString, OutStructType* OutStruct, int64 CheckFlags = 0, int64 SkipFlags = 0, const bool bStrictMode = false, FText* OutFailReason = nullptr)",
        "summary": "Parses a JSON string directly into a reflected USTRUCT instance.",
        "params": [
          [
            "JsonString",
            "Input JSON text."
          ],
          [
            "OutStruct",
            "Pointer to the destination USTRUCT to populate."
          ],
          [
            "bStrictMode",
            "If true, fails when unknown keys or type mismatches appear."
          ]
        ],
        "blueprint": "N/A (C++ JsonUtilities module)",
        "gotcha": "Field name matching is case-insensitive (camelCase JSON keys like 'ammoCount' automatically bind to PascalCase 'AmmoCount' UPROPERTYs).",
        "snippetTitle": "Deserialize a REST API JSON body straight into a USTRUCT",
        "snippet": "FPlayerLoadoutDTO ParsedLoadout;\nif (FJsonObjectConverter::JsonObjectStringToUStruct(ResponseJson, &ParsedLoadout))\n{\n    ApplyLoadout(ParsedLoadout);\n}"
      },
      {
        "name": "JsonArrayStringToUStruct",
        "signature": "template<typename OutStructType> static bool JsonArrayStringToUStruct(const FString& JsonString, TArray<OutStructType>* OutStructArray, int64 CheckFlags = 0, int64 SkipFlags = 0, const bool bStrictMode = false)",
        "summary": "Parses a top-level JSON array ([ {...}, {...} ]) directly into a TArray of reflected USTRUCTs.",
        "params": [
          [
            "JsonString",
            "JSON text starting with '['."
          ],
          [
            "OutStructArray",
            "Destination TArray populated with parsed structs."
          ]
        ],
        "blueprint": "N/A (C++ JsonUtilities module)",
        "gotcha": "Top-level JSON arrays fail in JsonObjectStringToUStruct; use JsonArrayStringToUStruct for list endpoints.",
        "snippetTitle": "Parse a leaderboard JSON array into a TArray<FLeaderboardRow>",
        "snippet": "TArray<FLeaderboardRow> Rows;\nif (FJsonObjectConverter::JsonArrayStringToUStruct(LeaderboardJson, &Rows))\n{\n    UpdateLeaderboardUI(Rows);\n}"
      },
      {
        "name": "UStructToJsonObject",
        "signature": "template<typename InStructType> static TSharedPtr<FJsonObject> UStructToJsonObject(const InStructType& InStruct, int64 CheckFlags = 0, int64 SkipFlags = 0)",
        "summary": "Converts a USTRUCT into a mutable FJsonObject DOM node so you can inject extra dynamic fields before serializing.",
        "params": [
          [
            "InStruct",
            "Reflected USTRUCT instance to convert."
          ]
        ],
        "blueprint": "N/A (C++ JsonUtilities module)",
        "gotcha": "Great when an API expects a wrapper envelope around your struct without needing a separate wrapper USTRUCT.",
        "snippetTitle": "Convert a USTRUCT to FJsonObject and append a timestamp field",
        "snippet": "if (TSharedPtr<FJsonObject> Obj = FJsonObjectConverter::UStructToJsonObject(Loadout))\n{\n    Obj->SetStringField(TEXT(\"clientVersion\"), TEXT(\"1.4.2\"));\n}"
      }
    ]
  },
  {
    "name": "IWebSocket",
    "category": "HTTP, JSON, WebSockets & File I/O",
    "categoryId": "http-json-io",
    "accent": "cyan",
    "module": "WebSockets",
    "buildCs": "WebSockets",
    "include": "IWebSocket.h",
    "kind": "C++ Interface",
    "inherits": [],
    "children": [],
    "oneLiner": "Full-duplex WebSocket client interface for real-time chat, matchmaking lobbies, live-ops push events, and external tool bridges.",
    "overview": "IWebSocket provides persistent ws:// and wss:// connections created via FWebSocketsModule::Get().CreateWebSocket(). It exposes event delegates for connection lifecycle, UTF-8 text messages, and binary frames, letting your game receive instant server pushes without HTTP polling.",
    "whenToUse": "Use IWebSocket for real-time bidirectional services like lobby chat, party presence, live telemetry, or local AI/tool bridges (not for high-frequency gameplay replication—use UE's net driver for that).",
    "properties": [],
    "lifecycle": [
      {
        "name": "OnConnected()",
        "desc": "Fires when the WebSocket handshake succeeds."
      },
      {
        "name": "OnMessage()",
        "desc": "Fires on the game thread whenever a complete UTF-8 text frame arrives."
      },
      {
        "name": "OnClosed()",
        "desc": "Fires with status code and reason when the connection closes."
      }
    ],
    "functions": [
      {
        "name": "Connect",
        "signature": "virtual void Connect() = 0",
        "summary": "Initiates the asynchronous WebSocket handshake with the remote server.",
        "params": [],
        "blueprint": "N/A (C++ WebSockets module)",
        "gotcha": "Bind OnConnected, OnConnectionError, OnMessage, and OnClosed BEFORE calling Connect(), and ensure FModuleManager::LoadModuleChecked<FWebSocketsModule>(\"WebSockets\") has loaded.",
        "snippetTitle": "Open a WSS connection and listen for real-time lobby messages",
        "snippet": "FModuleManager::Get().LoadModuleChecked<FWebSocketsModule>(TEXT(\"WebSockets\"));\nSocket = FWebSocketsModule::Get().CreateWebSocket(TEXT(\"wss://lobby.example.com/ws\"), TEXT(\"wss\"));\n\nSocket->OnConnected().AddLambda([]() { UE_LOG(LogTemp, Log, TEXT(\"WebSocket connected\")); });\nSocket->OnMessage().AddUObject(this, &ULobbySubsystem::HandleSocketMessage);\nSocket->Connect();"
      },
      {
        "name": "Send",
        "signature": "virtual void Send(const FString& Data) = 0",
        "summary": "Sends a UTF-8 text frame (typically a JSON command) over the open WebSocket connection.",
        "params": [
          [
            "Data",
            "UTF-8 string message to transmit."
          ]
        ],
        "blueprint": "N/A (C++ WebSockets module)",
        "gotcha": "Always verify Socket.IsValid() && Socket->IsConnected() before calling Send(); calling Send before OnConnected drops or fails the message.",
        "snippetTitle": "Send a JSON chat message over an active WebSocket",
        "snippet": "if (Socket.IsValid() && Socket->IsConnected())\n{\n    Socket->Send(TEXT(\"{\"type\":\"chat\",\"text\":\"Ready up!\"}\"));\n}"
      },
      {
        "name": "IsConnected",
        "signature": "virtual bool IsConnected() = 0",
        "summary": "Returns true if the WebSocket handshake has completed and the connection is currently open.",
        "params": [],
        "blueprint": "N/A (C++ WebSockets module)",
        "gotcha": "Use IsConnected() to guard heartbeat timers and reconnect backoff loops.",
        "snippetTitle": "Guard a periodic keepalive ping",
        "snippet": "if (Socket.IsValid() && Socket->IsConnected())\n{\n    Socket->Send(TEXT(\"{\"type\":\"ping\"}\"));\n}"
      },
      {
        "name": "Close",
        "signature": "virtual void Close(int32 Code = 1000, const FString& Reason = FString()) = 0",
        "summary": "Gracefully closes the WebSocket connection with an RFC 6455 close code (1000 = normal closure).",
        "params": [
          [
            "Code",
            "WebSocket close status code (default 1000)."
          ],
          [
            "Reason",
            "Optional human-readable disconnect reason."
          ]
        ],
        "blueprint": "N/A (C++ WebSockets module)",
        "gotcha": "Always close and reset your TSharedPtr<IWebSocket> in Deinitialize() or EndPlay() so callbacks never fire after PIE ends.",
        "snippetTitle": "Cleanly close the WebSocket during subsystem shutdown",
        "snippet": "if (Socket.IsValid())\n{\n    Socket->Close(1000, TEXT(\"Client shutting down\"));\n    Socket.Reset();\n}"
      }
    ]
  },
  {
    "name": "FFileHelper",
    "category": "HTTP, JSON, WebSockets & File I/O",
    "categoryId": "http-json-io",
    "accent": "cyan",
    "module": "Core",
    "buildCs": "Core",
    "include": "Misc/FileHelper.h",
    "kind": "C++ struct",
    "inherits": [],
    "children": [],
    "oneLiner": "High-level static helper for reading and writing text files, line arrays, and raw binary byte buffers in one call.",
    "overview": "FFileHelper wraps Unreal's cross-platform IFileManager and IPlatformFile into simple one-line static functions for loading or saving strings, line lists, and byte arrays. It automatically handles UTF-8 / UTF-16 BOM detection and atomic temp-file writes when configured.",
    "whenToUse": "Use FFileHelper for reading/writing JSON files, CSV exports, mod scripts, debug dumps, or small binary caches; use USaveGame for standard player save slots.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "LoadFileToString",
        "signature": "static bool LoadFileToString(FString& Result, const TCHAR* Filename, EHashOptions VerifyFlags = EHashOptions::None, uint32 ReadFlags = 0)",
        "summary": "Reads an entire text file from disk into an FString with automatic encoding detection.",
        "params": [
          [
            "Result",
            "Output FString receiving the file contents."
          ],
          [
            "Filename",
            "Absolute or project-relative file path (combine with FPaths)."
          ]
        ],
        "blueprint": "N/A (C++ Core helper)",
        "gotcha": "In packaged builds, files inside Content/ are usually packed into .pak files—keep loose user-editable files under FPaths::ProjectSavedDir().",
        "snippetTitle": "Load a local JSON settings file from the Saved directory",
        "snippet": "const FString Path = FPaths::ProjectSavedDir() / TEXT(\"Config/CustomSettings.json\");\nFString FileText;\nif (FFileHelper::LoadFileToString(FileText, *Path))\n{\n    UE_LOG(LogTemp, Log, TEXT(\"Loaded %d chars from %s\"), FileText.Len(), *Path);\n}"
      },
      {
        "name": "SaveStringToFile",
        "signature": "static bool SaveStringToFile(FStringView String, const TCHAR* Filename, EEncodingOptions EncodingOptions = EEncodingOptions::AutoDetect, IFileManager* FileManager = &IFileManager::Get(), uint32 WriteFlags = 0)",
        "summary": "Writes an FString to disk, automatically creating missing parent directories.",
        "params": [
          [
            "String",
            "Text content to write."
          ],
          [
            "Filename",
            "Destination file path."
          ],
          [
            "EncodingOptions",
            "Pass EEncodingOptions::ForceUTF8WithoutBOM for clean JSON/web interoperability."
          ]
        ],
        "blueprint": "N/A (C++ Core helper)",
        "gotcha": "Default AutoDetect writes UTF-16 if the string contains any non-ASCII character! Pass ForceUTF8WithoutBOM when writing JSON or CSV files.",
        "snippetTitle": "Write clean UTF-8 JSON to disk without a BOM",
        "snippet": "const FString Path = FPaths::ProjectSavedDir() / TEXT(\"Exports/MatchSummary.json\");\nFFileHelper::SaveStringToFile(\n    JsonString,\n    *Path,\n    FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM);"
      },
      {
        "name": "LoadFileToArray",
        "signature": "static bool LoadFileToArray(TArray<uint8>& Result, const TCHAR* Filename, uint32 Flags = 0)",
        "summary": "Loads a binary file directly into a TArray<uint8> byte buffer.",
        "params": [
          [
            "Result",
            "Output byte array."
          ],
          [
            "Filename",
            "Path to the binary file."
          ]
        ],
        "blueprint": "N/A (C++ Core helper)",
        "gotcha": "Avoid loading multi-hundred-megabyte files on the game thread—dispatch large binary reads onto an async task.",
        "snippetTitle": "Read a binary screenshot or custom voxel file into memory",
        "snippet": "TArray<uint8> RawBytes;\nif (FFileHelper::LoadFileToArray(RawBytes, *FilePath))\n{\n    UE_LOG(LogTemp, Log, TEXT(\"Read %d bytes\"), RawBytes.Num());\n}"
      },
      {
        "name": "SaveArrayToFile",
        "signature": "static bool SaveArrayToFile(TArrayView<const uint8> Array, const TCHAR* Filename, IFileManager* FileManager = &IFileManager::Get(), uint32 WriteFlags = 0)",
        "summary": "Writes a raw byte buffer to disk cleanly across Windows, macOS, Linux, and consoles.",
        "params": [
          [
            "Array",
            "Byte view or TArray<uint8> to save."
          ],
          [
            "Filename",
            "Destination file path."
          ]
        ],
        "blueprint": "N/A (C++ Core helper)",
        "gotcha": "Check the bool return value—disk-full or read-only directory errors return false rather than throwing exceptions.",
        "snippetTitle": "Save a compressed binary blob to the Saved folder",
        "snippet": "const FString OutPath = FPaths::ProjectSavedDir() / TEXT(\"Cache/Chunk_0_0.bin\");\nif (!FFileHelper::SaveArrayToFile(CompressedBytes, *OutPath))\n{\n    UE_LOG(LogTemp, Error, TEXT(\"Failed writing %s\"), *OutPath);\n}"
      }
    ]
  },
  {
    "name": "FPaths",
    "category": "HTTP, JSON, WebSockets & File I/O",
    "categoryId": "http-json-io",
    "accent": "cyan",
    "module": "Core",
    "buildCs": "Core",
    "include": "Misc/Paths.h",
    "kind": "C++ class",
    "inherits": [],
    "children": [],
    "oneLiner": "Cross-platform path builder and directory resolver for Project, Saved, Content, Config, and Plugin folders.",
    "overview": "FPaths provides static methods for resolving Unreal's standard directories (ProjectDir, ProjectContentDir, ProjectSavedDir, ProjectConfigDir) and safely joining, normalizing, and inspecting file paths across Windows, Linux, macOS, and consoles—eliminating hardcoded slashes and drive letters.",
    "whenToUse": "Use FPaths whenever constructing file paths for FFileHelper, config files, screenshots, logs, or editor utilities.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "ProjectSavedDir",
        "signature": "static FString ProjectSavedDir()",
        "summary": "Returns the writable Saved/ directory for logs, screenshots, user configs, and local caches.",
        "params": [],
        "blueprint": "Project Saved Dir (UBlueprintPathsLibrary)",
        "gotcha": "Always write runtime user data under ProjectSavedDir() (or ProjectUserDir()), never inside ProjectContentDir() which is read-only in packaged builds.",
        "snippetTitle": "Build a writable path inside the project's Saved directory",
        "snippet": "const FString SavePath = FPaths::Combine(FPaths::ProjectSavedDir(), TEXT(\"Replays\"), TEXT(\"LastMatch.json\"));"
      },
      {
        "name": "Combine",
        "signature": "template<typename... PathTypes> static FString Combine(PathTypes&&... InPaths)",
        "summary": "Joins any number of path segments with normalized forward slashes, preventing duplicate or missing separators.",
        "params": [
          [
            "InPaths",
            "Two or more path segments (FString or TCHAR*)."
          ]
        ],
        "blueprint": "Combine (UBlueprintPathsLibrary)",
        "gotcha": "Prefer FPaths::Combine(...) or the / operator on FString over manual string concatenation with \\.",
        "snippetTitle": "Safely join nested folder segments across platforms",
        "snippet": "const FString FullPath = FPaths::Combine(FPaths::ProjectContentDir(), TEXT(\"Data\"), TEXT(\"Items.csv\"));"
      },
      {
        "name": "FileExists",
        "signature": "static bool FileExists(const FString& InPath)",
        "summary": "Returns true if a file exists at the specified path on disk or in mounted pak files.",
        "params": [
          [
            "InPath",
            "File path to test."
          ]
        ],
        "blueprint": "File Exists (UBlueprintPathsLibrary)",
        "gotcha": "Avoid calling FileExists in tight per-frame loops; disk stat calls can hitch frame pacing.",
        "snippetTitle": "Check for an optional user override config before loading",
        "snippet": "const FString OverridePath = FPaths::Combine(FPaths::ProjectSavedDir(), TEXT(\"Config/Override.json\"));\nif (FPaths::FileExists(OverridePath))\n{\n    LoadOverrideFile(OverridePath);\n}"
      },
      {
        "name": "ConvertRelativePathToFull",
        "signature": "static FString ConvertRelativePathToFull(const FString& InPath)",
        "summary": "Expands a relative Unreal path (like ../../../MyGame/Saved/...) into a clean absolute filesystem path.",
        "params": [
          [
            "InPath",
            "Relative or partially normalized path."
          ]
        ],
        "blueprint": "Convert Relative Path to Full",
        "gotcha": "Essential when passing Unreal file paths to external OS processes, Python scripts, or third-party C++ libraries.",
        "snippetTitle": "Resolve an absolute path for logging or external tools",
        "snippet": "const FString AbsSaved = FPaths::ConvertRelativePathToFull(FPaths::ProjectSavedDir());\nUE_LOG(LogTemp, Log, TEXT(\"Saved folder: %s\"), *AbsSaved);"
      }
    ]
  },
  {
    "name": "FConfigCacheIni",
    "category": "HTTP, JSON, WebSockets & File I/O",
    "categoryId": "http-json-io",
    "accent": "cyan",
    "module": "Core",
    "buildCs": "Core",
    "include": "Misc/ConfigCacheIni.h",
    "kind": "C++ class",
    "inherits": [],
    "children": [],
    "oneLiner": "Engine configuration manager (GConfig) for reading and writing DefaultGame.ini, GameUserSettings.ini, and custom .ini hierarchies.",
    "overview": "FConfigCacheIni is the backing class behind Unreal's global GConfig pointer. It merges layered .ini files (Base -> Default -> Platform -> Saved/User) and lets you read or persist key-value settings across Engine, Game, Input, and custom configuration files.",
    "whenToUse": "Use GConfig (FConfigCacheIni) to read project .ini settings or persist lightweight key-value configuration outside of UCLASS(Config=...) properties.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetString",
        "signature": "bool GetString(const TCHAR* Section, const TCHAR* Key, FString& Value, const FString& Filename)",
        "summary": "Reads a string value from a section and key inside a loaded .ini hierarchy (such as GGameIni or GEngineIni).",
        "params": [
          [
            "Section",
            "INI section header without brackets (e.g., /Script/MyGame.MySettings)."
          ],
          [
            "Key",
            "Key name inside the section."
          ],
          [
            "Value",
            "Output FString populated if found."
          ],
          [
            "Filename",
            "Target ini constant like GGameIni, GEngineIni, or GGameUserSettingsIni."
          ]
        ],
        "blueprint": "N/A (C++ Core config)",
        "gotcha": "Always verify GConfig != nullptr during very early startup, and pass the global GGameIni / GEngineIni constants rather than raw filenames.",
        "snippetTitle": "Read a backend API URL from DefaultGame.ini",
        "snippet": "FString ApiBaseUrl = TEXT(\"https://fallback.example.com\");\nif (GConfig)\n{\n    GConfig->GetString(TEXT(\"/Script/MyGame.BackendSettings\"), TEXT(\"ApiBaseUrl\"), ApiBaseUrl, GGameIni);\n}"
      },
      {
        "name": "SetString",
        "signature": "void SetString(const TCHAR* Section, const TCHAR* Key, const TCHAR* Value, const FString& Filename)",
        "summary": "Writes or updates a string value in the in-memory config cache for the specified .ini file.",
        "params": [
          [
            "Section",
            "INI section name."
          ],
          [
            "Key",
            "Key name."
          ],
          [
            "Value",
            "New string value."
          ],
          [
            "Filename",
            "Target ini file (typically GGameUserSettingsIni for runtime user prefs)."
          ]
        ],
        "blueprint": "N/A (C++ Core config)",
        "gotcha": "SetString only updates memory—you MUST call GConfig->Flush(false, Filename) to write changes to disk!",
        "snippetTitle": "Save a custom user preference to GameUserSettings.ini",
        "snippet": "if (GConfig)\n{\n    GConfig->SetString(TEXT(\"MyGame.Preferences\"), TEXT(\"LastServerRegion\"), TEXT(\"us-central\"), GGameUserSettingsIni);\n    GConfig->Flush(false, GGameUserSettingsIni);\n}"
      },
      {
        "name": "GetInt",
        "signature": "bool GetInt(const TCHAR* Section, const TCHAR* Key, int32& Value, const FString& Filename)",
        "summary": "Reads an integer setting from the specified .ini section and key.",
        "params": [
          [
            "Section",
            "INI section name."
          ],
          [
            "Key",
            "Key name."
          ],
          [
            "Value",
            "Output int32 value if present."
          ],
          [
            "Filename",
            "Target ini file constant."
          ]
        ],
        "blueprint": "N/A (C++ Core config)",
        "gotcha": "Initialize Value with your fallback default before calling GetInt so missing keys keep a safe value.",
        "snippetTitle": "Read a configurable max-ragdoll budget from Game.ini",
        "snippet": "int32 MaxRagdolls = 12;\nif (GConfig)\n{\n    GConfig->GetInt(TEXT(\"MyGame.Performance\"), TEXT(\"MaxActiveRagdolls\"), MaxRagdolls, GGameIni);\n}"
      },
      {
        "name": "Flush",
        "signature": "void Flush(bool bRemoveFromCache, const FString& Filename = TEXT(\"\"))",
        "summary": "Writes pending in-memory .ini edits to disk, optionally evicting the file from the cache.",
        "params": [
          [
            "bRemoveFromCache",
            "Pass false to keep the file cached after saving."
          ],
          [
            "Filename",
            "Specific ini file to flush, or empty string to flush all dirty files."
          ]
        ],
        "blueprint": "N/A (C++ Core config)",
        "gotcha": "Pass the specific Filename (like GGameUserSettingsIni) rather than flushing every ini file unnecessarily.",
        "snippetTitle": "Persist updated user settings immediately to disk",
        "snippet": "GConfig->Flush(false, GGameUserSettingsIni);"
      }
    ]
  }
];
