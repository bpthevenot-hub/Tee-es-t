const { test } = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");

test("le CSV navigateur protège les cellules du tableur et conserve les nombres", async () => {
  const { build } = await import("vite");
  const bundle = await build({
    logLevel: "silent",
    build: {
      write: false,
      lib: { entry: "src/utils/analytics.js", name: "quizAnalytics", formats: ["iife"] },
    },
  });
  const session = {
    session_id: "demo-1",
    utm: { utm_source: "  +exemple", utm_medium: 'avec "guillemets"' },
    answers: [{ question_id: "budget", value: ["@exemple", "autre"] }],
    profile: { scores: { epicurien: -3 } },
  };
  const items = new Map([
    ["lfds_quiz_sessions", JSON.stringify([session.session_id])],
    ["lfds_quiz_demo-1", JSON.stringify(session)],
  ]);
  const browser = { localStorage: { getItem: (key) => items.get(key) ?? null } };
  const script = bundle[0].output.find((item) => item.type === "chunk");
  vm.runInNewContext(script.code, browser);

  const csv = browser.quizAnalytics.exportSessionsAsCSV();
  assert.ok(csv.includes(`"'  +exemple"`));
  assert.ok(csv.includes(`"'@exemple,autre"`));
  assert.ok(csv.includes('"avec ""guillemets"""'));
  assert.ok(csv.includes('"-3"'));
});
