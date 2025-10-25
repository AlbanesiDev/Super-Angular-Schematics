import * as vscode from "vscode";
import { readRunContext } from "../config/settings";
import { openWizardFor } from "../kinds";
import { SchematicKind } from "../core/types";
import { hasAngular } from "../core";

export function activate(context: vscode.ExtensionContext) {
  const openCmd = vscode.commands.registerCommand(
    "ngschem.open",
    async (uri?: vscode.Uri) => {
      try {
        const ctx = readRunContext(uri);
        const isAngularProject = await hasAngular(ctx.cwd);

        // Opciones según si existe Angular o no
        const options: SchematicKind[] = isAngularProject
          ? [
              "service",
              "component",
              "directive",
              "pipe",
              "guard",
              "resolver",
              "interceptor",
              "routes",
              "legacy",
              "interface",
              "class",
            ]
          : ["interface", "class"];

        // Crear items según el tipo de proyecto
        const items: Array<{ label: string; value: SchematicKind }> = [];

        if (isAngularProject) {
          // Opciones de Angular
          items.push(
            { label: "Service", value: "service" },
            { label: "Component", value: "component" },
            { label: "Directive", value: "directive" },
            { label: "Pipe", value: "pipe" },
            { label: "Guard", value: "guard" },
            { label: "Resolver", value: "resolver" },
            { label: "Interceptor", value: "interceptor" },
            { label: "Routes", value: "routes" },
            { label: "Legacy", value: "legacy" }
          );
        }

        // Opciones legacy (siempre disponibles)
        items.push(
          { label: "Interface", value: "interface" },
          { label: "Class", value: "class" }
        );

        const pick = (await vscode.window.showQuickPick(items as any, {
          title: "What schematic do you want to generate?",
        })) as any;

        if (!pick?.value) {
          return;
        }
        await openWizardFor(pick.value as SchematicKind, ctx);
      } catch (e: any) {
        vscode.window.showErrorMessage(e?.message ?? String(e));
      }
    }
  );

  context.subscriptions.push(openCmd);
}

export function deactivate() {}
