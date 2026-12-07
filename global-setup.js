import { request } from "@playwright/test";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

dotenv.config();

const authDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "auth");

function resolveRedirect(current, location) {
  return new URL(location, current).toString();
}

async function hop(api, current) {
  const response = await api.get(current, { maxRedirects: 0 });
  const location = response.headers()["location"];
  return {
    status: response.status(),
    next: location ? resolveRedirect(current, location) : null,
  };
}

/**
 * Global setup: логин через SSO API (authorization code + cookie),
 * без открытия формы входа. Сохраняет cookie и X-Auth-Token в storage state.
 */
async function globalSetup() {
  fs.mkdirSync(authDir, { recursive: true });

  const baseURL = process.env.BASE_URL;
  const username = process.env.USER_NAME;
  const password = process.env.USER_PASSWORD;
  if (!baseURL || !username || !password) {
    throw new Error("BASE_URL, USER_NAME and USER_PASSWORD are required");
  }

  const origin = new URL(baseURL).origin;
  const api = await request.newContext({ ignoreHTTPSErrors: true });

  try {
    console.log("Starting API authentication...");

    let current = `${origin}/app/o2/authorize?redirect_uri=${encodeURIComponent(`${origin}/oauth-callback`)}`;
    let authorizeUrl = null;

    for (let i = 0; i < 12; i++) {
      if (current.includes("/oauth2/authorize")) authorizeUrl = current;
      const step = await hop(api, current);
      if (!step.next || step.status < 300 || step.status >= 400) break;
      current = step.next;
    }

    if (!authorizeUrl) {
      throw new Error("OAuth authorize URL was not returned");
    }

    const login = await api.post(`${origin}/sso/app/login`, {
      multipart: { username, password },
      maxRedirects: 0,
    });
    if (!login.ok()) {
      throw new Error(`SSO login failed: ${login.status()}`);
    }
    console.log("SSO login request succeeded");

    current = `${authorizeUrl}&cache=true`;
    let authToken = null;

    for (let i = 0; i < 12; i++) {
      const token = new URL(current).searchParams.get("X-Auth-Token");
      if (token) authToken = token;
      const step = await hop(api, current);
      if (!step.next || step.status < 300 || step.status >= 400) break;
      current = step.next;
    }

    if (!authToken) {
      throw new Error("OAuth callback did not return X-Auth-Token");
    }

    const session = await api.post(`${origin}/app/o2/session-info`, {
      headers: { "content-type": "application/x-www-form-urlencoded" },
    });
    if (!session.ok()) {
      throw new Error(`Session check failed: ${session.status()}`);
    }
    const sessionBody = await session.json();
    if (sessionBody.username !== username || sessionBody.active !== true) {
      throw new Error("Session is not active for the expected user");
    }
    console.log(`API session is active for ${sessionBody.username}`);

    const state = await api.storageState();
    state.origins = [
      {
        origin,
        localStorage: [
          { name: "authSystemStore_authorized", value: "true" },
          {
            name: "common",
            value: JSON.stringify({
              useOauthCookieStore: { xAuthToken: authToken },
            }),
          },
          {
            name: "authSystemStore",
            value: JSON.stringify({ isDomainAuth_: false, login_: "" }),
          },
          {
            name: "SHARED_TOKEN_STORAGE",
            value: JSON.stringify({ token: "", refreshToken: null }),
          },
        ],
      },
    ];

    const storagePath = path.join(authDir, "user.json");
    fs.writeFileSync(storagePath, JSON.stringify(state, null, 2));
    console.log(`Storage state saved to ${storagePath}`);
  } finally {
    await api.dispose();
  }
}

export default globalSetup;
