export const sprites: {
  size(sheet: string): [number, number];
  count(sheet: string): number;
  draw(canvas: HTMLCanvasElement, sheet: string, n: number, who?: string): void;
};
