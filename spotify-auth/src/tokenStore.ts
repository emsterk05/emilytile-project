import { promises as fs } from "node:fs";
import path from "node:path";

export interface StoredTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  scope: string;
}

const STORE_PATH = path.join(process.cwd(), ".data", "spotify-tokens.json");

export async function readTokens(userId: string): Promise<StoredTokens | null> {
  try {
    const raw = await fs.readFile(STORE_PATH, "utf8");
    const all = JSON.parse(raw) as Record<string, StoredTokens>;
    return all[userId] ?? null;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw err;
  }
}

export async function writeTokens(userId: string, tokens: StoredTokens): Promise<void> {
  let all: Record<string, StoredTokens> = {};
  try {
    all = JSON.parse(await fs.readFile(STORE_PATH, "utf8"));
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
  }
  all[userId] = tokens;
  await fs.mkdir(path.dirname(STORE_PATH), { recursive: true });
  await fs.writeFile(STORE_PATH, JSON.stringify(all, null, 2), "utf8");
}
