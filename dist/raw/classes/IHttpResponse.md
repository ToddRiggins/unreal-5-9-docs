# IHttpResponse — Unreal Engine 5.9 Class Reference

> Completed HTTP response interface delivering status codes, response headers, UTF-8 body text, and raw binary payloads.

- **Module:** `HTTP` (`PublicDependencyModuleNames.Add("HTTP");`)
- **Include:** `#include "Interfaces/IHttpResponse.h"`
- **Category:** HTTP, JSON, WebSockets & File I/O
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/IHttpResponse/

## Overview

IHttpResponse is passed as a FHttpResponsePtr (TSharedPtr<IHttpResponse, ESPMode::ThreadSafe>) to your OnProcessRequestComplete callback. It gives you the HTTP status code (200, 404, 500), headers, and either a decoded FString for JSON/text APIs or a raw TArray<uint8> byte buffer for downloading images, saves, or patches.

**When to use:** Use IHttpResponse inside your HTTP completion delegate to validate status codes and read JSON or binary server responses.

## Core Functions

### GetResponseCode

```cpp
virtual int32 GetResponseCode() const = 0
```

Returns the numeric HTTP status code (e.g., 200 OK, 201 Created, 401 Unauthorized, 503 Service Unavailable).

**Blueprint node:** N/A (C++ HTTP module)

**Gotcha:** bConnectedSuccessfully can be true even for HTTP 404 or 500 errors! Always check EHttpResponseCodes::IsOk(Response->GetResponseCode()).

```cpp
void UMyBackendSubsystem::OnResponse(FHttpRequestPtr Req, FHttpResponsePtr Resp, bool bConnected)
{
    if (!bConnected || !Resp.IsValid() || !EHttpResponseCodes::IsOk(Resp->GetResponseCode()))
    {
        UE_LOG(LogTemp, Warning, TEXT("HTTP error: code=%d"), Resp.IsValid() ? Resp->GetResponseCode() : -1);
        return;
    }
    ParsePayload(Resp->GetContentAsString());
}
```

### GetContentAsString

```cpp
virtual FString GetContentAsString() const = 0
```

Decodes the UTF-8 response body into an Unreal FString ready for JSON parsing.

**Blueprint node:** N/A (C++ HTTP module)

**Gotcha:** Only call GetContentAsString() for text/JSON payloads; for binary files (PNG, zip, pak), use GetContent() instead.

```cpp
const FString JsonBody = Resp->GetContentAsString();
UE_LOG(LogTemp, Verbose, TEXT("Server returned %d chars"), JsonBody.Len());
```

### GetContent

```cpp
virtual const TArray<uint8>& GetContent() const = 0
```

Returns the raw byte buffer of the response payload without UTF-8 conversion.

**Blueprint node:** N/A (C++ HTTP module)

**Gotcha:** Ideal for downloading avatars, dynamic textures (via IImageWrapper), or binary save blobs.

```cpp
const TArray<uint8>& Bytes = Resp->GetContent();
FFileHelper::SaveArrayToFile(Bytes, *(FPaths::ProjectSavedDir() / TEXT("Cache/Avatar.png")));
```

### GetHeader

```cpp
virtual FString GetHeader(const FString& HeaderName) const = 0
```

Retrieves the value of a specific HTTP response header (case-insensitive), or an empty string if absent.

- `HeaderName`: Name of the response header (e.g., 'ETag', 'Retry-After').

**Blueprint node:** N/A (C++ HTTP module)

**Gotcha:** Check !Value.IsEmpty() before parsing numeric headers like Retry-After or Content-Length.

```cpp
const FString ETag = Resp->GetHeader(TEXT("ETag"));
if (!ETag.IsEmpty())
{
    CachedETag = ETag;
}
```
