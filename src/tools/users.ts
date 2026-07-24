import { z } from "zod";
import type { RobloxClient } from "../roblox-client.js";

export function registerUserTools(
  server: any,
  getClient: () => RobloxClient
) {
  server.tool(
    "user_get",
    "Get information about a Roblox user by their user ID",
    {
      userId: z.string().describe("Roblox user ID"),
    },
    async (args: { userId: string }) => {
      const result = await getClient().getUserInfo(args.userId);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    }
  );
}
