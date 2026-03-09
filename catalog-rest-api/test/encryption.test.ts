import { beforeAll, describe, expect, it, test } from "bun:test";

import { decryptString, encryptString } from "../src/utils/auth/encryption";
import { extractUserFromJWT } from "../src/utils/auth/jwt";

describe("extractUserFromJWT", async () => {
  const testInputToken =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyIjp7ImlkIjoiMHg4YTU4NDdmZDBlNTkyYjA1OGMwMjZjNWZkYzMyMmFlZTgzNGI4N2Y1IiwibmFtZSI6IkNPTVBVVEVSIERBVEEiLCJoYW5kbGUiOiJjb21wdXRlcmRhdGEiLCJlbWFpbCI6ImNvbXB1dGVyZGF0YUBjb21wdXRlcmRhdGEuY28iLCJkZXNjcmlwdGlvbiI6ImVsZWN0cm9uaWMgbXVzaWMgbWFuLCBzZiBjYS4iLCJwaWN0dXJlX3VyaSI6ImlwZnM6Ly9iYWZ5YmVpaGpmdzdmeWZmZG8zbWNkZWloeXpyd3d6dDNmd2FuM3JsY3hkNDQ1dXA0MmdvZnoyZXpjdSIsImlzQXJ0aXN0Ijp0cnVlLCJpc0N1cmF0b3IiOmZhbHNlLCJpc0VtYWlsVmVyaWZpZWQiOmZhbHNlLCJhY2NlcHRzX3N5c3RlbV9lbWFpbHMiOnRydWV9LCJ1c2VySWQiOiIweDhhNTg0N2ZkMGU1OTJiMDU4YzAyNmM1ZmRjMzIyYWVlODM0Yjg3ZjUiLCJodHRwczovL2hhc3VyYS5pby9qd3QvY2xhaW1zIjp7IngtaGFzdXJhLXVzZXItaWQiOiIweDhhNTg0N2ZkMGU1OTJiMDU4YzAyNmM1ZmRjMzIyYWVlODM0Yjg3ZjUiLCJ4LWhhc3VyYS1kZWZhdWx0LXJvbGUiOiJ1c2VyIiwieC1oYXN1cmEtYWxsb3dlZC1yb2xlcyI6WyJ1c2VyIiwic2VsZiJdfSwiaWF0IjoxNzA5NzUxMTgzfQ.hxVTGAskt4HO-YpRizRkQnb7Jt5h2cNNKoYK3kcT2gY";

  it("should succesfully encrypt a string token using aes-256-gcm", async () => {
    const encrypted = encryptString(testInputToken);
    expect(encrypted).toBeDefined();
  });

  it("should succesfully decrypt a string token using aes-256-gcm and produce a usable JWT", async () => {
    const encrypted = encryptString(testInputToken);
    const decrypted = decryptString(
      encrypted.encrypted,
      encrypted.iv,
      encrypted.authTag,
    );
    expect(decrypted).toBeDefined();

    const user = extractUserFromJWT(decrypted);
    expect(user).toBeDefined();
  });
});
