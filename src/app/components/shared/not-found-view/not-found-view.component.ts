import { Component, Input } from "@angular/core";

/**
 * Payer-facing "not found" screen (C-PAY to-do 11.26, item 8): the 404 artwork on the light blue
 * background with a translated message in a glass pill. Used by the 404 page and the
 * "transaction not found" page; only the message differs.
 */
@Component({
  selector: "app-not-found-view",
  templateUrl: "./not-found-view.component.html",
  styleUrls: ["./not-found-view.component.scss"],
})
export class NotFoundViewComponent {
  /** i18n key of the message shown in the pill. */
  @Input() messageKey = "notFound.pageNotFound";
}
