import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  hashPasscode,
  parseConfiguredTeamUsers,
  signTeamSessionToken,
  verifyEnvCredentials,
  verifyPasscodeHash,
  verifyTeamSessionToken,
} from "./teamAuth.ts";

describe("Team Auth & Session Tokens", () => {
  it("parses TEAM_ACCESS_USERS JSON safely and verifies timing-safe credentials", () => {
    const prevUsers = process.env.TEAM_ACCESS_USERS;
    const prevShared = process.env.TEAM_PASSCODE;
    const prevSecret = process.env.TEAM_SESSION_SECRET;

    process.env.TEAM_ACCESS_USERS = JSON.stringify([
      { name: "Jaiakash", role: "Admin", passcode: "admin-pass-99" },
      { name: "Priya", role: "Counselor", passcode: "counsel-42" },
    ]);
    process.env.TEAM_PASSCODE = "shared-team-key";
    process.env.TEAM_SESSION_SECRET = "unit-test-hmac-secret-key-32-chars";

    try {
      const parsed = parseConfiguredTeamUsers();
      assert.equal(parsed.length, 2);

      const okUser = verifyEnvCredentials({
        name: "jaiakash",
        passcode: "admin-pass-99",
      });
      assert.deepEqual(okUser, {
        name: "Jaiakash",
        role: "Admin",
        authSource: "env_user",
      });

      const badPass = verifyEnvCredentials({
        name: "Jaiakash",
        passcode: "wrong-pass",
      });
      assert.equal(badPass, null);

      const sharedOk = verifyEnvCredentials({
        name: "Karthik",
        role: "Placement",
        passcode: "shared-team-key",
      });
      assert.deepEqual(sharedOk, {
        name: "Karthik",
        role: "Placement",
        authSource: "shared_passcode",
      });

      const token = signTeamSessionToken(okUser!);
      const verifiedToken = verifyTeamSessionToken(token);
      assert.equal(verifiedToken?.name, "Jaiakash");
      assert.equal(verifiedToken?.role, "Admin");

      // Tampering with token payload invalidates signature
      const parts = token.split(".");
      const tampered = `${parts[0]}a.${parts[1]}`;
      assert.equal(verifyTeamSessionToken(tampered), null);

      // Salted SHA-256 member passcode hashing & verification
      const digest = hashPasscode("member-secret-99");
      assert.ok(digest.startsWith("sha256$"));
      assert.ok(!digest.includes("member-secret-99"));
      assert.equal(verifyPasscodeHash(digest, "member-secret-99"), true);
      assert.equal(verifyPasscodeHash(digest, "wrong-secret"), false);
      assert.equal(verifyPasscodeHash("legacy-plain", "legacy-plain"), true);

      // Removing env_user from TEAM_ACCESS_USERS revokes existing token immediately
      process.env.TEAM_ACCESS_USERS = JSON.stringify([
        { name: "Priya", role: "Counselor", passcode: "counsel-42" },
      ]);
      assert.equal(verifyTeamSessionToken(token), null);
    } finally {
      process.env.TEAM_ACCESS_USERS = prevUsers;
      process.env.TEAM_PASSCODE = prevShared;
      process.env.TEAM_SESSION_SECRET = prevSecret;
    }
  });
});
