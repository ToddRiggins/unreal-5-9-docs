### Unreal Insights MCP (Experimental)

With Unreal Engine 5.9, we introduce an MCP server for Unreal Insights that gives AI clients a method to start and stop traces on a running client and analyze them. A profile can now be captured and read without driving Insights by hand.

Through the MCP server, an AI client can control capture on a live session, list recent traces, and keep loaded traces across reconnects. The server also uses less memory than the previous implementation.
