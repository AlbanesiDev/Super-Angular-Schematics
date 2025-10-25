import * as vscode from "vscode";
import * as path from "path";
import * as fs from "fs";
import { RunContext, OptionAction } from "../../core/types";
import { askText, pick } from "../../core/ui";
import { runSchematic } from "../../core/runner";
import { filterArgsByCollection } from "../../core/args";
import { askAdvancedOptions } from "./advanced";
import { validateFileName } from "../shared/validators";

export async function serviceWizard(ctx: RunContext) {
  // 1. Obtener el path relativo desde donde se hizo click derecho
  // Si targetPath es un archivo, usar su directorio padre
  let targetDir = ctx.targetPath;
  if (fs.existsSync(targetDir) && fs.statSync(targetDir).isFile()) {
    targetDir = path.dirname(targetDir);
  }

  const relativePath = path.relative(ctx.cwd, targetDir);
  const currentPath = relativePath || ".";

  // 2. Pedir el nombre del archivo con el current path en el placeholder
  const fileName = await vscode.window.showInputBox({
    prompt: `What file name do you want? No extension or suffix, example: "products" or "pages/products"`,
    placeHolder: `Current path: ${currentPath}`,
    validateInput: validateFileName,
  });

  if (!fileName) {
    return; // Usuario canceló
  }

  // 3. Mostrar opciones: Confirm, Advanced Options, Cancel
  let advancedArgs: Record<string, any> = {};
  let action: OptionAction | undefined;

  do {
    const actionPick = await pick<{ label: string; value: OptionAction }>(
      [
        { label: "✓ Confirm", value: "confirm" },
        { label: "⚙ Advanced Options", value: "advanced" },
        { label: "✗ Cancel", value: "cancel" },
      ],
      "Choose an action"
    );

    action = actionPick?.value;

    if (action === "cancel") {
      return; // Usuario canceló
    }

    if (action === "advanced") {
      // Mostrar opciones avanzadas
      const newArgs = await askAdvancedOptions(advancedArgs);
      if (newArgs) {
        advancedArgs = newArgs;
      }
      // Volver a mostrar el menú de acciones
      action = undefined;
    }
  } while (!action);

  // 4. Ejecutar el schematic
  // Separar opciones de post-procesamiento de argumentos del CLI
  const { suffix, fileNameSuffix, ...cliArgs } = advancedArgs;

  const argsObj: Record<string, any> = {
    name: fileName,
    path: currentPath,
    ...cliArgs,
  };

  const finalArgs = filterArgsByCollection(ctx.collection, "service", argsObj);

  // Opciones de post-procesamiento (solo si tienen valores)
  const postProcessOptions: { suffix?: string; fileNameSuffix?: string } = {};
  if (suffix) {
    postProcessOptions.suffix = suffix;
  }
  if (fileNameSuffix) {
    postProcessOptions.fileNameSuffix = fileNameSuffix;
  }

  await runSchematic(ctx, "service", finalArgs, Object.keys(postProcessOptions).length > 0 ? postProcessOptions : undefined);
}
