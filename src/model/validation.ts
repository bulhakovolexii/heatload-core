/**
 * Returns the value if it is a finite number above zero, otherwise throws.
 * Takes `unknown` because input often comes from forms or JSON, where the
 * compiler cannot help.
 *
 * @param name Input name used in the error message
 */
export function requirePositive(value: unknown, name: string): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive number, got ${String(value)}`);
  }
  return value;
}
