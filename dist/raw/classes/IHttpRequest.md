# IHttpRequest — Unreal Engine 5.9 Class Reference

> Asynchronous HTTP/HTTPS request interface for calling REST APIs, telemetry endpoints, leaderboards, and backend game services.

- **Module:** `HTTP` (`PublicDependencyModuleNames.Add("HTTP");`)
- **Include:** `#include "Interfaces/IHttpRequest.h"`
- **Category:** HTTP, JSON, WebSockets & File I/O
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/IHttpRequest/

## Overview

IHttpRequest represents an outbound HTTP call created via FHttpModule::Get().CreateRequest(). You configure the URL, HTTP verb (GET, POST, PUT, DELETE), headers, and JSON body, bind an OnProcessRequestComplete() delegate, and call ProcessRequest()—Unreal executes the network I/O asynchronously off the game thread and invokes your callback safely on the game thread.

**When to use:** Use IHttpRequest whenever your game needs to talk to REST web services, backend auth/save APIs, remote config servers, or webhooks.

## Key Lifecycle Events

- `OnProcessRequestComplete()`: Delegate invoked on the game thread when the response arrives or the request times out.

## Core Functions

### SetURL

```cpp
virtual void SetURL(const FString& URL) = 0
```

Sets the destination HTTP or HTTPS endpoint URL for the request.

- `URL`: Full URL including scheme (https://...) and optional query parameters.

**Blueprint node:** N/A (C++ HTTP module)

**Gotcha:** Always URL-encode user-supplied query values using FGenericPlatformHttp::UrlEncode() before appending them to the URL.

```cpp
TSharedRef<IHttpRequest, ESPMode::ThreadSafe> Req = FHttpModule::Get().CreateRequest();
Req->SetURL(TEXT("https://api.example.com/v1/scores"));
Req->SetVerb(TEXT("POST"));
Req->SetHeader(TEXT("Content-Type"), TEXT("application/json"));
Req->SetContentAsString(TEXT("{"score":4200}"));
Req->OnProcessRequestComplete().BindUObject(this, &UMyBackendSubsystem::OnScorePosted);
Req->ProcessRequest();
```

### SetHeader

```cpp
virtual void SetHeader(const FString& HeaderName, const FString& HeaderValue) = 0
```

Adds or replaces an HTTP request header such as Authorization, Content-Type, or Accept.

- `HeaderName`: HTTP header key (e.g., 'Authorization').
- `HeaderValue`: Header value string.

**Blueprint node:** N/A (C++ HTTP module)

**Gotcha:** Never embed long-lived secret API keys directly in shipped client binaries—use short-lived player session tokens.

```cpp
Req->SetHeader(TEXT("Authorization"), FString::Printf(TEXT("Bearer %s"), *SessionToken));
Req->SetHeader(TEXT("Accept"), TEXT("application/json"));
```

### ProcessRequest

```cpp
virtual bool ProcessRequest() = 0
```

Queues the HTTP request for asynchronous execution and returns true if dispatch succeeded.

**Blueprint node:** N/A (C++ HTTP module)

**Gotcha:** Never bind a raw pointer lambda without a TWeakObjectPtr guard—if the owning UObject is destroyed before the response arrives, dereferencing this crashes.

```cpp
TWeakObjectPtr<UMyBackendSubsystem> WeakThis(this);
Req->OnProcessRequestComplete().BindLambda([WeakThis](FHttpRequestPtr Request, FHttpResponsePtr Response, bool bConnected)
{
    if (!WeakThis.IsValid() || !bConnected || !Response.IsValid()) return;
    WeakThis->HandleLeaderboardJson(Response->GetContentAsString());
});
Req->ProcessRequest();
```

### CancelRequest

```cpp
virtual void CancelRequest() = 0
```

Aborts an in-flight HTTP request if it has not already completed.

**Blueprint node:** N/A (C++ HTTP module)

**Gotcha:** Keep a TSharedPtr<IHttpRequest> member if you want to cancel stale polling requests when leaving a menu or shutting down.

```cpp
if (ActiveRequest.IsValid())
{
    ActiveRequest->OnProcessRequestComplete().Unbind();
    ActiveRequest->CancelRequest();
    ActiveRequest.Reset();
}
```
