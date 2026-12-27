/**
 * Returns the value if it is a finite number above zero, otherwise throws.
 * Takes `unknown` because input often comes from forms or JSON, where the
 * compiler cannot help.
 *
 * @param name Input name used in the error message
 */
export function requirePositive(value: unknown, name: string): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive number, got ${show(value)}`);
  }
  return value;
}

/** Returns the value if it is a finite number, otherwise throws. */
export function requireFinite(value: unknown, name: string): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new RangeError(`${name} must be a number, got ${show(value)}`);
  }
  return value;
}

/** Returns the value if it is a finite number, zero or above, otherwise throws. */
export function requireNonNegative(value: unknown, name: string): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be zero or a positive number, got ${show(value)}`);
  }
  return value;
}

/** Returns the value if it is a number from 0 to 1, otherwise throws. */
export function requireFraction(value: unknown, name: string): number {
  if (requireNonNegative(value, name) > 1) {
    throw new RangeError(`${name} must be from 0 to 1, got ${show(value)}`);
  }
  return value as number;
}

/** Returns the value if it is an array, otherwise throws. */
export function requireArray<T>(value: readonly T[], name: string): readonly T[] {
  if (!Array.isArray(value)) {
    throw new RangeError(`${name} must be a list, got ${show(value)}`);
  }
  return value;
}

/** Returns the value if it is an object, otherwise throws. */
export function requireObject<T>(value: T, name: string): T {
  if (typeof value !== "object" || value === null) {
    throw new RangeError(`${name} must be an object, got ${show(value)}`);
  }
  return value;
}

/** Throws if a list of openings is given where it would otherwise be ignored. */
export function rejectOpenings(
  input: { windows?: unknown; doors?: unknown },
  names: readonly ("windows" | "doors")[],
  owner: string,
): void {
  for (const name of names) {
    if (input[name] !== undefined) throw new RangeError(`${owner} does not take ${name}`);
  }
}

/** Quotes text, so that "0.2" is not mistaken for the number 0.2. */
function show(value: unknown): string {
  return typeof value === "string" ? `"${value}"` : String(value);
}
