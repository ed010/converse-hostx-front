// This file can be replaced during build by using the `fileReplacements` array.
// `ng build ---prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,
  // Empty = same-origin / reverse-proxy. Set when calling API on another host.
  apiBaseUrl: "http://localhost:8080",
  // apiBaseUrl: "https://payxapi-test.conversebank.am",
  // "To home page" on the 404 / transaction-not-found pages.
  homeUrl: "/",
};

/*
 * In development mode, to ignore zone related error stack frames such as
 * `zone.run`, `zoneDelegate.invokeTask` for easier debugging, you can
 * import the following file, but please comment it out in production mode
 * because it will have performance impact when throw error
 */
// import 'zone.js/dist/zone-error';  // Included with Angular CLI.
