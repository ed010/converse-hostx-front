import { Injectable } from "@angular/core";
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Login } from "../models/login.model";
import {
  LoginChallenge,
  MerchantLoginResponse,
  RefreshTokenResponse,
} from "../models/merchant-login-response.model";

/** localStorage key of the trusted-device tokens, one per username (second login step). */
const DEVICE_TOKENS_KEY = "deviceTokens";

/** Temporary mock until backend drops firebaseToken validation. */
const MOCK_FIREBASE_TOKEN = "mock-firebase-token";

@Injectable({
  providedIn: "root",
})
export class LoginService {
  constructor(private http: HttpClient) {}

  Authentify(login: Login) {
    return this.http.post<{ token: string }>(`/api/Login/LoginAdmin`, login);
  }

  refreshToken(refreshToken: string) {
    return this.http.post<RefreshTokenResponse>(`/api/Login/RefreshToken`, {
      refreshToken,
    });
  }

  /**
   * Merchant user login — no real Firebase; mock header for backend validation.
   * Sends this device's token for the user, if any: a trusted device gets the session right away, any other
   * device gets a LoginChallenge and the user enters the code sent to the merchant's contact.
   */
  login(login: Login) {
    const headers = new HttpHeaders().set(
      "firebaseToken",
      MOCK_FIREBASE_TOKEN
    );
    const body = {
      ...login,
      deviceToken: this.getDeviceToken(login.username),
      lang: localStorage.getItem("lang") || "am",
    };
    return this.http.post<MerchantLoginResponse | LoginChallenge>(
      `/api/Login/Login`,
      body,
      { observe: "body", headers }
    );
  }

  /** Second step: the one-time code. The answer carries the session and this device's token. */
  verifyLoginCode(challengeId: string, code: string) {
    const headers = new HttpHeaders().set(
      "firebaseToken",
      MOCK_FIREBASE_TOKEN
    );
    return this.http.post<MerchantLoginResponse>(
      `/api/Login/VerifyLoginCode`,
      { challengeId, code },
      { observe: "body", headers }
    );
  }

  /** Asks for a new code once the previous one expired. */
  resendLoginCode(challengeId: string) {
    return this.http.post<LoginChallenge>(`/api/Login/ResendLoginCode`, {
      challengeId,
    });
  }

  isChallenge(res: MerchantLoginResponse | LoginChallenge): res is LoginChallenge {
    return !!(res as LoginChallenge)?.otpRequired;
  }

  isAuthenticated(
    res: MerchantLoginResponse | LoginChallenge
  ): res is MerchantLoginResponse {
    return !!(res as MerchantLoginResponse)?.token;
  }

  getDeviceToken(username: string): string | null {
    return this.readDeviceTokens()[this.deviceKey(username)] ?? null;
  }

  saveDeviceToken(username: string, token: string | null | undefined): void {
    if (!token) return;
    const tokens = this.readDeviceTokens();
    tokens[this.deviceKey(username)] = token;
    try {
      localStorage.setItem(DEVICE_TOKENS_KEY, JSON.stringify(tokens));
    } catch {
      // Storage full or blocked: the next login on this device asks for a code again.
    }
  }

  private readDeviceTokens(): Record<string, string> {
    try {
      const parsed = JSON.parse(localStorage.getItem(DEVICE_TOKENS_KEY) || "{}");
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  private deviceKey(username: string): string {
    return (username || "").trim().toLowerCase();
  }

  saveSession(res: MerchantLoginResponse): void {
    localStorage.setItem("token", res.token ?? "");
    localStorage.setItem("tokenr", res.refreshToken ?? "");
    localStorage.setItem("id", res.merchantUserId ?? "");
  }
}
