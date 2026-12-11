// The collection form's "itemized total exceeds Net Amount" check works in whole centavos.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../public/scripts/modules.js", import.meta.url), "utf8");
const pick = (/** @type {RegExp} */ re) => /** @type {RegExpExecArray} */ (re.exec(source))[0];
const exceeded = new Function(`${pick(/function roundMoney\(.*\n/)}${pick(/function paymentRequestNetAmountExceeded[\s\S]*?\n}\n/)}return paymentRequestNetAmountExceeded;`)();
const rows = (/** @type {number[]} */ ...amounts) => amounts.map((amount) => ({ amount }));

test("equal amounts are never over, whatever the floating-point residue", () => {
  assert.equal(exceeded(rows(24776.79, 149.9), 24926.69), false);
  assert.equal(exceeded(rows(0.1, 0.2), 0.3), false);
});
test("one centavo over is still refused", () => {
  assert.equal(exceeded(rows(24776.79, 149.91), 24926.69), true);
});
