import { z } from "zod";
import type { RobloxClient } from "../roblox-client.js";

export function registerExperienceTools(
  server: any,
  getClient: () => RobloxClient,
  defaultUniverseId?: string,
  defaultPlaceId?: string
) {
  const uid = (input: string | undefined) => input ?? defaultUniverseId;
  const pid = (input: string | undefined) => input ?? defaultPlaceId;

  server.tool(
    "experience_get",
    "Get information about a Roblox experience (universe)",
    {
      universeId: z.string().optional().describe("Universe ID"),
    },
    async (args: { universeId?: string }) => {
      const id = uid(args.universeId);
      if (!id) return { content: [{ type: "text" as const, text: "Error: universeId is required" }] };
      const result = await getClient().getExperience(id);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    }
  );

  server.tool(
    "place_get",
    "Get information about a specific place in an experience",
    {
      universeId: z.string().optional().describe("Universe ID"),
      placeId: z.string().optional().describe("Place ID"),
    },
    async (args: { universeId?: string; placeId?: string }) => {
      const uId = uid(args.universeId);
      const pId = pid(args.placeId);
      if (!uId || !pId)
        return { content: [{ type: "text" as const, text: "Error: universeId and placeId are required" }] };
      const result = await getClient().getPlaceInfo(uId, pId);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    }
  );

  server.tool(
    "place_update",
    "Update a place's display name, description, or server size",
    {
      universeId: z.string().optional().describe("Universe ID"),
      placeId: z.string().optional().describe("Place ID"),
      displayName: z.string().optional().describe("New display name"),
      description: z.string().optional().describe("New description"),
      serverSize: z.number().optional().describe("Max players per server"),
    },
    async (args: {
      universeId?: string;
      placeId?: string;
      displayName?: string;
      description?: string;
      serverSize?: number;
    }) => {
      const uId = uid(args.universeId);
      const pId = pid(args.placeId);
      if (!uId || !pId)
        return { content: [{ type: "text" as const, text: "Error: universeId and placeId are required" }] };
      const updates: Record<string, unknown> = {};
      if (args.displayName !== undefined) updates.displayName = args.displayName;
      if (args.description !== undefined) updates.description = args.description;
      if (args.serverSize !== undefined) updates.serverSize = args.serverSize;
      const result = await getClient().updatePlace(uId, pId, updates);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    }
  );
}
