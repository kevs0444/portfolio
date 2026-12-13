const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { createRequire } = require("node:module");
const ts = require("typescript");

function loadTsModule(relativePath) {
  const file = path.resolve(__dirname, "..", relativePath);
  const code = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText;
  const mod = { exports: {} };
  const requireFromFile = createRequire(file);
  new Function("require", "module", "exports", code)(requireFromFile, mod, mod.exports);
  return mod.exports;
}

test("inferCertificationCategory classifies data analytics vs programming & engineering titles", () => {
  const { inferCertificationCategory } = loadTsModule("app/lib/certifications.ts");

  assert.equal(inferCertificationCategory("Introduction to SQL", "DataCamp"), "Data Analytics");
  assert.equal(inferCertificationCategory("Data Visualization in Excel", "DataCamp"), "Data Analytics");
  assert.equal(
    inferCertificationCategory("Data Analytics Essentials", "Cisco Networking Academy"),
    "Data Analytics",
  );
  assert.equal(
    inferCertificationCategory("Python Essentials 1", "Cisco Networking Academy"),
    "Programming & Engineering",
  );
  assert.equal(
    inferCertificationCategory("Building RAG Apps Using MongoDB", "MongoDB"),
    "Programming & Engineering",
  );
});

test("groupCertificationsByCategory groups deterministically, omits empty groups, and falls back to inference", () => {
  const { groupCertificationsByCategory } = loadTsModule("app/lib/certifications.ts");

  const sample = [
    { slug: "py", title: "Python Essentials 1", issuer: "Cisco Networking Academy" },
    { slug: "sql", title: "Introduction to SQL", issuer: "DataCamp", category: "Data Analytics" },
    { slug: "cloud", title: "Cloud Foundations", issuer: "AWS", category: "Cloud & Infrastructure" },
    { slug: "excel", title: "Introduction to Excel", issuer: "DataCamp" },
  ];

  const grouped = groupCertificationsByCategory(sample);

  assert.deepEqual(
    grouped.map((g) => g.category),
    ["Data Analytics", "Programming & Engineering", "Cloud & Infrastructure"],
  );
  assert.deepEqual(
    grouped[0].items.map((item) => item.slug),
    ["sql", "excel"],
  );
  assert.deepEqual(
    grouped[1].items.map((item) => item.slug),
    ["py"],
  );
  assert.deepEqual(
    grouped[2].items.map((item) => item.slug),
    ["cloud"],
  );

  // Omits empty categories when only one domain exists
  const onlyAnalytics = groupCertificationsByCategory([
    { slug: "sql", title: "Introduction to SQL", issuer: "DataCamp" },
  ]);
  assert.equal(onlyAnalytics.length, 1);
  assert.equal(onlyAnalytics[0].category, "Data Analytics");
});

test("getIssuerMarkKey maps known issuers and falls back cleanly", () => {
  const { getIssuerMarkKey } = loadTsModule("app/lib/certifications.ts");

  assert.equal(getIssuerMarkKey("DataCamp"), "datacamp");
  assert.equal(getIssuerMarkKey("Cisco Networking Academy"), "cisco");
  assert.equal(getIssuerMarkKey("Oracle"), "default");
});
