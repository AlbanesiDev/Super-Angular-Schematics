import * as fs from "fs";
import * as path from "path";
import * as vscode from "vscode";

/**
 * Información del archivo generado
 */
export interface GeneratedFileInfo {
  originalPath: string;
  newPath?: string;
  suffix?: string;
  fileNameSuffix?: string;
}

/**
 * Renombra un archivo aplicando el fileNameSuffix personalizado
 */
export async function renameGeneratedFile(
  filePath: string,
  fileNameSuffix: string
): Promise<string> {
  console.log(`[renameGeneratedFile] Original path: ${filePath}`);
  console.log(`[renameGeneratedFile] File name suffix: ${fileNameSuffix}`);
  
  const dir = path.dirname(filePath);
  const ext = path.extname(filePath); // .ts
  const baseName = path.basename(filePath, ext); // name.service
  
  console.log(`[renameGeneratedFile] Dir: ${dir}`);
  console.log(`[renameGeneratedFile] Ext: ${ext}`);
  console.log(`[renameGeneratedFile] Base name: ${baseName}`);

  // Remover el sufijo actual (ej: .service)
  const nameWithoutSuffix = baseName.replace(/\.[^.]+$/, "");
  console.log(`[renameGeneratedFile] Name without suffix: ${nameWithoutSuffix}`);

  // Asegurar que fileNameSuffix tenga punto al inicio
  const normalizedSuffix = fileNameSuffix.startsWith(".")
    ? fileNameSuffix
    : `.${fileNameSuffix}`;
  console.log(`[renameGeneratedFile] Normalized suffix: ${normalizedSuffix}`);

  // Construir nuevo nombre
  const newFileName = `${nameWithoutSuffix}${normalizedSuffix}${ext}`;
  const newPath = path.join(dir, newFileName);
  console.log(`[renameGeneratedFile] New path: ${newPath}`);

  // Renombrar archivo principal
  if (fs.existsSync(filePath)) {
    fs.renameSync(filePath, newPath);
    console.log(`[renameGeneratedFile] Main file renamed successfully`);
  } else {
    console.log(`[renameGeneratedFile] WARNING: Original file not found`);
  }

  // Renombrar archivo .spec.ts si existe
  const specPath = filePath.replace(/\.ts$/, ".spec.ts");
  if (fs.existsSync(specPath)) {
    const newSpecName = `${nameWithoutSuffix}${normalizedSuffix}.spec${ext}`;
    const newSpecPath = path.join(dir, newSpecName);
    fs.renameSync(specPath, newSpecPath);
    console.log(`[renameGeneratedFile] Spec file renamed successfully`);
  }

  return newPath;
}

/**
 * Modifica el nombre de la clase en el archivo TypeScript
 */
export async function modifyClassName(
  filePath: string,
  newSuffix: string
): Promise<void> {
  console.log(`[modifyClassName] Processing: ${filePath}`);
  console.log(`[modifyClassName] New suffix: ${newSuffix}`);
  
  if (!fs.existsSync(filePath)) {
    console.log(`[modifyClassName] File not found: ${filePath}`);
    return;
  }

  let content = fs.readFileSync(filePath, "utf8");
  console.log(`[modifyClassName] File content length: ${content.length}`);

  // Buscar la declaración de clase (ej: export class TestService)
  const classRegex = /export\s+class\s+(\w+)(\s+implements\s+[^{]+)?(\s*{)/;
  const match = content.match(classRegex);

  if (match) {
    const oldClassName = match[1];
    console.log(`[modifyClassName] Found class: ${oldClassName}`);

    // Remover sufijo actual (ej: Service)
    let baseName = oldClassName;
    const commonSuffixes = [
      "Service",
      "Component",
      "Directive",
      "Pipe",
      "Guard",
      "Resolver",
      "Interceptor",
    ];
    for (const suffix of commonSuffixes) {
      if (oldClassName.endsWith(suffix)) {
        baseName = oldClassName.slice(0, -suffix.length);
        console.log(`[modifyClassName] Removed suffix '${suffix}', base name: ${baseName}`);
        break;
      }
    }

    // Capitalizar el nuevo sufijo si no está capitalizado
    const capitalizedSuffix =
      newSuffix.charAt(0).toUpperCase() + newSuffix.slice(1);
    const newClassName = `${baseName}${capitalizedSuffix}`;
    
    console.log(`[modifyClassName] New class name: ${newClassName}`);

    // Reemplazar todas las ocurrencias del nombre de clase
    const beforeReplace = content;
    content = content.replace(
      new RegExp(`\\b${oldClassName}\\b`, "g"),
      newClassName
    );
    
    if (content === beforeReplace) {
      console.log(`[modifyClassName] WARNING: No replacements made`);
    } else {
      console.log(`[modifyClassName] Replacements successful`);
      fs.writeFileSync(filePath, content, "utf8");
      console.log(`[modifyClassName] File written successfully`);
    }
  } else {
    console.log(`[modifyClassName] No class found in file`);
  }
}

/**
 * Post-procesa el archivo generado aplicando las personalizaciones
 */
export async function postProcessGeneratedFile(
  filePath: string,
  options: {
    suffix?: string;
    fileNameSuffix?: string;
  }
): Promise<string> {
  console.log(`[postProcessGeneratedFile] Starting post-processing...`);
  console.log(`[postProcessGeneratedFile] File path: ${filePath}`);
  console.log(`[postProcessGeneratedFile] Options:`, options);
  
  let currentPath = filePath;

  // Aplicar cambio de nombre de clase si se especificó suffix
  if (options.suffix) {
    console.log(`[postProcessGeneratedFile] Applying class name suffix: ${options.suffix}`);
    await modifyClassName(currentPath, options.suffix);
  }

  // Aplicar cambio de nombre de archivo si se especificó fileNameSuffix
  if (options.fileNameSuffix) {
    console.log(`[postProcessGeneratedFile] Applying file name suffix: ${options.fileNameSuffix}`);
    currentPath = await renameGeneratedFile(currentPath, options.fileNameSuffix);
  }

  console.log(`[postProcessGeneratedFile] Post-processing complete. Final path: ${currentPath}`);
  return currentPath;
}
