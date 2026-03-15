export function validateQueryParams<T extends Record<string, any>>(
  params: T,
  validationRules: Partial<Record<keyof T, (value: any) => boolean>>,
  errorHandler?: (message: string) => void,
): T {
  for (const key in validationRules) {
    const rule = validationRules[key];
    if (rule && !rule(params[key])) {
      if (errorHandler) errorHandler(`Invalid value for ${key}`);
      return {} as T;
    }
  }
  return params;
}
