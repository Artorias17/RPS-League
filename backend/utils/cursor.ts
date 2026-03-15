export function encodeAsCursor(nextId: string, createdBefore: number) {
  return Buffer.from(JSON.stringify({ nextId, createdBefore })).toString(
    "base64",
  );
}

export function decodeCursor(cursor: string) {
  return JSON.parse(Buffer.from(cursor, "base64").toString()) satisfies {
    nextId: string;
    createdBefore: number;
  };
}
