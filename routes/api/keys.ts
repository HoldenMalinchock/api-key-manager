import { define } from "../../utils.ts";
import { type ApiKeyMetadata, getAllKeys, saveKey } from "../../utils/db.ts";

export const handler = define.handlers({
  async GET() {
    const keys = await getAllKeys();
    return new Response(JSON.stringify(keys), {
      headers: { "Content-Type": "application/json" },
    });
  },

  async POST(ctx) {
    const body = await ctx.req.json() as Omit<
      ApiKeyMetadata,
      "id" | "createdAt" | "updatedAt"
    >;

    const now = new Date().toISOString();
    const key: ApiKeyMetadata = {
      id: crypto.randomUUID(),
      serviceName: body.serviceName,
      owner: body.owner,
      expirationDate: body.expirationDate,
      lastRotatedDate: body.lastRotatedDate,
      createdAt: now,
      updatedAt: now,
    };

    await saveKey(key);

    return new Response(JSON.stringify(key), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  },
});
