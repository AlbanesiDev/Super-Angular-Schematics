export type TypeVisibility = "public" | "private";
export type OptionAction = "confirm" | "advanced" | "cancel";

export type SchematicKind =
  | "service"
  | "component"
  | "directive"
  | "pipe"
  | "guard"
  | "resolver"
  | "interceptor"
  | "interface"
  | "class"
  | "routes"
  | "legacy";

export interface RunContext {
  cwd: string; // carpeta de trabajo (raíz del workspace)
  targetPath: string; // ruta donde se hizo click derecho
  collection: string; // p.ej. "@schematics/angular" o "@tu-org/mi-schematics"
  nodeBin: string; // p.ej. "npx -p @angular-devkit/schematics-cli@20 -p @schematics/angular@20"
}

export interface WizardResult {
  kind: SchematicKind;
  name: string;
  args: string[]; // flags ya filtrados y listos para runner
}
