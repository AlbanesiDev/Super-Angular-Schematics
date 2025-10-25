import * as vscode from "vscode";
import { askText } from "../../core/ui";

interface AdvancedOption {
  key: string;
  label: string;
  description: string;
  placeholder?: string;
}

const ADVANCED_OPTIONS: AdvancedOption[] = [
  {
    key: "suffix",
    label: "suffix",
    description: 'Suffix for the class name (for example "service")',
    placeholder: "Service",
  },
  {
    key: "fileNameSuffix",
    label: "fileNameSuffix",
    description: 'Suffix for the file name (for example ".service")',
    placeholder: ".service",
  },
];

export async function askAdvancedOptions(
  currentArgs: Record<string, any>
): Promise<Record<string, any> | undefined> {
  // Mostrar checkboxes con las opciones avanzadas
  const selectedOptions = await vscode.window.showQuickPick(
    ADVANCED_OPTIONS.map((opt) => ({
      label: opt.label,
      description: opt.description.split(".")[0], // Mostrar solo la primera parte
      picked: currentArgs[opt.key] !== undefined,
      option: opt,
    })),
    {
      title: "Select advanced options (Space to toggle, Enter to confirm)",
      canPickMany: true,
    }
  );

  if (!selectedOptions) {
    return undefined; // Usuario canceló
  }

  const newArgs: Record<string, any> = { ...currentArgs };

  // Limpiar opciones que no fueron seleccionadas
  for (const opt of ADVANCED_OPTIONS) {
    if (!selectedOptions.find((s) => s.option.key === opt.key)) {
      delete newArgs[opt.key];
    }
  }

  // Pedir valores para las opciones seleccionadas
  for (const selected of selectedOptions) {
    const opt = selected.option;

    // Si ya tiene un valor, mostrarlo
    const currentValue = newArgs[opt.key];
    const prompt = currentValue
      ? `--${opt.key}: ${opt.description} (Current: "${currentValue}")`
      : `--${opt.key}: ${opt.description}`;

    const value = await askText(prompt, undefined);

    if (value === undefined) {
      // Usuario canceló, mantener el valor actual si existe
      if (currentValue === undefined) {
        delete newArgs[opt.key];
      }
    } else if (value.trim() === "") {
      // Usuario dejó vacío, eliminar la opción
      delete newArgs[opt.key];
    } else {
      // Usuario ingresó un valor
      newArgs[opt.key] = value;
    }
  }

  return newArgs;
}
