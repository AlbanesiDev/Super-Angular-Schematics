import * as vscode from "vscode";

export function ensureWorkspaceRoot(uri?: vscode.Uri, fallback = ""): string {
  const ws = vscode.workspace.workspaceFolders?.[0];
  const cwd = uri?.fsPath ?? ws?.uri.fsPath ?? fallback;
  if (!cwd) {
    throw new Error(
      "Abrí una carpeta de proyecto o configurá ngschem.workspaceRootFallback."
    );
  }
  return cwd;
}
