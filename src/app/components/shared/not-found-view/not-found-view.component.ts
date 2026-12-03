import { Component, Input } from "@angular/core";
import { environment } from "src/environments/environment";

/**
 * Payer-facing "not found" screen (C-PAY to-do 11.26, item 8; Figma "Page not found", node 2703-5172): the 404
 * artwork on the light blue background, a translated message in a glass pill and a "To home page" button. Used by
 * the 404 page and the "transaction not found" page; only the message differs.
 */
@Component({
  selector: "app-not-found-view",
  templateUrl: "./not-found-view.component.html",
  styleUrls: ["./not-found-view.component.scss"],
})
export class NotFoundViewComponent {
  /** i18n key of the message shown in the pill. */
  @Input() messageKey = "notFound.pageNotFound";

  /** Where "To home page" goes: https://pay.conversebank.am in production. */
  readonly homeUrl = environment.homeUrl;
}
