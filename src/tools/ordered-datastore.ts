import { z } from "zod";
import type { RobloxClient } from "../roblox-client.js";

export function registerOrderedDataStoreTools(
  server: any,
  getClient: () => RobloxClient,
  defaultUniverseId?: string
) {
  const uid = (input: string | undefined) => input ?? defaultUniverseId;

  server.tool(
    "ordered_datastore_list",
    "List entries in an Ordered DataStore (e.g. leaderboards)",
    {
      universeId: z.string().optional().describe("Universe ID"),
      datastoreName: z.string().describe("Ordered DataStore name"),
      scope: z.string().optional().describe("Scope (default: global)"),
      ascending: z.boolean().optional().describe("Sort ascending (default: false = descending)"),
      limit: z.number().optional().describe("Max entries to return"),
      cursor: z.string().optional().describe("Pagination token"),
      filter: z.string().optional().describe("Filter expression (e.g. 'entry >= 10 && entry <= 100')"),
    },
    async (args: {
      universeId?: string;
      datastoreName: string;
      scope?: string;
      ascending?: boolean;
      limit?: number;
      cursor?: string;
      filter?: string;
    }) => {
      const id = uid(args.universeId);
      if (!id) return { content: [{ type: "text" as const, text: "Error: universeId is required" }] };
      const result = await getClient().listOrderedDataStoreEntries(id, args.datastoreName, {
        scope: args.scope,
        ascending: args.ascending,
        limit: args.limit,
        cursor: args.cursor,
        filter: args.filter,
      });
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    }
  );

  server.tool(
    "ordered_datastore_create",
    "Create a new entry in an Ordered DataStore",
    {
      universeId: z.string().optional().describe("Universe ID"),
      datastoreName: z.string().describe("Ordered DataStore name"),
      entryId: z.string().describe("Entry ID"),
      value: z.number().describe("Numeric value"),
      scope: z.string().optional().describe("Scope (default: global)"),
    },
    async (args: {
      universeId?: string;
      datastoreName: string;
      entryId: string;
      value: number;
      scope?: string;
    }) => {
      const id = uid(args.universeId);
      if (!id) return { content: [{ type: "text" as const, text: "Error: universeId is required" }] };
      const result = await getClient().createOrderedDataStoreEntry(
        id, args.datastoreName, args.entryId, args.value, args.scope
      );
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    }
  );

  server.tool(
    "ordered_datastore_update",
    "Update an existing Ordered DataStore entry's value",
    {
      universeId: z.string().optional().describe("Universe ID"),
      datastoreName: z.string().describe("Ordered DataStore name"),
      entryId: z.string().describe("Entry ID"),
      value: z.number().describe("New numeric value"),
      scope: z.string().optional().describe("Scope (default: global)"),
    },
    async (args: {
      universeId?: string;
      datastoreName: string;
      entryId: string;
      value: number;
      scope?: string;
    }) => {
      const id = uid(args.universeId);
      if (!id) return { content: [{ type: "text" as const, text: "Error: universeId is required" }] };
      const result = await getClient().updateOrderedDataStoreEntry(
        id, args.datastoreName, args.entryId, args.value, args.scope
      );
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    }
  );

  server.tool(
    "ordered_datastore_delete",
    "Delete an Ordered DataStore entry",
    {
      universeId: z.string().optional().describe("Universe ID"),
      datastoreName: z.string().describe("Ordered DataStore name"),
      entryId: z.string().describe("Entry ID to delete"),
      scope: z.string().optional().describe("Scope (default: global)"),
    },
    async (args: {
      universeId?: string;
      datastoreName: string;
      entryId: string;
      scope?: string;
    }) => {
      const id = uid(args.universeId);
      if (!id) return { content: [{ type: "text" as const, text: "Error: universeId is required" }] };
      const result = await getClient().deleteOrderedDataStoreEntry(
        id, args.datastoreName, args.entryId, args.scope
      );
      return { content: [{ type: "text" as const, text: result ? JSON.stringify(result, null, 2) : "Entry deleted successfully" }] };
    }
  );
}
