/**
 * Validador para nombres de archivos sin extensión ni sufijo
 */
export function validateFileName(value?: string): string | undefined {
  if (!value?.trim()) {
    return "Required";
  }
  // Validar que no tenga extensión
  if (value.includes(".")) {
    return 'No extension allowed, example: "products" or "pages/products"';
  }
  return undefined;
}

/**
 * Validador para campos requeridos
 */
export function required(value?: string): string | undefined {
  return !value?.trim() ? "Required" : undefined;
}
