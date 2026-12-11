const ACCESS_KEY = 'cowila.github.access_token';
const REFRESH_KEY = 'cowila.github.refresh_token';
const EXPIRES_KEY = 'cowila.github.expires_at';

export type CowilaGithubIdentity = { login: string; id?: number; avatar_url?: string };

export function saveCowilaGithubSession(accessToken: string, refreshToken?: string, expiresIn?: number): void {
  sessionStorage.setItem(ACCESS_KEY, accessToken);
  if (refreshToken) sessionStorage.setItem(REFRESH_KEY, refreshToken);
  else sessionStorage.removeItem(REFRESH_KEY);
  sessionStorage.setItem(EXPIRES_KEY, expiresIn ? String(Date.now() + expiresIn * 1000) : '0');
}

export function clearCowilaGithubSession(): void {
  sessionStorage.removeItem(ACCESS_KEY);
  sessionStorage.removeItem(REFRESH_KEY);
  sessionStorage.removeItem(EXPIRES_KEY);
}

export function hasCowilaGithubSession(): boolean {
  return typeof sessionStorage !== 'undefined' && Boolean(sessionStorage.getItem(ACCESS_KEY));
}

export async function getCowilaGithubAccessToken(apiBase: string): Promise<string | null> {
  if (typeof sessionStorage === 'undefined') return null;
  let accessToken = sessionStorage.getItem(ACCESS_KEY);
  if (!accessToken) return null;
  const expiresAt = Number(sessionStorage.getItem(EXPIRES_KEY) || '0');
  if (expiresAt && Date.now() >= expiresAt - 60_000) {
    const refreshToken = sessionStorage.getItem(REFRESH_KEY);
    if (!refreshToken) {
      clearCowilaGithubSession();
      return null;
    }
    const response = await fetch(apiBase.replace(/\/$/, '') + '/v1/auth/refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
    const result = await response.json() as { access_token?: string; refresh_token?: string; expires_in?: number; error?: string };
    if (!response.ok || !result.access_token) {
      clearCowilaGithubSession();
      throw new Error(result.error || 'A sessão GitHub da Cowila expirou.');
    }
    saveCowilaGithubSession(result.access_token, result.refresh_token || refreshToken, result.expires_in);
    accessToken = result.access_token;
  }
  return accessToken;
}

export async function restoreCowilaGithubIdentity(apiBase: string): Promise<CowilaGithubIdentity | null> {
  const token = await getCowilaGithubAccessToken(apiBase);
  if (!token) return null;
  const response = await fetch(apiBase.replace(/\/$/, '') + '/v1/auth/me', {
    headers: { Accept: 'application/json', Authorization: 'Bearer ' + token },
  });
  const result = await response.json() as { authenticated?: boolean; user?: CowilaGithubIdentity };
  if (!response.ok || !result.authenticated || !result.user?.login) {
    clearCowilaGithubSession();
    return null;
  }
  return result.user;
}
