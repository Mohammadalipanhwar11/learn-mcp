import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

// Called once per request by createMcpHandler. Building a new server each
// time means no request can see another request's state (the spec is
// stateless: no sessions, any Worker copy can answer any request).
export function buildServer(): McpServer {
  const server = new McpServer({ name: "learn-mcp-step-01", version: "1.0.0" });

  server.registerTool(
    "greet",
    {
      title: "Greet someone",
      description:
        "Return a short, friendly greeting for a person. Use this when the user asks you to greet or say hello to someone by name.",
      inputSchema: z.object({
        name: z
          .string()
          .trim()
          .min(1)
          .max(100)
          .describe("The name of the person to greet, for example 'Ayesha'."),
      }),
      outputSchema: z.object({ greeting: z.string() }),
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    },
    async ({ name }) => {
      const output = { greeting: `Hello, ${name}! Welcome to Stockroom.` };
      return {
        content: [{ type: "text", text: output.greeting }],
        structuredContent: output,
      };
    },
  );

  server.registerTool(
    "get_time",
    {
      title: "Get the current time",
      description:
        "Return the current date and time. Pass an IANA time zone such as 'Asia/Karachi' or 'Europe/London' to get local time there; leave it out for UTC.",
      inputSchema: z.object({
        timezone: z
          .string()
          .max(64)
          .optional()
          .describe("IANA time zone name, for example 'Asia/Karachi'. Defaults to UTC."),
      }),
      outputSchema: z.object({
        timezone: z.string(),
        localTime: z.string(),
        iso: z.string(),
      }),
      // Not idempotent: the answer changes every call.
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ timezone }) => {
      const zone = timezone ?? "UTC";
      const now = new Date();
      let localTime: string;
      try {
        localTime = new Intl.DateTimeFormat("en-GB", {
          timeZone: zone,
          dateStyle: "full",
          timeStyle: "long",
        }).format(now);
      } catch {
        // A clear, recoverable error the model can act on, not a crash.
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: `Unknown time zone "${zone}". Use an IANA name such as "Asia/Karachi" or "America/New_York".`,
            },
          ],
        };
      }
      const output = { timezone: zone, localTime, iso: now.toISOString() };
      return {
        content: [{ type: "text", text: `It is ${localTime} (${zone}).` }],
        structuredContent: output,
      };
    },
  );

  return server;
}
