#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { RobloxClient } from "./roblox-client.js";
import { registerDataStoreTools } from "./tools/datastore.js";
import { registerOrderedDataStoreTools } from "./tools/ordered-datastore.js";
import { registerMessagingTools } from "./tools/messaging.js";
import { registerExperienceTools } from "./tools/experience.js";
import { registerUserTools } from "./tools/users.js";
import { registerGroupTools } from "./tools/groups.js";
import { registerLuauTools } from "./tools/luau.js";
import { registerAssetTools } from "./tools/assets.js";
import { registerPlaceObjectTools } from "./tools/place-objects.js";

const apiKey = process.env.ROBLOX_API_KEY;
if (!apiKey) {
  console.error(
    "ROBLOX_API_KEY environment variable is required.\n" +
    "Create an API key at https://create.roblox.com/dashboard/credentials"
  );
  process.exit(1);
}

const defaultUniverseId = process.env.ROBLOX_UNIVERSE_ID;
const defaultPlaceId = process.env.ROBLOX_PLACE_ID;

const client = new RobloxClient(apiKey);
const getClient = () => client;

const server = new McpServer({
  name: "roblox",
  version: "1.0.0",
  description:
    "MCP server for Roblox Open Cloud API — DataStore, OrderedDataStore, " +
    "MessagingService, Experiences, Places, Users, Groups, Luau Execution, Assets",
});

registerDataStoreTools(server, getClient, defaultUniverseId);
registerOrderedDataStoreTools(server, getClient, defaultUniverseId);
registerMessagingTools(server, getClient, defaultUniverseId);
registerExperienceTools(server, getClient, defaultUniverseId, defaultPlaceId);
registerUserTools(server, getClient);
registerGroupTools(server, getClient);
registerLuauTools(server, getClient, defaultUniverseId, defaultPlaceId);
registerAssetTools(server, getClient, defaultUniverseId);
registerPlaceObjectTools(server, getClient, defaultUniverseId, defaultPlaceId);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
