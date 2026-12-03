import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";

/** Settings → Login verification: the login code on new devices for every merchant. */
export interface LoginVerificationSettings {
  requiredForAll: boolean;
  updatedAt?: string;
  updatedBy?: string | null;
}

@Injectable({
  providedIn: "root",
})
export class LoginVerificationService {
  constructor(private http: HttpClient) {}

  /** Admin: the "all merchants" switch. */
  getSettings() {
    return this.http.get<LoginVerificationSettings>("/api/LoginVerification/Settings");
  }

  updateSettings(requiredForAll: boolean) {
    return this.http.put<LoginVerificationSettings>("/api/LoginVerification/Settings", {
      requiredForAll,
    });
  }

  /** Admin: the login code for one merchant's users (used while the "all merchants" switch is off). */
  setMerchantEnabled(merchantId: number, enabled: boolean) {
    return this.http.put("/api/v1/Merchant/SetLoginVerification", { merchantId, enabled });
  }
}
