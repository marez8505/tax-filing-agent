import assert from "node:assert/strict";
import test from "node:test";
import { getBindHost } from "./config";

test("defaults to loopback when HOST is unset", () => {
  const saved = process.env.HOST;
  delete process.env.HOST;
  try {
    assert.equal(getBindHost(), "127.0.0.1");
  } finally {
    if (saved !== undefined) process.env.HOST = saved;
  }
});

test("honors an explicit HOST override", () => {
  const saved = process.env.HOST;
  process.env.HOST = "0.0.0.0";
  try {
    assert.equal(getBindHost(), "0.0.0.0");
  } finally {
    if (saved === undefined) delete process.env.HOST;
    else process.env.HOST = saved;
  }
});