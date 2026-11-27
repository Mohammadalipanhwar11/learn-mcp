import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vitest";

// The 2026-07-28 spec has no handshake: every request carries its own
// protocol version and client capabilities in _meta, plus matching headers.
const PROTOCOL = "2026-07-28";

async function callTool(name: string, args: Record<string, unknown>, id: number) {
  const response = await exports.default.fetch("http://localhost/mcp", {
    method: "POST",
    headers: {
      // In-process test requests have no Host header; real clients always send one.
      host: "localhost",
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
      "mcp-protocol-version": PROTOCOL,
      "mcp-method": "tools/call",
      "mcp-name": name,
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id,
      method: "tools/call",
      params: {
        _meta: {
          "io.modelcontextprotocol/protocolVersion": PROTOCOL,
          "io.modelcontextprotocol/clientCapabilities": {},
          "io.modelcontextprotocol/clientInfo": { name: "vitest", version: "1.0.0" },
        },
        name,
        arguments: args,
      },
    }),
  });
  expect(response.status).toBe(200);
  return (await response.json()) as {
    id: number;
    result: { structuredContent?: { greeting?: string }; isError?: boolean };
  };
}

describe("stateless MCP server", () => {
  it("answers 20 concurrent greet calls, each with its own name", async () => {
    const names = Array.from({ length: 20 }, (_, i) => `User ${i + 1}`);

    // Fire all requests at once, so any shared state would show up as a mix-up.
    const replies = await Promise.all(names.map((name, i) => callTool("greet", { name }, i + 1)));

    replies.forEach((reply, i) => {
      expect(reply.id).toBe(i + 1);
      expect(reply.result.isError).toBeFalsy();
      expect(reply.result.structuredContent?.greeting).toBe(
        `Hello, ${names[i]}! Welcome to Stockroom.`,
      );
    });
  });

  it("returns a recoverable error for an unknown time zone", async () => {
    const reply = await callTool("get_time", { timezone: "Mars/Base" }, 99);
    expect(reply.result.isError).toBe(true);
  });
});
