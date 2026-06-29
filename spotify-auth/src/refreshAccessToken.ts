import { readTokens, writeTokens, StoredTokens } from "./tokenStore";

const TOKEN_ENDPOINT = "https://accounts.spotify.com/api/token";

interface SpotifyTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  scope: string;
  refresh_token?: string;
}

function basicAuthHeader(clientId: string, clientSecret: string): string {
  const creds = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  return `Basic ${creds}`;
}

/**
 * Returns a valid access token for the user, refreshing it via the stored
 * refresh token when the current access token is within 60s of expiry.
 */
export async function getValidAccessToken(userId: string): Promise<string> {
  const tokens = await readTokens(userId);
  if (!tokens) {
    throw new Error(`No stored tokens for user ${userId}; user must sign in.`);
  }

  const now = Date.now();
  if (tokens.expiresAt - now > 60_000) {
    return tokens.accessToken;
  }

  return refreshAndPersist(userId, tokens);
}

async function refreshAndPersist(userId: string, tokens: StoredTokens): Promise<string> {
  const clientId = process.env.SPOTIFY_CLIENT_ID!;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET!;

  const body = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: tokens.refreshToken,
  });

  const res = await fetch(TOKEN_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: basicAuthHeader(clientId, clientSecret),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });

  if (!res.ok) {
    throw new Error(`Spotify token refresh failed with HTTP ${res.status}`);
  }

  const data = (await res.json()) as SpotifyTokenResponse;

  const updated: StoredTokens = {
    accessToken: data.access_token,
    refreshToken: data.refresh_token ?? tokens.refreshToken,
    expiresAt: Date.now() + data.expires_in * 1000,
    scope: data.scope ?? tokens.scope,
  };

  await writeTokens(userId, updated);
  return updated.accessToken;
}
