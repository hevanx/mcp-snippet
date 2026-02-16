# Process

## What I Built

I built a small MCP server called Snippet Saver. It exposes one tool, `save_snippet`, that takes a name, a language, and some code, then writes it to a file in my `~/snippets` folder. Nothing crazy, but it works and I can use it directly from Claude Code which is pretty cool.

## A Prompt That Helped

When I was stuck on how to structure the tool definition, I asked Claude: "Show me the minimal code to register a single tool with the MCP SDK using Zod for the schema." That gave me the exact pattern I needed with `server.tool()` and the Zod validators, and I built everything else from there.

## An Error I Hit

My tool was not showing up in Claude Code at all. I kept restarting and nothing. Turns out my `.mcp.json` had the wrong path to `index.js`. I was using a relative path like `./mcp-projects/my-first-mcp/index.js` but it needed to be absolute. Once I put the full path in, Claude picked it up right away.

## What I Learned About MCP

MCP servers talk to Claude Code over stdio, not HTTP. The server registers tools with names, descriptions, and input schemas, then just waits. When Claude decides to call a tool, it sends a JSON request over stdin, the server runs the function, and sends back a JSON response on stdout. That is why you have to use `console.error` for debug logs instead of `console.log`, because stdout is reserved for the protocol. I thought that was a neat detail.
