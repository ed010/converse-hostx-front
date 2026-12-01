import { Component, OnDestroy, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { Router } from "@angular/router";
import { TranslateService } from "@ngx-translate/core";
import { LoginService } from "src/app/services/login.service";
import {
  LoginChallenge,
  MerchantLoginResponse,
} from "src/app/models/merchant-login-response.model";

@Component({
  selector: "app-user-login",
  templateUrl: "./user-login.component.html",
  styleUrls: ["./user-login.component.scss"],
})
export class UserLoginComponent implements OnInit, OnDestroy {
  langText = "en";
  checkAM: boolean;
  checkRU: boolean;
  checkEN: boolean;

  registerForm!: FormGroup;
  loginForm!: FormGroup;

  showErrMessage: boolean = false;
  /** i18n key of the login error. */
  errMessage = "login.invalidCredentials";
  date: Date;

  // Second step on a new device (C-PAY to-do 11.26, item 6): the one-time code sent to the merchant's contact.
  codeForm!: FormGroup;
  challenge: LoginChallenge | null = null;
  secondsLeft = 0;
  codeError: string | null = null;
  codeErrorParams: Record<string, unknown> = {};
  verifying = false;
  resending = false;
  private codeExpiresAt = 0;
  private timer: ReturnType<typeof setInterval> | null = null;

  constructor(
    private translate: TranslateService,
    private router: Router,
    private formBuilder: FormBuilder,
    private authService: LoginService
  ) {}

  ngOnInit(): void {
    this.date = new Date();
    this.buildForms();
    if (localStorage.getItem("lang")) {
      localStorage.getItem("lang") == "ru"
        ? (this.langText = "ru")
        : localStorage.getItem("lang") == "am"
        ? (this.langText = "am")
        : "en";
      this.checkAM = localStorage.getItem("lang") == "am" ? true : false;
      this.checkRU = localStorage.getItem("lang") == "ru" ? true : false;
      this.checkEN = localStorage.getItem("lang") == "en" ? true : false;
      this.translate.use(localStorage.getItem("lang"));
    } else {
      this.translate.use("en");
    }
    if (localStorage.getItem("token")) {
      this.router.navigateByUrl("user/qr");
    }
    // this.registerForm = this.formBuilder.group({
    //   firstName: ["", Validators.required],
    //   lastname: ["", [Validators.required]],
    //   password: ["", [Validators.required, Validators.minLength(8)]],
    //   confirmPassword: ["", [Validators.required, Validators.minLength(8)]],
    //   phoneNumber: ["", [Validators.required, Validators.minLength(8)]],
    // });
  }

  buildForms() {
    this.loginForm = this.formBuilder.group({
      username: ["", Validators.required],
      password: ["", [Validators.required, Validators.minLength(6)]],
    });
    this.codeForm = this.formBuilder.group({
      code: ["", [Validators.required, Validators.pattern(/^\d{6}$/)]],
    });
  }

  ngOnDestroy(): void {
    this.stopTimer();
  }

  changeLang(lang: string) {
    this.langText = lang;
    this.checkAM = lang == "am" ? true : false;
    this.checkRU = lang == "ru" ? true : false;
    this.checkEN = lang == "en" ? true : false;
    localStorage.setItem("lang", lang);
    this.translate.use(lang);
  }

  loginUser() {
    if (this.loginForm.invalid) return;
    this.showErrMessage = false;
    this.authService.login(this.loginForm.value).subscribe({
      next: (res) => {
        if (this.authService.isChallenge(res)) {
          this.startCodeStep(res);
          return;
        }
        if (!this.authService.isAuthenticated(res)) {
          this.showLoginError("login.invalidCredentials");
          return;
        }
        this.finishLogin(res as MerchantLoginResponse);
      },
      error: (err) => {
        const code = err?.error?.errorCode;
        this.showLoginError(
          code === "OTP_CONTACT_MISSING"
            ? "login.otp.noContact"
            : code === "OTP_SEND_FAILED"
            ? "login.otp.sendFailed"
            : "login.invalidCredentials"
        );
      },
    });
  }

  verifyCode() {
    if (!this.challenge || this.codeForm.invalid || this.verifying) return;
    this.verifying = true;
    this.codeError = null;
    const code = String(this.codeForm.get("code").value).trim();
    this.authService.verifyLoginCode(this.challenge.challengeId, code).subscribe({
      next: (res) => {
        this.verifying = false;
        this.authService.saveDeviceToken(
          this.loginForm.get("username").value,
          res.deviceToken
        );
        this.finishLogin(res);
      },
      error: (err) => {
        this.verifying = false;
        this.handleCodeError(err);
      },
    });
  }

  resendCode() {
    if (!this.challenge || this.secondsLeft > 0 || this.resending) return;
    this.resending = true;
    this.codeError = null;
    this.authService.resendLoginCode(this.challenge.challengeId).subscribe({
      next: (res) => {
        this.resending = false;
        this.startCodeStep(res);
      },
      error: (err) => {
        this.resending = false;
        this.handleCodeError(err);
      },
    });
  }

  backToPassword() {
    this.stopTimer();
    this.challenge = null;
    this.codeError = null;
    this.codeForm.reset();
    this.loginForm.get("password").reset();
  }

  private startCodeStep(challenge: LoginChallenge) {
    this.challenge = challenge;
    this.codeForm.reset();
    this.codeError = null;
    this.codeExpiresAt = Date.now() + challenge.expiresInSeconds * 1000;
    this.tick();
    this.stopTimer();
    this.timer = setInterval(() => this.tick(), 1000);
  }

  private tick() {
    this.secondsLeft = Math.max(
      0,
      Math.ceil((this.codeExpiresAt - Date.now()) / 1000)
    );
    if (this.secondsLeft === 0) this.stopTimer();
  }

  private stopTimer() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private handleCodeError(err: any) {
    const code = err?.error?.errorCode;
    const message: string = err?.error?.errorMessage ?? "";
    this.codeErrorParams = {};
    switch (code) {
      case "INVALID_OTP":
        this.codeError = "login.otp.wrong";
        this.codeErrorParams = { left: (message.match(/\d+/) || ["0"])[0] };
        break;
      case "OTP_EXPIRED":
        this.codeError = "login.otp.expired";
        this.secondsLeft = 0;
        this.stopTimer();
        break;
      case "OTP_MAX_ATTEMPTS":
        this.codeError = "login.otp.maxAttempts";
        break;
      case "OTP_RESEND_TOO_EARLY":
        this.codeError = "login.otp.resendTooEarly";
        break;
      case "OTP_CONTACT_MISSING":
        this.codeError = "login.otp.noContact";
        break;
      case "OTP_SEND_FAILED":
        this.codeError = "login.otp.sendFailed";
        break;
      case "INVALID_PENDING_TOKEN":
      case "THE_USER_IS_BLOCKED":
        this.backToPassword();
        this.showLoginError(
          code === "INVALID_PENDING_TOKEN"
            ? "login.otp.sessionExpired"
            : "login.invalidCredentials"
        );
        break;
      default:
        this.codeError = "login.otp.sendFailed";
    }
  }

  private showLoginError(key: string) {
    this.errMessage = key;
    this.showErrMessage = true;
  }

  private finishLogin(res: MerchantLoginResponse) {
    this.stopTimer();
    this.authService.saveSession(res);
    this.router.navigateByUrl("user/qr");
  }
}
