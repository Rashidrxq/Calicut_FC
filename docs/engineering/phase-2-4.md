# Phase 2.4 — feature-local state controllers

Phase 2.3 CI passed at 52dd91e. Extracted useTicketCheckout, useStorePreview and useSupporterAccount without moving state ownership outside the existing page instance. Retain existing effects, refs, initial values, handlers, validation, storage keys and DOM. Store receives its existing product dataset; account and ticket hooks retain existing demo models. MonthlyVote already uses a dedicated state hook. No global state library, provider, backend or new dependency. Inventory increases to 94 feature files. Existing regression gates must pass before certification. Remaining state review includes smaller components, shared theme and storage boundary audit; no need to centralize transient UI state.

## Final state and lifecycle audit

All three CI workflows passed at 078e8ea. Shared kit theme runtime extracted into a testable external store; retained SSR home snapshot, inline pre-paint bootstrap, DOM dataset, theme-color and drag behavior. Fixed unrelated sessionStorage clear events resetting the persistent kit; localStorage synchronization remains writeback-free. Four unit tests cover SSR/bootstrap contract, theme switching, cross-tab events, teardown and blocked persistence.

| Storage boundary | Data | Failure behavior |
| --- | --- | --- |
| local cfc:kit-theme | home/away | runtime theme still works |
| local cfc-store-preview-v1 | bag and favorites | in-memory preview |
| local cfc:demo-ticket-wallet:v1 | normalized demo passes | empty wallet or save failure |
| local cfc:potm:demo:v1:<month> | nominee slug | explicit voting failure |
| session cfc:account-preview:v1 | demo flag only | in-memory preview |
| session cfc:intro:v2 | intro seen flag | skip intro |

Reviewed registration and scout forms (transient state and validation), wallet clear flow, portrait fallback, ticket email preview, stadium drag, video carousel scroll/resize observer, crosshair media preference, sponsor laser wrapper, object URL revocation, next fixture timer, brand intro timeout/listeners and vote hook cleanup. Existing cleanup and component-local state retained where appropriate. Licensed animation engines were not refactored or exhaustively re-audited. No new persisted user data, global provider, dependencies or feature files; inventory remains 94. Final CI certification required.
