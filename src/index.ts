export type BarcodeStatus =
  | 'valid'
  | 'scientific-notation'
  | 'stripped-leading-zero'
  | 'invalid-check-digit'
  | 'invalid-length';

export interface BarcodeInspection {
  raw: string;
  format: string;
  status: BarcodeStatus;
  recovered: string | null;
  detail: string;
}

export function computeGs1CheckDigit(digitsWithoutCheck: string): number {
  const digits = digitsWithoutCheck.split('').map((d) => Number.parseInt(d, 10));
  let sum = 0;
  for (let i = digits.length - 1, pos = 0; i >= 0; i--, pos++) {
    sum += digits[i] * (pos % 2 === 0 ? 3 : 1);
  }
  return (10 - (sum % 10)) % 10;
}

export function isValidGs1Barcode(code: string): boolean {
  if (!/^\d{8}$|^\d{12}$|^\d{13}$|^\d{14}$/.test(code)) return false;
  const payload = code.slice(0, -1);
  const actual = Number.parseInt(code.slice(-1), 10);
  return computeGs1CheckDigit(payload) === actual;
}

export function inspectBarcode(rawInput: string): BarcodeInspection {
  const raw = rawInput.trim();
  if (/^\d+(?:\.\d+)?[eE][+-]?\d+$/.test(raw)) {
    return {
      raw,
      format: 'Corrupted (Excel)',
      status: 'scientific-notation',
      recovered: null,
      detail: 'Excel rounded this barcode into scientific notation and permanently truncated trailing digits.',
    };
  }
  const digits = raw.replace(/[\s-]/g, '');
  if (!/^\d+$/.test(digits)) {
    return { raw, format: 'Non-numeric', status: 'invalid-length', recovered: null, detail: 'Barcodes must contain only 8, 12, 13, or 14 numeric digits.' };
  }
  if (digits.length === 11 && isValidGs1Barcode(`0${digits}`)) {
    return { raw, format: 'UPC-A (11 digits)', status: 'stripped-leading-zero', recovered: `0${digits}`, detail: `Recovered 1 stripped leading zero -> 0${digits} (GS1 check digit verified).` };
  }
  if (digits.length === 10 && isValidGs1Barcode(`00${digits}`)) {
    return { raw, format: 'UPC-A (10 digits)', status: 'stripped-leading-zero', recovered: `00${digits}`, detail: `Recovered 2 stripped leading zeros -> 00${digits} (GS1 check digit verified).` };
  }
  const formatMap: Record<number, string> = { 8: 'EAN-8 / UPC-E', 12: 'UPC-A', 13: 'EAN-13', 14: 'GTIN-14' };
  const format = formatMap[digits.length];
  if (!format) {
    return { raw, format: `${digits.length} digits`, status: 'invalid-length', recovered: null, detail: `Expected 8, 12, 13, or 14 digits (got ${digits.length}).` };
  }
  const expected = computeGs1CheckDigit(digits.slice(0, -1));
  const actual = Number.parseInt(digits.slice(-1), 10);
  if (expected !== actual) {
    const fixed = `${digits.slice(0, -1)}${expected}`;
    return { raw, format, status: 'invalid-check-digit', recovered: fixed, detail: `Invalid check digit: ends in ${actual}, expected ${expected} (${fixed}).` };
  }
  return { raw, format, status: 'valid', recovered: digits, detail: `Valid ${format} (GS1 check digit ${actual} verified).` };
}
