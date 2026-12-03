import { Component, OnInit } from "@angular/core";
import { MatSnackBar } from "@angular/material/snack-bar";
import {
  LoginVerificationService,
  LoginVerificationSettings,
} from "src/app/services/loginVerification.service";

/**
 * Settings → Login verification: requires the emailed login code on new devices for every merchant. While it is off,
 * only merchants switched on individually (merchant page → Login code) get it.
 */
@Component({
  selector: "app-login-verification-settings",
  templateUrl: "./login-verification-settings.component.html",
  styleUrls: ["./login-verification-settings.component.scss"],
})
export class LoginVerificationSettingsComponent implements OnInit {
  settings: LoginVerificationSettings | null = null;
  requiredForAll = false;
  loading = false;
  saving = false;

  constructor(
    private loginVerificationService: LoginVerificationService,
    private _snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loading = true;
    this.loginVerificationService.getSettings().subscribe(
      (res) => {
        this.apply(res);
        this.loading = false;
      },
      (err) => {
        this.loading = false;
        this.showError(err);
      }
    );
  }

  save(): void {
    this.saving = true;
    this.loginVerificationService.updateSettings(this.requiredForAll).subscribe(
      (res) => {
        this.apply(res);
        this.saving = false;
        this._snackBar.open(
          res.requiredForAll
            ? "Login code is now required for all merchants."
            : "Login code is now required only for merchants switched on individually.",
          "",
          { duration: 4000 }
        );
      },
      (err) => {
        this.saving = false;
        this.showError(err);
      }
    );
  }

  get changed(): boolean {
    return !!this.settings && this.settings.requiredForAll !== this.requiredForAll;
  }

  private apply(res: LoginVerificationSettings): void {
    this.settings = res;
    this.requiredForAll = !!res.requiredForAll;
  }

  private showError(err: any): void {
    const message =
      err?.error?.errorMessage ?? err?.error?.message ?? err?.message ?? "Request failed";
    this._snackBar.open(message, "", { duration: 7000 });
  }
}
