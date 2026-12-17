### AI/ML

New:

- Added support for indexing PCG Graph assets in the experimental Semantic Search plugin. PCG graphs are described from their structure (nodes and edges) instead of a thumbnail.

New:

- The MCP server now streams "tools/call" progress over "text/event-stream" in every protocol version when the client accepts Server-Sent Events (SSE) and sends a progress token. Other calls still return a single JSON response.

- Added a local stdio transport to the experimental MCP Client Toolset plugin. The editor launches a local executable and talks to it over stdin/stdout (newline-delimited JSON-RPC 2.0), with no network endpoint or authentication. The server process stops when the editor closes.

- Grouped the MCP server settings under a single "MCP Server" category. Fields that don't apply to the selected transport are now hidden.

Fixes:

- Fixed a crash that could occur on editor exit while the MCP client toolset was waiting for a server to acknowledge initialization.
