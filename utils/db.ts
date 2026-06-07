import { load } from "@std/dotenv";

export interface ApiKeyMetadata {
  id: string;
  serviceName: string;
  owner: string;
  expirationDate: string;
  lastRotatedDate: string;
  createdAt: string;
  updatedAt: string;
}

const config = await load();

let kv: Deno.Kv | null = null;

export async function getKv(): Promise<Deno.Kv> {
  if (!kv) {
    const kvPath = config.KV_PATH || Deno.env.get("KV_PATH") || "./data/kv";
    kv = await Deno.openKv(kvPath);
  }
  return kv;
}

export async function saveKey(key: ApiKeyMetadata): Promise<void> {
  const db = await getKv();
  key.updatedAt = new Date().toISOString();
  await db.set(["keys", key.id], key);
}

export async function getKey(id: string): Promise<ApiKeyMetadata | null> {
  const db = await getKv();
  const result = await db.get(["keys", id]);
  return result.value as ApiKeyMetadata | null;
}

export async function getAllKeys(): Promise<ApiKeyMetadata[]> {
  const db = await getKv();
  const keys: ApiKeyMetadata[] = [];

  for await (const res of db.list({ prefix: ["keys"] })) {
    keys.push(res.value as ApiKeyMetadata);
  }

  return keys.sort((a, b) =>
    new Date(a.expirationDate).getTime() - new Date(b.expirationDate).getTime()
  );
}

export async function deleteKey(id: string): Promise<void> {
  const db = await getKv();
  await db.delete(["keys", id]);
}

export async function getExpiringKeys(
  daysUntilAlert: number = 7,
): Promise<ApiKeyMetadata[]> {
  const allKeys = await getAllKeys();
  const now = new Date();
  const alertDate = new Date(
    now.getTime() + daysUntilAlert * 24 * 60 * 60 * 1000,
  );

  return allKeys.filter((key) => {
    const expDate = new Date(key.expirationDate);
    return expDate <= alertDate && expDate > now;
  });
}
