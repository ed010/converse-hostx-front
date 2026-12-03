import { MerchantPercent } from "./merchantPercent.model";
import { MerchantArcaDetail } from "./merchantArcaDetail.model";
import { Domain } from "./domain.model";
import { Bank } from "./bank.model";
import { MerchantInfo } from "./merchantInfo.model";

export class Merchant {
  merchantId: number;
  payxToken: string;
  merchantInfo: MerchantInfo;
  bank: Bank;
  domain: Domain;
  mcc: string;
  merchantPercent: MerchantPercent;
  merchantGroup: number;
  merchantArcaDetails: MerchantArcaDetail;
  feeType: number;
  merchantType: number;
  isOffline: boolean;
  bankInternalTid: string;
  bankInternalMid: string;
  status: number;
  sphereOfActivity: string;
  canChangeComment: boolean;
  isEpg: boolean;
  /** Google Pay button shown on this merchant's payment pages (admin switch, off by default). */
  isGooglePayEnabled?: boolean;
  /** Apple Pay button shown on this merchant's payment pages (admin switch, off by default). */
  isApplePayEnabled?: boolean;
  /** Card binding (saved cards) allowed; Binding logins required when on. */
  isBindingEnabled?: boolean;
  /** Login code on new devices for this merchant's users. */
  isLoginVerificationEnabled?: boolean;
  currencies?: string[];
}
