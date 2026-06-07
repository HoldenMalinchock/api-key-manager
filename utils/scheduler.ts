import { getExpiringKeys } from "./db.ts";
import { sendExpirationAlert } from "./email.ts";

let schedulerInitialized = false;

export function initializeScheduler(): void {
  if (schedulerInitialized) return;
  schedulerInitialized = true;

  checkExpiringKeys();
  setInterval(checkExpiringKeys, 60 * 60 * 1000);

  console.log("Expiration checker scheduler initialized");
}

async function checkExpiringKeys(): Promise<void> {
  try {
    const expiringKeys = await getExpiringKeys(7);
    if (expiringKeys.length > 0) {
      console.log(`Found ${expiringKeys.length} keys expiring within 7 days`);
      sendExpirationAlert(expiringKeys);
    }
  } catch (error) {
    console.error("Error checking expiring keys:", error);
  }
}

export async function checkNow(): Promise<void> {
  await checkExpiringKeys();
}
