import { z } from "zod";
import type { RobloxClient } from "../roblox-client.js";

const DATASTORE_NAME = "_ObjectSync";
const ENTRY_KEY = "pending";

export function registerPlaceObjectTools(
  server: any,
  getClient: () => RobloxClient,
  defaultUniverseId?: string,
  defaultPlaceId?: string
) {
  const uid = (input: string | undefined) => input ?? defaultUniverseId;

  server.tool(
    "place_add_object",
    "Add a Part/object to the Roblox place via DataStore sync. Run the sync script in Studio to apply.",
    {
      universeId: z.string().optional().describe("Universe ID"),
      name: z.string().optional().describe("Object name (default: Part)"),
      shape: z.enum(["Block", "Ball", "Cylinder", "Wedge"]).optional().describe("Shape (default: Block)"),
      size: z.array(z.number()).length(3).optional().describe("[X, Y, Z] size (default: [4, 4, 4])"),
      position: z.array(z.number()).length(3).optional().describe("[X, Y, Z] position (default: [0, 10, 0])"),
      color: z.array(z.number()).length(3).optional().describe("[R, G, B] 0-1 range (default: [0, 0.4, 0.8])"),
      anchored: z.boolean().optional().describe("Anchored (default: true)"),
      material: z.string().optional().describe("Material name (default: Plastic)"),
    },
    async (args: {
      universeId?: string;
      name?: string;
      shape?: string;
      size?: number[];
      position?: number[];
      color?: number[];
      anchored?: boolean;
      material?: string;
    }) => {
      const id = uid(args.universeId);
      if (!id) return { content: [{ type: "text" as const, text: "Error: universeId is required" }] };

      const obj = {
        class: "Part",
        name: args.name ?? "Part",
        shape: args.shape ?? "Block",
        size: args.size ?? [4, 4, 4],
        position: args.position ?? [0, 10, 0],
        color: args.color ?? [0, 0.4, 0.8],
        anchored: args.anchored ?? true,
        material: args.material ?? "Plastic",
        timestamp: Date.now(),
      };

      let existing: { objects: unknown[] } = { objects: [] };
      try {
        const current = await getClient().getDataStoreEntry(id, DATASTORE_NAME, ENTRY_KEY);
        if (current && typeof current === "object") {
          existing = current as { objects: unknown[] };
        }
      } catch {
        // DataStore entry doesn't exist yet
      }

      existing.objects.push(obj);
      await getClient().setDataStoreEntry(id, DATASTORE_NAME, ENTRY_KEY, existing);

      return {
        content: [
          {
            type: "text" as const,
            text: `Object "${obj.name}" (${obj.shape}) added to sync queue.\n` +
              `Position: [${obj.position}], Size: [${obj.size}]\n` +
              `Total pending objects: ${existing.objects.length}\n\n` +
              `Run the sync script in Roblox Studio command bar to apply.`,
          },
        ],
      };
    }
  );

  server.tool(
    "place_clear_pending",
    "Clear all pending objects from the sync queue",
    {
      universeId: z.string().optional().describe("Universe ID"),
    },
    async (args: { universeId?: string }) => {
      const id = uid(args.universeId);
      if (!id) return { content: [{ type: "text" as const, text: "Error: universeId is required" }] };
      await getClient().setDataStoreEntry(id, DATASTORE_NAME, ENTRY_KEY, { objects: [] });
      return { content: [{ type: "text" as const, text: "Sync queue cleared." }] };
    }
  );

  server.tool(
    "place_get_studio_script",
    "Get the Luau script to paste into Roblox Studio command bar for syncing objects",
    {},
    async () => {
      const script = getStudioSyncScript();
      return {
        content: [{ type: "text" as const, text: script }],
      };
    }
  );
}

function getStudioSyncScript(): string {
  return `-- ObjectSync: Paste this into Studio's Command Bar and press Enter
-- This reads pending objects from DataStore and creates them in Workspace
local DataStoreService = game:GetService("DataStoreService")
local ds = DataStoreService:GetDataStore("_ObjectSync")

local ok, data = pcall(function()
    return ds:GetAsync("pending")
end)

if not ok then
    warn("ObjectSync: Failed to read DataStore. Enable 'Studio Access to API Services' in Game Settings > Security")
    return
end

if not data or not data.objects or #data.objects == 0 then
    print("ObjectSync: No pending objects.")
    return
end

local shapeMap = { Block = Enum.PartType.Block, Ball = Enum.PartType.Ball, Cylinder = Enum.PartType.Cylinder, Wedge = Enum.PartType.Wedge }
local count = 0

for _, obj in ipairs(data.objects) do
    local part = Instance.new("Part")
    part.Name = obj.name or "Part"
    part.Shape = shapeMap[obj.shape] or Enum.PartType.Block
    part.Size = Vector3.new(obj.size[1] or 4, obj.size[2] or 4, obj.size[3] or 4)
    part.Position = Vector3.new(obj.position[1] or 0, obj.position[2] or 10, obj.position[3] or 0)
    part.Color = Color3.new(obj.color[1] or 0.5, obj.color[2] or 0.5, obj.color[3] or 0.5)
    part.Anchored = obj.anchored ~= false
    if obj.material and Enum.Material[obj.material] then
        part.Material = Enum.Material[obj.material]
    end
    part.Parent = workspace
    count = count + 1
end

print("ObjectSync: Created " .. count .. " object(s) in Workspace.")

-- Clear pending after applying
pcall(function()
    ds:SetAsync("pending", { objects = {} })
end)
print("ObjectSync: Queue cleared.")`;
}
