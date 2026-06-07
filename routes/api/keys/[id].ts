import { define } from "../../../utils.ts";
import {
  type ApiKeyMetadata,
  deleteKey,
  getKey,
  saveKey,
} from "../../../utils/db.ts";

export const handler = define.handlers({
  async GET(ctx) {
    const key = await getKey(ctx.params.id);
    if (!key) {
      return new Response(JSON.stringify({ error: "Key not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }
    return new Response(JSON.stringify(key), {
      headers: { "Content-Type": "application/json" },
    });
  },

  async PUT(ctx) {
    const { id } = ctx.params;
    const body = await ctx.req.json() as Partial<ApiKeyMetadata>;

    const existing = await getKey(id);
    if (!existing) {
      return new Response(JSON.stringify({ error: "Key not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    const updated: ApiKeyMetadata = {
      ...existing,
      ...body,
      id,
      createdAt: existing.createdAt,
    };

    await saveKey(updated);

    return new Response(JSON.stringify(updated), {
      headers: { "Content-Type": "application/json" },
    });
  },

  async DELETE(ctx) {
    await deleteKey(ctx.params.id);
    return new Response(JSON.stringify({ success: true }), {
      headers: { "Content-Type": "application/json" },
    });
  },
});
