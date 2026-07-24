import { z } from "zod";
import type { RobloxClient } from "../roblox-client.js";

export function registerGroupTools(
  server: any,
  getClient: () => RobloxClient
) {
  server.tool(
    "group_get",
    "Get information about a Roblox group",
    {
      groupId: z.string().describe("Roblox group ID"),
    },
    async (args: { groupId: string }) => {
      const result = await getClient().getGroupInfo(args.groupId);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    }
  );

  server.tool(
    "group_list_members",
    "List members of a Roblox group",
    {
      groupId: z.string().describe("Roblox group ID"),
      maxPageSize: z.number().optional().describe("Max results per page"),
      pageToken: z.string().optional().describe("Pagination token"),
    },
    async (args: { groupId: string; maxPageSize?: number; pageToken?: string }) => {
      const result = await getClient().listGroupMemberships(args.groupId, args.maxPageSize, args.pageToken);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    }
  );
}
