import assert from "node:assert/strict";
import test from "node:test";
import express from "express";
import type { AddressInfo } from "node:net";
import { once } from "node:events";
import { createRequestLogger } from "./logger";

async function runSensitiveRequest(): Promise<string[]> {
  const lines: string[] = [];
  const app = express();
  app.use(createRequestLogger((message) => lines.push(message)));
  app.post("/api/profiles", (_req, res) => {
    res.status(201).json({ ssn1: "123-45-6789", bankAccount: "9876543210", firstName1: "Jane" });
  });

  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");

  try {
    const { port } = server.address() as AddressInfo;
    const res = await fetch(`http://127.0.0.1:${port}/api/profiles`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({}),
    });
    assert.equal(res.status, 201);
    await new Promise((resolve) => setTimeout(resolve, 50));
  } finally {
    server.close();
  }

  return lines;
}

test("API log lines redact SSN and bank account values", async () => {
  const lines = await runSensitiveRequest();
  const line = lines.find((entry) => entry.includes("POST /api/profiles"));

  assert.ok(line, "expected an /api log line");
  assert.match(line, /\[REDACTED\]/);
  assert.doesNotMatch(line, /123-45-6789/);
  assert.doesNotMatch(line, /9876543210/);
  assert.match(line, /Jane/);
});