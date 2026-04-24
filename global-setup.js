import dotenv from "dotenv";
import { request, chromium } from "@playwright/test";
import { STORAGE_STATE } from "./playwright.config.js";

dotenv.config();

async function globalSetup() {
  const {
    USER_NAME: email,
    USER_PASSWORD: password,
    API_URL: apiBaseUrl,
    BASE_URL: baseUrl,
  } = process.env;

  //  confirm → confirmId
  const ctx = await request.newContext({
    ignoreHTTPSErrors: true,
    baseURL: apiBaseUrl,
  });
  const {
    payload: { confirmId },
  } = await (
    await ctx.post("/v1/auth/email/confirm", {
      data: { email, referralCodeId: "" },
    })
  ).json();

  // verify OTP
  await ctx.post("/v1/auth/email/confirm/verify", {
    data: { email, confirmId, confirmCode: "000000" },
  });

  // login → accessToken
  const {
    payload: { accessToken, userId },
  } = await (
    await ctx.post("/v1/auth/login", {
      data: { email, password, confirmId, externalAuthCode: "" },
    })
  ).json();
  await ctx.dispose();

  // Добавляем токен сохраняем storageState
  const browser = await chromium.launch({ headless: true });
  const browserContext = await browser.newContext({ ignoreHTTPSErrors: true });
  const page = await browserContext.newPage();

  await page.goto(baseUrl);
  await page.evaluate(
    ({ accessToken, userId }) => {
      localStorage.setItem("authToken", accessToken);
      localStorage.setItem("userId", userId);
    },
    { accessToken, userId },
  );

  await browserContext.storageState({ path: STORAGE_STATE });
  await browser.close();
}

export default globalSetup;
