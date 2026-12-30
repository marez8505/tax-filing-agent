import assert from "node:assert/strict";
import test from "node:test";
import { redactSensitive } from "./redact";

test("redacts SSN, bank, and date-of-birth fields at any depth", () => {
  const input = {
    firstName1: "Jane",
    ssn1: "123-45-6789",
    bankRouting: "021000021",
    bankAccount: "9876543210",
    dob1: "1980-01-01",
    nested: [{ ssn2: "987-65-4321", amount: 100 }],
  };

  const out = redactSensitive(input) as Record<string, any>;

  assert.equal(out.firstName1, "Jane");
  assert.equal(out.ssn1, "[REDACTED]");
  assert.equal(out.bankRouting, "[REDACTED]");
  assert.equal(out.bankAccount, "[REDACTED]");
  assert.equal(out.dob1, "[REDACTED]");
  assert.equal(out.nested[0].ssn2, "[REDACTED]");
  assert.equal(out.nested[0].amount, 100);
});

test("leaves unrelated values intact", () => {
  const out = redactSensitive({
    amount: 1234.5,
    filingStatus: "single",
    notes: "keep me",
  }) as Record<string, unknown>;

  assert.deepEqual(out, { amount: 1234.5, filingStatus: "single", notes: "keep me" });
});

test("handles primitives, null, and arrays without throwing", () => {
  assert.equal(redactSensitive("plain"), "plain");
  assert.equal(redactSensitive(null), null);
  assert.deepEqual(redactSensitive([{ token: "abc" }, 7]), [{ token: "[REDACTED]" }, 7]);
});