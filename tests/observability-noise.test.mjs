// What reaches Cloudflare's error log: expected conditions stay out of it, and the cron stays
// within its subrequest budget.
import { test, describe, afterEach, mock } from "node:test";
import assert from "node:assert/strict";
import { worker, env } from "./helpers/load-worker.mjs";

const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; mock.restoreAll(); mock.timers.reset(); });

const USER = "11111111-1111-4111-8111-111111111111";
const SID = "aaaaaaaa-0000-4000-8000-111111111111";

/** @param {string} createdAt @param {string | null} revokedAt */
function fakeSession(createdAt, revokedAt = null) {
  globalThis.fetch = async (input) => {
    const path = new URL(String(input)).pathname;
    if (path === "/auth/v1/user") return Response.json({ id: USER, email: "a@example.com" });
    if (path === "/rest/v1/app_sessions") return Response.json([{ id: SID, revoked_at: revokedAt, created_at: createdAt, last_seen_at: new Date().toISOString() }]);
    return Response.json([]);
  };
}
const call = (/** @type {string} */ token) => worker.default.fetch(new Request("https://medlane.test/api/notifications", { headers: { authorization: `Bearer ${token}`, "x-medlane-session-id": SID } }), { ...env, SUPABASE_ANON_KEY: "anon" }, { waitUntil() {} });

describe("12-hour sign-out", () => {
  test("still answers 401 SESSION_EXPIRED_12H but isn't logged as an error", async () => {
    const errors = mock.method(console, "error", () => {});
    fakeSession(new Date(Date.now() - 13 * 60 * 60 * 1000).toISOString());
    const response = await call("expired-token");
    assert.equal(response.status, 401);
    assert.equal((await response.json()).error, "SESSION_EXPIRED_12H");
    assert.equal(errors.mock.callCount(), 0);
  });
  test("an expired access token (e.g. the live-update socket reconnecting) isn't logged either", async () => {
    const errors = mock.method(console, "error", () => {});
    globalThis.fetch = async () => Response.json({ message: "token is expired" }, { status: 401 });
    const response = await worker.default.fetch(new Request("https://medlane.test/api/live?sid=x", { headers: { upgrade: "websocket", "sec-websocket-protocol": "medlane-live, old-token" } }), { ...env, SUPABASE_ANON_KEY: "anon", LIVE_HUB: {} }, { waitUntil() {} });
    assert.equal(response.status, 401);
    assert.equal(errors.mock.callCount(), 0);
  });
  test("a revoked session is still logged", async () => {
    const errors = mock.method(console, "error", () => {});
    fakeSession(new Date().toISOString(), new Date().toISOString());
    assert.equal((await call("revoked-token")).status, 401);
    assert.equal(errors.mock.callCount(), 1);
  });
});

test("a reworded alert is one request for everyone who has it", async () => {
  /** @type {{ url: string, body: any }[]} */
  const patches = [];
  globalThis.fetch = async (input, init = {}) => { patches.push({ url: decodeURIComponent(String(input)), body: JSON.parse(String(init.body)) }); return new Response(null, { status: 204 }); };
  const update = (/** @type {string} */ id, /** @type {any} */ patch) => ({ user_id: id, notice_id: "GEN-low", patch });
  const result = await worker.applyNoticeFanOut(env, { inserts: [], updates: [update("a", { message: "x" }), update("b", { message: "x" }), update("c", { message: "x", read_at: null })] });
  assert.equal(result.updated, 3);
  assert.equal(patches.length, 2);
  assert.match(patches[0].url, /user_id=in\.\("a","b"\)&notice_id=eq\.GEN-low/);
  assert.deepEqual(patches[1].body, { message: "x", read_at: null });
});

test("missing activity_log: the cron never loads the audit entries, logs no error, warns once", async () => {
  mock.timers.enable({ apis: ["Date"], now: new Date("2026-12-09T02:05:00Z") }); // 10:05 Manila
  const errors = mock.method(console, "error", () => {});
  const warnings = mock.method(console, "warn", () => {});
  /** @type {string[]} */
  const urls = [];
  globalThis.fetch = async (input) => {
    const url = decodeURIComponent(String(input));
    urls.push(url);
    if (url.includes("/rest/v1/activity_log")) return Response.json({ message: "Could not find the table 'public.activity_log' in the schema cache" }, { status: 404 });
    return Response.json([]);
  };
  const cronEnv = { ...env, ASSETS: { fetch: async () => new Response("ok") } };
  await worker.runFiveMinuteScheduledTasks({}, cronEnv);
  await worker.mirrorAuditRows(cronEnv, [{ state_key: "test", module_name: "logs", record_key: "l1", data: { action: "Edited" } }]);
  const text = (/** @type {any} */ m) => m.mock.calls.map((/** @type {any} */ c) => String(c.arguments[0])).filter((/** @type {string} */ t) => /activity/i.test(t));
  assert.ok(urls.some((url) => url.includes("/rest/v1/activity_log?select=id&limit=1")));
  assert.equal(urls.some((url) => url.includes("module_name=eq.logs&select=record_key,state_key")), false);
  assert.deepEqual(text(errors), []);
  assert.equal(text(warnings).length, 1);
});
