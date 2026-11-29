import type { Score, Coordinate } from "./contracts";
export function scoreTuple(value: unknown): Score {
  if (!Array.isArray(value) || value.length !== 2 || !value.every(n => typeof n === "number" && Number.isSafeInteger(n) && n >= 0)) throw new TypeError("Expected two nonnegative integer scores");
  return [value[0], value[1]];
}
export function coordinateTuple(value: unknown): Coordinate {
  if (!Array.isArray(value) || value.length !== 2 || !value.every(n => typeof n === "number" && Number.isFinite(n)) || Math.abs(value[0]) > 90 || Math.abs(value[1]) > 180) throw new TypeError("Expected valid latitude/longitude pair");
  return [value[0], value[1]];
}
