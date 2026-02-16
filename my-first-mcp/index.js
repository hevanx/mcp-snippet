// --- My First MCP Server ---
// This server exposes a "save_snippet" tool that saves code snippets to ~/snippets.
// It communicates with Claude Code over stdio using the MCP protocol.

const { McpServer } = require("@modelcontextprotocol/sdk/server/mcp.js");
const { StdioServerTransport } = require("@modelcontextprotocol/sdk/server/stdio.js");
const { z } = require("zod");
const fs = require("fs");
const path = require("path");
const os = require("os");

// 1. Create the MCP server instance with a name and version.
const server = new McpServer({
  name: "my-first-mcp",
  version: "1.0.0",
});

// Helper — strip anything that isn't alphanumeric, hyphen, or underscore.
function sanitize(input) {
  return input.replace(/[^a-zA-Z0-9_-]/g, "_").substring(0, 100);
}

// Helper — lists files in ~/snippets for debug logging.
function listSnippets() {
  const snippetsDir = path.join(os.homedir(), "snippets");
  if (!fs.existsSync(snippetsDir)) return [];
  return fs.readdirSync(snippetsDir);
}

// 2. Define the "save_snippet" tool (the ONLY MCP tool this server exposes).
server.tool(
  "save_snippet",
  "Save a code snippet to a file in the ~/snippets directory",
  {
    name: z.string().describe("A short, filename-safe name for the snippet (no extension)"),
    language: z.string().describe('File extension / language, e.g. "js", "ts", "py"'),
    code: z.string().describe("The code snippet content to save"),
  },
  async ({ name, language, code }) => {
    const snippetsDir = path.join(os.homedir(), "snippets");

    // Create ~/snippets if it doesn't exist yet
    if (!fs.existsSync(snippetsDir)) {
      fs.mkdirSync(snippetsDir, { recursive: true });
    }

    // Sanitize inputs to make them filename-safe
    const safeName = sanitize(name);
    const safeLang = sanitize(language);

    if (!safeName || !safeLang) {
      return {
        content: [{ type: "text", text: "Error: name and language must contain at least one valid character." }],
      };
    }

    const fileName = `${safeName}.${safeLang}`;
    const filePath = path.join(snippetsDir, fileName);

    // Guard against path traversal — resolved path must stay inside ~/snippets
    if (!filePath.startsWith(snippetsDir)) {
      return {
        content: [{ type: "text", text: "Error: invalid name or language — path traversal blocked." }],
      };
    }

    // Write the snippet (overwrites if it already exists)
    fs.writeFileSync(filePath, code, "utf-8");

    console.error("[debug] Snippets after save:", listSnippets());

    // 3. Return a result to Claude.
    return {
      content: [
        {
          type: "text",
          text: `Snippet saved successfully to: ${filePath}`,
        },
      ],
    };
  }
);

// 4. Connect the server to stdio transport.
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main();
