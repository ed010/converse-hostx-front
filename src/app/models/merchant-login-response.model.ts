export type LoginStatus = "OtpRequired" | "Authenticated";

/** Response body from POST `/api/Login/Login` */
export interface MerchantLoginResponse {
  status?: LoginStatus;
  pendingToken?: string | null;
  token: string | null;
  refreshToken: string | null;
  expiredate?: string | null;
  merchantUserId: string | null;
  merchantUser?: Record<string, unknown> | null;
  /** Only from VerifyLoginCode: kept per user and sent with later logins on this device. */
  deviceToken?: string | null;
  deviceTokenExpiresAt?: string | null;
}

/** Login answer for a device that is not trusted yet: a one-time code went to the merchant point's contact. */
export interface LoginChallenge {
  otpRequired: true;
  challengeId: string;
  expiresInSeconds: number;
  /** Masked registered email of the merchant point. */
  sentToEmail: string;
  resendsLeft: number;
}

/** Response body from POST `/api/Login/RefreshToken` */
export interface RefreshTokenResponse {
  token: string;
  refreshToken: string;
  expiredate?: string;
}

export interface ApiResult<T> {
  success: boolean;
  data: T | null;
  errorCode?: string;
  errorMessage?: string;
  validationErrors?: unknown;
}
