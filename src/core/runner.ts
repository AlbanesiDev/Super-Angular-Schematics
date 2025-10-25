import * as vscode from "vscode";
import { exec } from "child_process";
import * as fs from "fs";
import * as path from "path";
import { RunContext, SchematicKind } from "./types";
import { postProcessGeneratedFile } from "./post-processor";

function schematicName(kind: SchematicKind): string {
  return kind;
}

/**
 * Detecta si Angular CLI está disponible en el proyecto
 */
function hasAngularCLI(cwd: string): boolean {
  const angularJsonPath = path.join(cwd, "angular.json");
  return fs.existsSync(angularJsonPath);
}

/**
 * Busca el archivo generado en el directorio
 */
function findGeneratedFile(
  cwd: string,
  fileName: string,
  kind: SchematicKind,
  customType?: string
): string | undefined {
  // Determinar el tipo/sufijo del archivo
  const fileType = customType || kind;
  
  const possibleExtensions = [
    `.${fileType}.ts`,
    `.${kind}.ts`,
    `.ts`,
  ];

  console.log(`[findGeneratedFile] Searching for: ${fileName}`);
  console.log(`[findGeneratedFile] In directory: ${cwd}`);
  console.log(`[findGeneratedFile] Possible extensions:`, possibleExtensions);

  // Buscar en el directorio actual
  for (const ext of possibleExtensions) {
    const filePath = path.join(cwd, `${fileName}${ext}`);
    console.log(`[findGeneratedFile] Checking: ${filePath}`);
    if (fs.existsSync(filePath)) {
      console.log(`[findGeneratedFile] FOUND: ${filePath}`);
      return filePath;
    }
  }

  // Buscar recursivamente en subdirectorios si fileName incluye path
  if (fileName.includes('/') || fileName.includes('\\')) {
    const baseName = path.basename(fileName);
    const dirName = path.dirname(fileName);
    const fullDir = path.join(cwd, dirName);
    
    console.log(`[findGeneratedFile] Searching in subdirectory: ${fullDir}`);
    
    for (const ext of possibleExtensions) {
      const filePath = path.join(fullDir, `${baseName}${ext}`);
      console.log(`[findGeneratedFile] Checking: ${filePath}`);
      if (fs.existsSync(filePath)) {
        console.log(`[findGeneratedFile] FOUND: ${filePath}`);
        return filePath;
      }
    }
  }

  console.log(`[findGeneratedFile] File NOT FOUND`);
  return undefined;
}

export async function runSchematic(
  ctx: RunContext,
  kind: SchematicKind,
  finalArgs: string[],
  postProcessOptions?: {
    suffix?: string;
    fileNameSuffix?: string;
  }
): Promise<string | undefined> {
  const name = schematicName(kind);
  const useAngularCLI = hasAngularCLI(ctx.cwd) && ctx.collection === "@schematics/angular";
  
  let cmd: string;
  if (useAngularCLI) {
    // Usar ng generate cuando Angular CLI está disponible
    cmd = `npx ng generate ${name} ${finalArgs.join(" ")}`;
  } else {
    // Usar schematics directamente
    cmd = `npx -p @angular-devkit/schematics-cli -p ${ctx.collection} schematics ${ctx.collection}:${name} ${finalArgs.join(" ")}`;
  }

  const ch = vscode.window.createOutputChannel("Angular Schematic");
  ch.show(true);
  ch.appendLine(`$ ${cmd}`);

  const generatedFilePath = await new Promise<string | undefined>((resolve, reject) => {
    exec(cmd, { cwd: ctx.cwd, windowsHide: true }, (err, stdout, stderr) => {
      if (stdout) {
        ch.appendLine(stdout);
      }
      if (stderr) {
        ch.appendLine(stderr);
      }
      if (err) {
        vscode.window.showErrorMessage(
          "Schematic failed. Revisá el panel 'Angular Schematic'."
        );
        reject(err);
      } else {
        vscode.window.showInformationMessage(
          "Schematic ejecutado correctamente ✅"
        );
        
        // Esperar un poco para asegurar que el archivo se haya escrito
        (async () => {
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          // Intentar encontrar el archivo generado
          let nameArg = finalArgs.find(arg => arg.startsWith('--name='))?.split('=')[1];
          if (!nameArg) {
            nameArg = finalArgs.find(arg => !arg.startsWith('--'));
          }
          const typeArg = finalArgs.find(arg => arg.startsWith('--type='))?.split('=')[1];
          const pathArg = finalArgs.find(arg => arg.startsWith('--path='))?.split('=')[1];
        
          ch.appendLine(`\n[DEBUG] Searching for generated file...`);
          ch.appendLine(`[DEBUG] nameArg: ${nameArg}`);
          ch.appendLine(`[DEBUG] typeArg: ${typeArg}`);
          ch.appendLine(`[DEBUG] pathArg: ${pathArg}`);
          ch.appendLine(`[DEBUG] cwd: ${ctx.cwd}`);
          ch.appendLine(`[DEBUG] postProcessOptions: ${JSON.stringify(postProcessOptions)}`);
          
          if (nameArg) {
            // Construir la ruta completa del archivo
            const fullFileName = pathArg ? path.join(pathArg, nameArg) : nameArg;
            ch.appendLine(`[DEBUG] fullFileName: ${fullFileName}`);
            
            let filePath = findGeneratedFile(ctx.cwd, fullFileName, kind, typeArg);
            ch.appendLine(`[DEBUG] Found file: ${filePath || 'NOT FOUND'}`);
            
            // Post-procesar si se especificaron opciones
            if (filePath && postProcessOptions && (postProcessOptions.suffix || postProcessOptions.fileNameSuffix)) {
              ch.appendLine(`[DEBUG] Post-processing with suffix=${postProcessOptions.suffix}, fileNameSuffix=${postProcessOptions.fileNameSuffix}`);
              try {
                filePath = await postProcessGeneratedFile(filePath, postProcessOptions);
                ch.appendLine(`[DEBUG] Post-processed file: ${filePath}`);
              } catch (error: any) {
                ch.appendLine(`[ERROR] Post-processing failed: ${error.message}`);
                console.error('[ERROR] Post-processing error:', error);
              }
            }
            
            resolve(filePath);
          } else {
            resolve(undefined);
          }
        })();
      }
    });
  });

  // Abrir el archivo generado automáticamente
  if (generatedFilePath) {
    const doc = await vscode.workspace.openTextDocument(generatedFilePath);
    await vscode.window.showTextDocument(doc);
  }

  return generatedFilePath;
}
