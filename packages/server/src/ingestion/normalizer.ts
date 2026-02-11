import { AUSTIN_BOUNDS } from '@ecco/shared';

export function isValidCoord(lat: number, lng: number): boolean {
  return (
    lat >= AUSTIN_BOUNDS.lat.min &&
    lat <= AUSTIN_BOUNDS.lat.max &&
    lng >= AUSTIN_BOUNDS.lng.min &&
    lng <= AUSTIN_BOUNDS.lng.max
  );
}

export function parseCoord(val: string | number | null | undefined): number | null {
  if (val == null || val === '') return null;
  const n = typeof val === 'number' ? val : parseFloat(val);
  return isNaN(n) ? null : n;
}

/**
 * Escape a value for safe inclusion in a DuckDB SQL string literal.
 * Wraps the result in single quotes. NULL-safe.
 */
export function sqlStr(val: string | null | undefined): string {
  if (val == null) return 'NULL';
  return `'${val.replace(/'/g, "''")}'`;
}

/**
 * Escape a numeric value for SQL. Returns 'NULL' for non-finite values.
 */
export function sqlNum(val: number | null | undefined): string {
  if (val == null || !isFinite(val)) return 'NULL';
  return String(val);
}

/**
 * Parse an integer from a string or number. Returns null if invalid.
 */
export function parseIntSafe(val: string | number | null | undefined): number | null {
  if (val == null || val === '') return null;
  const n = typeof val === 'number' ? val : parseInt(val, 10);
  return isNaN(n) ? null : n;
}
