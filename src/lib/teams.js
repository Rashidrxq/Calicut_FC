// Shared club identity metadata; presentation policies remain component-specific.
export const clubName = "Calicut FC";
const teams = Object.freeze({
  "Calicut FC": Object.freeze({ crest: "crest.webp", code: "CFC" }),
  "Forca Kochi FC": Object.freeze({ crest: "kochi.webp", code: "FKC" }),
  "Kannur Warriors FC": Object.freeze({ crest: "opponents/kannur.webp", code: "KWF" }),
  "Thiruvananthapuram Kombans FC": Object.freeze({ crest: "opponents/kombans.webp", code: "TKF" }),
  "Thrissur Magic FC": Object.freeze({ crest: "opponents/thrissur.webp", code: "TMF" }),
  "Malappuram FC": Object.freeze({ crest: "opponents/malappuram.webp", code: "MFC" }),
});
export function teamIdentity(name) { return Object.hasOwn(teams, name) ? teams[name] : null; }
// Retain the historical compact scoreboard's two-badge presentation.
export function scoreboardCrest(name) { return name === clubName || name === "Forca Kochi FC" ? teamIdentity(name).crest : undefined; }
// Fixture cards show opponents only; preserve their initials fallback.
export function fixtureBadge(name) { const team = name === clubName ? null : teamIdentity(name); return team ? [team.crest, team.code] : [null, name.slice(0, 3)]; }
