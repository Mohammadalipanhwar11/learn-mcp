import { createMcpHandler } from "agents/mcp/server";
import { buildServer } from "./server";

// The handler is created once, when the Worker starts. It holds no request
// data: for every request it calls buildServer() to get a fresh McpServer.
const mcpHandler = createMcpHandler(buildServer, { route: "/mcp" });

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/mcp") {
      return mcpHandler(request, env, ctx);
    }
    // A plain answer for the root, so a browser visit shows where to connect.
    if (url.pathname === "/") {
      return new Response("learn-mcp-step-01: connect your MCP client to /mcp\n", {
        headers: { "content-type": "text/plain; charset=utf-8" },
      });
    }
    return new Response("Not found", { status: 404 });
  },
} satisfies ExportedHandler<Env>;
