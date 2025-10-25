import * as vscode from "vscode";
import * as path from "path";
import * as fs from "fs";

/**
 * Detecta si el workspace actual tiene Angular instalado
 * buscando angular.json o package.json con @angular/core
 */
export async function hasAngular(workspaceRoot: string): Promise<boolean> {
  // Verificar si existe angular.json
  const angularJsonPath = path.join(workspaceRoot, "angular.json");
  if (fs.existsSync(angularJsonPath)) {
    return true;
  }

  // Verificar si existe package.json con @angular/core
  const packageJsonPath = path.join(workspaceRoot, "package.json");
  if (fs.existsSync(packageJsonPath)) {
    try {
      const content = fs.readFileSync(packageJsonPath, "utf8");
      const pkg = JSON.parse(content);
      const deps = {
        ...pkg.dependencies,
        ...pkg.devDependencies,
      };
      return !!deps["@angular/core"];
    } catch (e) {
      // Si hay error al parsear, asumir que no hay Angular
      return false;
    }
  }

  return false;
}
