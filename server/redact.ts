// Recursively redacts sensitive fields from objects before they are written to logs.
// The app stores SSNs, dates of birth, and bank routing/account numbers, and the
// request logger currently serializes whole JSON responses.
const SENSITIVE_KEY =
  /(ssn|social[_-]?security|bank[_-]?(account|routing)|account[_-]?number|routing[_-]?number|date[_-]?of[_-]?birth|(^|[^a-z])dob\d*($|[^a-z])|password|passwd|secret|token|api[_-]?key)/i;

export function redactSensitive(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => redactSensitive(item));
  }

  if (value && typeof value === "object") {
    const source = value as Record<string, unknown>;
    const output: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(source)) {
      output[key] = SENSITIVE_KEY.test(key) ? "[REDACTED]" : redactSensitive(val);
    }
    return output;
  }

  return value;
}