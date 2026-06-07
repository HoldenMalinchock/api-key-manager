import { load } from "@std/dotenv";
import type { ApiKeyMetadata } from "./db.ts";

const config = await load();

export interface EmailConfig {
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpPassword: string;
  fromEmail: string;
  toEmail: string;
}

function envOr(key: string, fallback: string): string {
  return config[key] || Deno.env.get(key) || fallback;
}

export function getEmailConfig(): EmailConfig {
  return {
    smtpHost: envOr("SMTP_HOST", "localhost"),
    smtpPort: parseInt(envOr("SMTP_PORT", "587")),
    smtpUser: envOr("SMTP_USER", ""),
    smtpPassword: envOr("SMTP_PASSWORD", ""),
    fromEmail: envOr("FROM_EMAIL", "noreply@apikeys.local"),
    toEmail: envOr("TO_EMAIL", "admin@apikeys.local"),
  };
}

export function sendExpirationAlert(keys: ApiKeyMetadata[]): void {
  if (keys.length === 0) return;

  const cfg = getEmailConfig();

  const keysList = keys
    .map(
      (key) =>
        `- ${key.serviceName} (Owner: ${key.owner}): expires on ${
          new Date(key.expirationDate).toDateString()
        }`,
    )
    .join("\n");

  const emailBody = `
The following API keys are expiring within 7 days:

${keysList}

Please log in to the API Key Manager to rotate these keys.

Generated at: ${new Date().toISOString()}
`.trim();

  // Console-only stub. Wire to a real SMTP client (e.g. denomailer)
  // when production sending is needed.
  console.log("=".repeat(60));
  console.log("EMAIL ALERT - Would send to:", cfg.toEmail);
  console.log("=".repeat(60));
  console.log(emailBody);
  console.log("=".repeat(60));
}

export function formatKeyForAlert(key: ApiKeyMetadata): string {
  const expDate = new Date(key.expirationDate);
  const daysUntilExp = Math.ceil(
    (expDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
  );
  return `${key.serviceName} (${key.owner}) - expires in ${daysUntilExp} days`;
}
