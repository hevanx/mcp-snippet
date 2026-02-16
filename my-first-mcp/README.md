# Snippet Saver MCP Server

A small MCP server that lets Claude Code save code snippets to your `~/snippets` folder. You give it a name, a language, and some code — it writes the file for you.

## Install & Run

```bash
cd mcp-projects/my-first-mcp
npm install
npm start
```

## Configure in Claude Code

Add this to your `.mcp.json`:

```json
{
  "mcpServers": {
    "my-first-mcp": {
      "command": "node",
      "args": ["C:/Users/hevan/mcp-projects/my-first-mcp/index.js"]
    }
  }
}
```

## Usage Example

> "Save this as a Python snippet called hello"

Claude will call the `save_snippet` tool and write `hello.py` to `~/snippets`.
