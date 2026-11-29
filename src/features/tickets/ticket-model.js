// Illustrative categories and zones only, not official EMS Stadium inventory.
export const classes = [
  { id: "gallery", name: "Gallery", color: "#c3a457", description: "General viewing" },
  { id: "beacons", name: "Beacons", color: "#008f91", description: "Supporter end" },
  { id: "premium", name: "Premium", color: "#386eaa", description: "Touchline view" },
  { id: "vip", name: "VIP", color: "#9164a5", description: "Premium concept" },
];
export const zones = Array.from({ length: 20 }, (_, index) => {
  const group = Math.floor(index / 5);
  const tier = group % 2 === 0 ? "beacons" : index % 5 === 2 ? "vip" : index % 5 === 1 || index % 5 === 3 ? "premium" : "gallery";
  return { id: String.fromCharCode(65 + group) + String(index % 5 + 1).padStart(2, "0"),
    label: ["End A", "Gallery B", "End C", "Gallery D"][group], tier, index };
});
const point = (angle, rx, ry) => {
  const c = Math.cos(angle), s = Math.sin(angle);
  return [300 + Math.sign(c) * Math.pow(Math.abs(c), .72) * rx, 190 + Math.sign(s) * Math.pow(Math.abs(s), .72) * ry];
};
export function zonePath(index, innerRx, innerRy, outerRx, outerRy, gap = .025) {
  const start = -Math.PI / 4 + index * Math.PI / 10 + gap;
  const finish = -Math.PI / 4 + (index + 1) * Math.PI / 10 - gap;
  const outer = Array.from({ length: 13 }, (_, i) => point(start + (finish - start) * i / 12, outerRx, outerRy));
  const inner = Array.from({ length: 13 }, (_, i) => point(finish - (finish - start) * i / 12, innerRx, innerRy));
  return [...outer, ...inner].map(([x,y], i) => (i ? "L" : "M") + x.toFixed(2) + " " + y.toFixed(2)).join(" ") + " Z";
}
export function zoneLabel(index) {
  return point(-Math.PI/4 + (index+.5)*Math.PI/10, 224, 123);
}
export function clampQuantity(value) { return Math.min(6, Math.max(1, Number.isFinite(value) ? Math.round(value) : 1)); }
