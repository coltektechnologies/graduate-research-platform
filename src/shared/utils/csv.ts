const escapeCell = (value: string | number) => {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

/** Builds CSV text from a header row and data rows. */
export const toCsv = (header: readonly string[], rows: (string | number)[][]): string =>
  [header, ...rows].map((row) => row.map(escapeCell).join(',')).join('\n');

/** Saves text as a file in the browser. */
export const downloadText = (fileName: string, text: string, type = 'text/csv'): void => {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
};
