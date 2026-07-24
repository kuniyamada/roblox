const BASE_URL = "https://apis.roblox.com";

export class RobloxClient {
  constructor(private apiKey: string) {}

  async request(
    path: string,
    options: {
      method?: string;
      body?: unknown;
      headers?: Record<string, string>;
      baseUrl?: string;
    } = {}
  ): Promise<unknown> {
    const url = `${options.baseUrl ?? BASE_URL}${path}`;
    const res = await fetch(url, {
      method: options.method ?? "GET",
      headers: {
        "x-api-key": this.apiKey,
        "Content-Type": "application/json",
        ...options.headers,
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Roblox API error ${res.status}: ${text}`);
    }

    const contentType = res.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      return res.json();
    }
    return res.text();
  }

  // DataStore v1
  async listDataStores(universeId: string, prefix?: string, cursor?: string) {
    const params = new URLSearchParams();
    if (prefix) params.set("prefix", prefix);
    if (cursor) params.set("cursor", cursor);
    return this.request(
      `/datastores/v1/universes/${universeId}/standard-datastores?${params}`
    );
  }

  async listDataStoreEntries(
    universeId: string,
    datastoreName: string,
    options: { scope?: string; prefix?: string; cursor?: string; limit?: number } = {}
  ) {
    const params = new URLSearchParams();
    params.set("datastoreName", datastoreName);
    if (options.scope) params.set("scope", options.scope);
    if (options.prefix) params.set("prefix", options.prefix);
    if (options.cursor) params.set("cursor", options.cursor);
    if (options.limit) params.set("limit", String(options.limit));
    return this.request(
      `/datastores/v1/universes/${universeId}/standard-datastores/datastore/entries?${params}`
    );
  }

  async getDataStoreEntry(
    universeId: string,
    datastoreName: string,
    entryKey: string,
    scope?: string
  ) {
    const params = new URLSearchParams();
    params.set("datastoreName", datastoreName);
    params.set("entryKey", entryKey);
    if (scope) params.set("scope", scope);
    return this.request(
      `/datastores/v1/universes/${universeId}/standard-datastores/datastore/entries/entry?${params}`
    );
  }

  async setDataStoreEntry(
    universeId: string,
    datastoreName: string,
    entryKey: string,
    value: unknown,
    options: { scope?: string; matchVersion?: string; exclusiveCreate?: boolean } = {}
  ) {
    const params = new URLSearchParams();
    params.set("datastoreName", datastoreName);
    params.set("entryKey", entryKey);
    if (options.scope) params.set("scope", options.scope);
    if (options.matchVersion) params.set("matchVersion", options.matchVersion);
    if (options.exclusiveCreate) params.set("exclusiveCreate", "true");
    return this.request(
      `/datastores/v1/universes/${universeId}/standard-datastores/datastore/entries/entry?${params}`,
      { method: "POST", body: value }
    );
  }

  async deleteDataStoreEntry(
    universeId: string,
    datastoreName: string,
    entryKey: string,
    scope?: string
  ) {
    const params = new URLSearchParams();
    params.set("datastoreName", datastoreName);
    params.set("entryKey", entryKey);
    if (scope) params.set("scope", scope);
    return this.request(
      `/datastores/v1/universes/${universeId}/standard-datastores/datastore/entries/entry?${params}`,
      { method: "DELETE" }
    );
  }

  async incrementDataStoreEntry(
    universeId: string,
    datastoreName: string,
    entryKey: string,
    incrementBy: number,
    scope?: string
  ) {
    const params = new URLSearchParams();
    params.set("datastoreName", datastoreName);
    params.set("entryKey", entryKey);
    params.set("incrementBy", String(incrementBy));
    if (scope) params.set("scope", scope);
    return this.request(
      `/datastores/v1/universes/${universeId}/standard-datastores/datastore/entries/entry/increment?${params}`,
      { method: "POST" }
    );
  }

  // Ordered DataStore v1
  async listOrderedDataStoreEntries(
    universeId: string,
    datastoreName: string,
    options: {
      scope?: string;
      ascending?: boolean;
      limit?: number;
      cursor?: string;
      filter?: string;
    } = {}
  ) {
    const scope = options.scope ?? "global";
    const params = new URLSearchParams();
    if (options.ascending !== undefined) params.set("order_by", options.ascending ? "asc" : "desc");
    if (options.limit) params.set("max_page_size", String(options.limit));
    if (options.cursor) params.set("page_token", options.cursor);
    if (options.filter) params.set("filter", options.filter);
    return this.request(
      `/ordered-data-stores/v1/universes/${universeId}/orderedDataStores/${encodeURIComponent(datastoreName)}/scopes/${encodeURIComponent(scope)}/entries?${params}`
    );
  }

  async createOrderedDataStoreEntry(
    universeId: string,
    datastoreName: string,
    entryId: string,
    value: number,
    scope?: string
  ) {
    const s = scope ?? "global";
    const params = new URLSearchParams({ id: entryId });
    return this.request(
      `/ordered-data-stores/v1/universes/${universeId}/orderedDataStores/${encodeURIComponent(datastoreName)}/scopes/${encodeURIComponent(s)}/entries?${params}`,
      { method: "POST", body: { value } }
    );
  }

  async updateOrderedDataStoreEntry(
    universeId: string,
    datastoreName: string,
    entryId: string,
    value: number,
    scope?: string
  ) {
    const s = scope ?? "global";
    return this.request(
      `/ordered-data-stores/v1/universes/${universeId}/orderedDataStores/${encodeURIComponent(datastoreName)}/scopes/${encodeURIComponent(s)}/entries/${encodeURIComponent(entryId)}`,
      { method: "PATCH", body: { value } }
    );
  }

  async deleteOrderedDataStoreEntry(
    universeId: string,
    datastoreName: string,
    entryId: string,
    scope?: string
  ) {
    const s = scope ?? "global";
    return this.request(
      `/ordered-data-stores/v1/universes/${universeId}/orderedDataStores/${encodeURIComponent(datastoreName)}/scopes/${encodeURIComponent(s)}/entries/${encodeURIComponent(entryId)}`,
      { method: "DELETE" }
    );
  }

  // MessagingService v1
  async publishMessage(universeId: string, topic: string, message: string) {
    return this.request(
      `/messaging-service/v1/universes/${universeId}/topics/${encodeURIComponent(topic)}`,
      { method: "POST", body: { message } }
    );
  }

  // Places
  async getPlaceInfo(universeId: string, placeId: string) {
    return this.request(
      `/cloud/v2/universes/${universeId}/places/${placeId}`
    );
  }

  async updatePlace(
    universeId: string,
    placeId: string,
    updates: { displayName?: string; description?: string; serverSize?: number }
  ) {
    const updateMask = Object.keys(updates).join(",");
    return this.request(
      `/cloud/v2/universes/${universeId}/places/${placeId}?updateMask=${updateMask}`,
      { method: "PATCH", body: updates }
    );
  }

  // Experiences (Universes) v2
  async getExperience(universeId: string) {
    return this.request(`/cloud/v2/universes/${universeId}`);
  }

  // Users
  async getUserInfo(userId: string) {
    return this.request(`/cloud/v2/users/${userId}`);
  }

  // Groups
  async getGroupInfo(groupId: string) {
    return this.request(`/cloud/v2/groups/${groupId}`);
  }

  async listGroupMemberships(groupId: string, maxPageSize?: number, pageToken?: string) {
    const params = new URLSearchParams();
    if (maxPageSize) params.set("maxPageSize", String(maxPageSize));
    if (pageToken) params.set("pageToken", pageToken);
    return this.request(`/cloud/v2/groups/${groupId}/memberships?${params}`);
  }

  // Luau Execution
  async executeLuau(
    universeId: string,
    placeId: string,
    script: string,
    scriptType: "server" | "client" = "server"
  ) {
    return this.request(
      `/cloud/v2/universes/${universeId}/places/${placeId}/luau-execution-session-tasks`,
      {
        method: "POST",
        body: { script, universe_id: universeId },
      }
    );
  }

  async getLuauExecutionTask(
    universeId: string,
    placeId: string,
    taskId: string
  ) {
    return this.request(
      `/cloud/v2/universes/${universeId}/places/${placeId}/luau-execution-session-tasks/${taskId}`
    );
  }

  // Inventory / Assets
  async getAssetInfo(assetId: string) {
    return this.request(`/cloud/v2/assets/${assetId}`);
  }

  // Subscriptions / Notifications
  async listSubscriptions(universeId: string) {
    return this.request(`/cloud/v2/universes/${universeId}/subscription-products`);
  }
}
