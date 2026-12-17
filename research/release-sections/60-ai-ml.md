### AI/ML

API Change:

- MCP clients that send a progress token with a "tools/call" request and accept "text/event-stream" now get an SSE stream instead of a single JSON body. Clients that don't accept "text/event-stream" are unaffected.
