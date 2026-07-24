import { z } from "zod";
import type { RobloxClient } from "../roblox-client.js";

export function registerAssetTools(
  server: any,
  getClient: () => RobloxClient,
  defaultUniverseId?: string
) {
  const uid = (input: string | undefined) => input ?? defaultUniverseId;

  server.tool(
    "asset_get",
    "Get information about a Roblox asset",
    {
      assetId: z.string().describe("Asset ID"),
    },
    async (args: { assetId: string }) => {
      const result = await getClient().getAssetInfo(args.assetId);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    }
  );

  server.tool(
    "subscriptions_list",
    "List subscription products for an experience",
    {
      universeId: z.string().optional().describe("Universe ID"),
    },
    async (args: { universeId?: string }) => {
      const id = uid(args.universeId);
      if (!id) return { content: [{ type: "text" as const, text: "Error: universeId is required" }] };
      const result = await getClient().listSubscriptions(id);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    }
  );
}
