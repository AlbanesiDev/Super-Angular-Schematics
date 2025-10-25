import { allow } from "../config";
import { SchematicKind } from "./types";

export function toArgs(obj: Record<string, any>): string[] {
  const out: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === "" || v === false) {
      continue;
    }
    if (v === true) {
      out.push(`--${k}`);
    } else {
      out.push(`--${k}=${v}`);
    }
  }
  return out;
}

export function filterArgsByCollection(
  collection: string,
  kind: SchematicKind,
  argsObj: Record<string, any>
): string[] {
  const allowed = allow[collection]?.[kind];
  if (!allowed) {
    return toArgs(argsObj); // si no hay matriz, salir “best effort”
  }
  const filtered: Record<string, any> = {};
  for (const [k, v] of Object.entries(argsObj)) {
    if (allowed.has(k)) {
      filtered[k] = v;
    }
  }
  return toArgs(filtered);
}
