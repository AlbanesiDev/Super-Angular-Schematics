import * as vscode from "vscode";

export async function pick<T extends { label: string; value: any }>(
  items: T[],
  title: string
) {
  return vscode.window.showQuickPick(
    items.map((i) => ({ label: i.label, value: i.value })),
    { title }
  ) as Promise<{ label: string; value: any } | undefined>;
}

export async function askText(
  prompt: string,
  validate?: (s?: string) => string | undefined
) {
  return vscode.window.showInputBox({ prompt, validateInput: validate });
}
