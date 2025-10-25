import * as vscode from "vscode";
import { RunContext } from "../core/types";
import { ensureWorkspaceRoot } from "../core/workspace";

export function readRunContext(uri?: vscode.Uri): RunContext {
  const cfg = vscode.workspace.getConfiguration("ngschem");
  const collection = cfg.get<string>("collection") ?? "@schematics/angular";
  const nodeBin = cfg.get<string>("nodeBin") ?? "npx";
  
  // Obtener la raíz del workspace
  const workspaceRoot = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
  const cwd = workspaceRoot || cfg.get<string>("workspaceRootFallback") || "";
  
  if (!cwd) {
    throw new Error(
      "Abrí una carpeta de proyecto o configurá ngschem.workspaceRootFallback."
    );
  }
  
  // La ruta objetivo es donde se hizo click derecho, o la raíz si no hay uri
  const targetPath = uri?.fsPath ?? cwd;
  
  return { cwd, targetPath, collection, nodeBin };
}
