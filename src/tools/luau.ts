import { z } from "zod";
import type { RobloxClient } from "../roblox-client.js";

export function registerLuauTools(
  server: any,
  getClient: () => RobloxClient,
  defaultUniverseId?: string,
  defaultPlaceId?: string
) {
  const uid = (input: string | undefined) => input ?? defaultUniverseId;
  const pid = (input: string | undefined) => input ?? defaultPlaceId;

  server.tool(
    "luau_execute",
    "Execute a Luau script on a running Roblox game server via Open Cloud",
    {
      universeId: z.string().optional().describe("Universe ID"),
      placeId: z.string().optional().describe("Place ID"),
      script: z.string().describe("Luau script source code to execute"),
    },
    async (args: { universeId?: string; placeId?: string; script: string }) => {
      const uId = uid(args.universeId);
      const pId = pid(args.placeId);
      if (!uId || !pId)
        return { content: [{ type: "text" as const, text: "Error: universeId and placeId are required" }] };
      const result = await getClient().executeLuau(uId, pId, args.script);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    }
  );

  server.tool(
    "luau_get_task",
    "Check the status/result of a Luau execution task",
    {
      universeId: z.string().optional().describe("Universe ID"),
      placeId: z.string().optional().describe("Place ID"),
      taskId: z.string().describe("Task ID from luau_execute"),
    },
    async (args: { universeId?: string; placeId?: string; taskId: string }) => {
      const uId = uid(args.universeId);
      const pId = pid(args.placeId);
      if (!uId || !pId)
        return { content: [{ type: "text" as const, text: "Error: universeId and placeId are required" }] };
      const result = await getClient().getLuauExecutionTask(uId, pId, args.taskId);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    }
  );
}
