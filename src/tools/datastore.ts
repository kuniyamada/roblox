import { z } from "zod";
import type { RobloxClient } from "../roblox-client.js";

const universeIdParam = z.string().describe("Universe ID of the experience");

export function registerDataStoreTools(
  server: any,
  getClient: () => RobloxClient,
  defaultUniverseId?: string
) {
  const uid = (input: string | undefined) => input ?? defaultUniverseId;

  server.tool(
    "datastore_list",
    "List all DataStores in an experience",
    {
      universeId: z.string().optional().describe("Universe ID (uses default if not specified)"),
      prefix: z.string().optional().describe("Filter by prefix"),
      cursor: z.string().optional().describe("Pagination cursor"),
    },
    async (args: { universeId?: string; prefix?: string; cursor?: string }) => {
      const id = uid(args.universeId);
      if (!id) return { content: [{ type: "text" as const, text: "Error: universeId is required" }] };
      const result = await getClient().listDataStores(id, args.prefix, args.cursor);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    }
  );

  server.tool(
    "datastore_list_entries",
    "List entries (keys) in a DataStore",
    {
      universeId: z.string().optional().describe("Universe ID"),
      datastoreName: z.string().describe("DataStore name"),
      scope: z.string().optional().describe("DataStore scope (default: global)"),
      prefix: z.string().optional().describe("Key prefix filter"),
      cursor: z.string().optional().describe("Pagination cursor"),
      limit: z.number().optional().describe("Max entries to return"),
    },
    async (args: {
      universeId?: string;
      datastoreName: string;
      scope?: string;
      prefix?: string;
      cursor?: string;
      limit?: number;
    }) => {
      const id = uid(args.universeId);
      if (!id) return { content: [{ type: "text" as const, text: "Error: universeId is required" }] };
      const result = await getClient().listDataStoreEntries(id, args.datastoreName, {
        scope: args.scope,
        prefix: args.prefix,
        cursor: args.cursor,
        limit: args.limit,
      });
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    }
  );

  server.tool(
    "datastore_get",
    "Get a value from a DataStore by key",
    {
      universeId: z.string().optional().describe("Universe ID"),
      datastoreName: z.string().describe("DataStore name"),
      entryKey: z.string().describe("Entry key"),
      scope: z.string().optional().describe("DataStore scope"),
    },
    async (args: {
      universeId?: string;
      datastoreName: string;
      entryKey: string;
      scope?: string;
    }) => {
      const id = uid(args.universeId);
      if (!id) return { content: [{ type: "text" as const, text: "Error: universeId is required" }] };
      const result = await getClient().getDataStoreEntry(id, args.datastoreName, args.entryKey, args.scope);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    }
  );

  server.tool(
    "datastore_set",
    "Set a value in a DataStore",
    {
      universeId: z.string().optional().describe("Universe ID"),
      datastoreName: z.string().describe("DataStore name"),
      entryKey: z.string().describe("Entry key"),
      value: z.any().describe("Value to store (any JSON)"),
      scope: z.string().optional().describe("DataStore scope"),
      matchVersion: z.string().optional().describe("Only update if version matches (optimistic locking)"),
      exclusiveCreate: z.boolean().optional().describe("Only create if key doesn't exist"),
    },
    async (args: {
      universeId?: string;
      datastoreName: string;
      entryKey: string;
      value: unknown;
      scope?: string;
      matchVersion?: string;
      exclusiveCreate?: boolean;
    }) => {
      const id = uid(args.universeId);
      if (!id) return { content: [{ type: "text" as const, text: "Error: universeId is required" }] };
      const result = await getClient().setDataStoreEntry(id, args.datastoreName, args.entryKey, args.value, {
        scope: args.scope,
        matchVersion: args.matchVersion,
        exclusiveCreate: args.exclusiveCreate,
      });
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    }
  );

  server.tool(
    "datastore_delete",
    "Delete an entry from a DataStore",
    {
      universeId: z.string().optional().describe("Universe ID"),
      datastoreName: z.string().describe("DataStore name"),
      entryKey: z.string().describe("Entry key to delete"),
      scope: z.string().optional().describe("DataStore scope"),
    },
    async (args: {
      universeId?: string;
      datastoreName: string;
      entryKey: string;
      scope?: string;
    }) => {
      const id = uid(args.universeId);
      if (!id) return { content: [{ type: "text" as const, text: "Error: universeId is required" }] };
      const result = await getClient().deleteDataStoreEntry(id, args.datastoreName, args.entryKey, args.scope);
      return { content: [{ type: "text" as const, text: result ? JSON.stringify(result, null, 2) : "Entry deleted successfully" }] };
    }
  );

  server.tool(
    "datastore_increment",
    "Increment a numeric DataStore entry",
    {
      universeId: z.string().optional().describe("Universe ID"),
      datastoreName: z.string().describe("DataStore name"),
      entryKey: z.string().describe("Entry key"),
      incrementBy: z.number().describe("Amount to increment (negative to decrement)"),
      scope: z.string().optional().describe("DataStore scope"),
    },
    async (args: {
      universeId?: string;
      datastoreName: string;
      entryKey: string;
      incrementBy: number;
      scope?: string;
    }) => {
      const id = uid(args.universeId);
      if (!id) return { content: [{ type: "text" as const, text: "Error: universeId is required" }] };
      const result = await getClient().incrementDataStoreEntry(
        id, args.datastoreName, args.entryKey, args.incrementBy, args.scope
      );
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    }
  );
}
