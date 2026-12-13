import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
  scryptSync,
} from "crypto";

const VERSION = "v1";
const ALGORITHM = "aes-256-gcm";
const SALT = "looma-ai-key";

let cachedKey: Buffer | null = null;

function getKey(): Buffer {
  if (cachedKey) return cachedKey;

  const secret =
    process.env.AI_KEY_ENCRYPTION_SECRET ?? process.env.CLERK_SECRET_KEY;

  if (!secret) {
    throw new Error(
      "Missing AI_KEY_ENCRYPTION_SECRET (or CLERK_SECRET_KEY) to encrypt user AI keys."
    );
  }

  cachedKey = scryptSync(secret, SALT, 32);
  return cachedKey;
}

/**
 * Encrypts a secret with AES-256-GCM.
 * Output format: `v1:<iv>:<authTag>:<ciphertext>` with base64 segments.
 */
export function encryptSecret(plainText: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv(ALGORITHM, getKey(), iv);
  const encrypted = Buffer.concat([
    cipher.update(plainText, "utf8"),
    cipher.final(),
  ]);

  return [
    VERSION,
    iv.toString("base64"),
    cipher.getAuthTag().toString("base64"),
    encrypted.toString("base64"),
  ].join(":");
}

/** Decrypts a value produced by {@link encryptSecret}. */
export function decryptSecret(payload: string): string {
  const [version, iv, authTag, data] = payload.split(":");

  if (version !== VERSION || !iv || !authTag || !data) {
    throw new Error("Unsupported encrypted value format.");
  }

  const decipher = createDecipheriv(
    ALGORITHM,
    getKey(),
    Buffer.from(iv, "base64")
  );
  decipher.setAuthTag(Buffer.from(authTag, "base64"));

  return Buffer.concat([
    decipher.update(Buffer.from(data, "base64")),
    decipher.final(),
  ]).toString("utf8");
}
