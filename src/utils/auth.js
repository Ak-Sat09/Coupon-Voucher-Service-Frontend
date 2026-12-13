// Login session shared by every page: keeps the tokens, refreshes them before they run out,
// and logs out on the server. Access tokens live 15 minutes, refresh tokens 7 days.
export const API_BASE = "https://chronicle-blogs.duckdns.org";
const USERS_API = `${API_BASE}/api/users`;

const ACCESS_KEY = "token";
const REFRESH_KEY = "refreshToken";
const USER_KEY = "user";
// refresh a little before expiry so a request never leaves with a dying token
const EXPIRY_MARGIN_MS = 30 * 1000;

export const getToken = () => localStorage.getItem(ACCESS_KEY);
export const getRefreshToken = () => localStorage.getItem(REFRESH_KEY);
export const isAuthenticated = () => Boolean(getToken() || getRefreshToken());

export function getUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
}

export function setSession({ accessToken, refreshToken, user }) {
  if (accessToken) localStorage.setItem(ACCESS_KEY, accessToken);
  if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken);
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
  localStorage.removeItem(USER_KEY);
}

// kept for older code paths
export const setToken = (token) => setSession({ accessToken: token });
export const removeToken = clearSession;

function expiresAt(token) {
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const { exp } = JSON.parse(atob(payload));
    return typeof exp === "number" ? exp * 1000 : null;
  } catch {
    return null;
  }
}

export function getCurrentUserId() {
  const user = getUser();
  if (user && user.id != null) return Number(user.id);
  try {
    const payload = getToken().split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const { userId } = JSON.parse(atob(payload));
    return userId != null ? Number(userId) : null;
  } catch {
    return null;
  }
}

export function isAccessTokenExpired(token = getToken()) {
  if (!token) return true;
  const exp = expiresAt(token);
  return exp !== null && exp - EXPIRY_MARGIN_MS <= Date.now();
}

async function callRefresh(refreshToken) {
  try {
    const res = await fetch(`${USERS_API}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    const body = await res.json().catch(() => ({}));
    if (res.ok && body.success) {
      setSession(body.data);
      return body.data.accessToken;
    }
    if (res.status === 401) clearSession();
    return null;
  } catch {
    // offline or server restarting: keep the session and try again on the next request
    return null;
  }
}

let refreshing = null;

// One refresh at a time, even across tabs: a refresh token works only once, and a second use
// is treated as theft by the server, which ends the login.
export function refreshSession() {
  const startedWith = getRefreshToken();
  if (!startedWith) return Promise.resolve(null);
  if (!refreshing) {
    const run = async () => {
      const current = getRefreshToken();
      if (!current) return null;
      if (current !== startedWith && !isAccessTokenExpired()) return getToken(); // another tab already refreshed
      return callRefresh(current);
    };
    const locked = navigator.locks?.request ? navigator.locks.request("chronicle-token-refresh", run) : run();
    refreshing = locked.finally(() => {
      refreshing = null;
    });
  }
  return refreshing;
}

export async function getValidToken() {
  const token = getToken();
  if (token && !isAccessTokenExpired(token)) return token;
  if (getRefreshToken()) return (await refreshSession()) || null;
  return token; // old-style token without refresh: the server decides
}

// fetch with the access token attached; refreshes and retries once if the server says 401
export async function authFetch(url, options = {}) {
  const send = (token) =>
    fetch(url, {
      ...options,
      headers: { ...(options.headers || {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    });
  let res = await send(await getValidToken());
  if (res.status === 401 && getRefreshToken()) {
    const fresh = await refreshSession();
    if (fresh) res = await send(fresh);
  }
  return res;
}

export async function login(credentials) {
  const res = await postJson(`${USERS_API}/auth/login`, credentials);
  // server not updated yet: fall back to the old login (24 hour token, no refresh)
  if (res.status === 404 || res.status === 405 || res.status >= 500) {
    const old = await postJson(`${USERS_API}/login`, credentials);
    const body = await old.json().catch(() => ({ success: false, message: "Login failed. Try again." }));
    return body.success ? { success: true, message: body.message, data: { accessToken: body.data } } : body;
  }
  return res.json().catch(() => ({ success: false, message: "Login failed. Try again." }));
}

export async function register(user) {
  const res = await postJson(`${USERS_API}/register`, { ...user, appUrl: window.location.origin });
  return res.json().catch(() => ({ success: false, message: "Registration failed. Try again." }));
}

// ends this login on the server too, so the refresh token can't be reused
export async function logout() {
  const refreshToken = getRefreshToken();
  clearSession();
  if (refreshToken) {
    await postJson(`${USERS_API}/auth/logout`, { refreshToken }).catch(() => {});
  }
}

export async function logoutEverywhere() {
  const token = await getValidToken();
  if (token) {
    await fetch(`${USERS_API}/auth/logout-all`, { method: "POST", headers: { Authorization: `Bearer ${token}` } }).catch(() => {});
  }
  clearSession();
}

function postJson(url, body) {
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

// ---- account features: email links, one-time codes, Google ----

const appUrl = () => window.location.origin;

async function callUsers(path, body, { withLogin = false } = {}) {
  const options = { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}) };
  try {
    const res = withLogin ? await authFetch(`${USERS_API}${path}`, options) : await fetch(`${USERS_API}${path}`, options);
    return await res.json().catch(() => ({ success: false, message: "Something went wrong. Try again." }));
  } catch {
    return { success: false, message: "Network error. Check your connection and try again." };
  }
}

export const forgotPassword = (email) => callUsers("/auth/password/forgot", { email, appUrl: appUrl() });

export const resetPassword = (token, password) => callUsers("/auth/password/reset", { token, password });

export const resendVerificationEmail = () => callUsers("/auth/verify-email/send", { appUrl: appUrl() }, { withLogin: true });

export async function confirmEmail(token) {
  const result = await callUsers("/auth/verify-email/confirm", { token });
  const stored = getUser();
  if (result.success && stored && stored.id === result.data?.id) {
    setSession({ user: result.data });
  }
  return result;
}

export const sendLoginCode = (channel, destination) => callUsers("/auth/otp/send", { channel, destination });

export async function verifyLoginCode(channel, destination, code, name) {
  const result = await callUsers("/auth/otp/verify", { channel, destination, code, name: name || undefined });
  if (result.success) setSession(result.data);
  return result;
}

export async function loginWithGoogle(credential) {
  const result = await callUsers("/auth/google", { credential });
  if (result.success) setSession(result.data);
  return result;
}

// accounts made with the new login carry emailVerified; old-style logins have no user and see no banner
export function needsEmailConfirmation() {
  const user = getUser();
  return Boolean(user && user.email && user.emailVerified === false);
}
