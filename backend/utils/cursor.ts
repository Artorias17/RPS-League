export function encodeAsCursor(nextId: string, createdBefore: number) {
  return Buffer.from(JSON.stringify({ nextId, createdBefore })).toString(
    "base64",
  );
}

/** Whether a client-sent cursor decodes to a string id and a valid date. */
export function isValidCursor(cursor: string) {
  try {
    const { nextId, createdBefore } = decodeCursor(cursor);
    return typeof nextId === "string" && !isNaN(createdBefore.getTime());
  } catch {
    return false;
  }
}

export function decodeCursor(cursor: string) {
  const decode = JSON.parse(
    Buffer.from(cursor, "base64").toString(),
  ) satisfies {
    nextId: string;
    createdBefore: number;
  };

  return {
    ...decode,
    createdBefore: new Date(decode.createdBefore),
  };
}
