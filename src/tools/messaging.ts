import { z } from "zod";
import type { RobloxClient } from "../roblox-client.js";

export function registerMessagingTools(
  server: any,
  getClient: () => RobloxClient,
  defaultUniverseId?: string
) {
  const uid = (input: string | undefined) => input ?? defaultUniverseId;

  server.tool(
    "messaging_publish",
    "Publish a message to a MessagingService topic (received by all running game servers)",
    {
      universeId: z.string().optional().describe("Universe ID"),
      topic: z.string().describe("Topic name to publish to"),
      message: z.string().describe("Message content (max 1KB)"),
    },
    async (args: { universeId?: string; topic: string; message: string }) => {
      const id = uid(args.universeId);
      if (!id) return { content: [{ type: "text" as const, text: "Error: universeId is required" }] };
      await getClient().publishMessage(id, args.topic, args.message);
      return { content: [{ type: "text" as const, text: `Message published to topic "${args.topic}" successfully` }] };
    }
  );
}
