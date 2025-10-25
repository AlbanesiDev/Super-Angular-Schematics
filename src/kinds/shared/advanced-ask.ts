import { askText } from "../../core/ui";

export async function askOptionalText(title: string) {
  return (await askText(title)) ?? "";
}
export function req(v?: string) {
  return !v?.trim() ? "Required" : undefined;
}
