// The digest mails everyone in one Resend request, so it can't run out of Cloudflare subrequests
// halfway through the list, and nobody is emailed twice on a retry.
import { test, afterEach, mock } from "node:test";
import assert from "node:assert/strict";
import { worker, env as baseEnv } from "./helpers/load-worker.mjs";

const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; mock.restoreAll(); });
const env = { ...baseEnv, RESEND_API_KEY: "re_test" };

function fakeBackend({ people = 30, batchStatus = 200, rejectIndex = -1 } = {}) {
  const seen = { requests: 0, batches: /** @type {any[][]} */ ([]), logs: /** @type {any[]} */ ([]), state: /** @type {Record<string, any>} */ ({}), batchStatus };
  const profiles = Array.from({ length: people }, (_, i) => ({ id: `id-${i}`, email: `Person${i}@Example.com`, role: "Superadmin" }));
  globalThis.fetch = async (input, init = {}) => {
    seen.requests += 1;
    const url = new URL(String(input));
    const body = init.body ? JSON.parse(String(init.body)) : null;
    if (url.hostname === "api.resend.com") {
      assert.equal(url.pathname, "/emails/batch");
      if (seen.batchStatus !== 200) return Response.json({ message: "Resend is down" }, { status: seen.batchStatus });
      seen.batches.push(body);
      const errors = rejectIndex >= 0 ? [{ index: rejectIndex, message: "bad address" }] : [];
      return Response.json({ data: body.map((/** @type {any} */ _, /** @type {number} */ i) => ({ id: String(i) })), errors });
    }
    if (url.pathname === "/rest/v1/profiles") return Response.json(profiles);
    if (url.pathname === "/auth/v1/admin/users") return Response.json({ users: [] });
    if (url.pathname === "/rest/v1/app_records" && init.method === "POST") {
      for (const row of body) if (row.module_name === "logs") seen.logs.push(row.data); else seen.state[row.record_key] = row.data;
      return new Response(null, { status: 201 });
    }
    const key = url.searchParams.get("record_key")?.replace(/^eq\./, "");
    return Response.json(key && seen.state[key] ? [{ data: seen.state[key] }] : []);
  };
  return seen;
}

test("30 people get the digest in one request, well under 50 subrequests", async () => {
  const seen = fakeBackend();
  const result = await worker.runWeeklyDigest(env);
  assert.equal(result.sent, 30);
  assert.equal(seen.batches.length, 1);
  assert.equal(seen.batches[0].length, 30);
  assert.equal(seen.logs.filter((log) => log.action === "Email sent").length, 30);
  assert.ok(seen.requests < 40, `${seen.requests} requests`);
  await worker.runWeeklyDigest(env);
  assert.equal(seen.batches.length, 1, "a retry emails nobody twice");
});

test("one bad address doesn't stop the others, and is left for a retry", async () => {
  const seen = fakeBackend({ people: 3, rejectIndex: 1 });
  assert.equal((await worker.runWeeklyDigest(env)).sent, 2);
  assert.deepEqual(seen.logs.filter((log) => log.action.startsWith("Email")).map((log) => log.action), ["Email sent", "Email failed", "Email sent"]);
  assert.deepEqual(seen.state["digest-progress-weekly"].sentEmails, ["person0@example.com", "person2@example.com"]);
});

test("if Resend refuses the batch the job fails (so it's retried) and nobody is marked as sent", async () => {
  const seen = fakeBackend({ people: 3, batchStatus: 500 });
  await assert.rejects(worker.runWeeklyDigest(env), /Resend is down/);
  seen.batchStatus = 200;
  assert.equal((await worker.runWeeklyDigest(env)).sent, 3);
});
