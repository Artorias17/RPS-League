export type ValidationRules<T> = {
  [K in keyof T]?: (value: T[K]) => boolean;
};
