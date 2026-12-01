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

function readRepoFile(relativePath) {
  return fs.readFileSync(path.resolve(__dirname, "..", relativePath), "utf8");
}

test("cn utility joins truthy class names cleanly", () => {
  const { cn } = loadTsModule("app/components/ui/cn.ts");
  assert.equal(cn("ui-btn", false, null, undefined, "ui-btn--default"), "ui-btn ui-btn--default");
  assert.equal(cn("  panel ", "", "ui-card  "), "panel ui-card");
  assert.equal(cn(false, undefined), "");
});

test("UI primitives and loading skeletons contain zero emojis", () => {
  const files = [
    "app/components/ui/cn.ts",
    "app/components/ui/Skeleton.tsx",
    "app/components/ui/Dialog.tsx",
    "app/components/ui/Primitives.tsx",
    "app/components/ui/index.ts",
    "app/components/CareerMapSkeleton.tsx",
    "app/loading.tsx",
    "app/personal/loading.tsx",
  ];

  const emojiPattern = /\p{Extended_Pictographic}/u;
  for (const file of files) {
    const content = readRepoFile(file);
    assert.equal(
      emojiPattern.test(content),
      false,
      `${file} must adhere to strict zero-emoji Design-System.md rule`,
    );
  }
});

test("ui-primitives.css follows modern-web-guidance for dialog, top-layer, motion, and forced-colors", () => {
  const css = readRepoFile("app/styles/ui-primitives.css");

  // Motion & skeleton shimmer gated by prefers-reduced-motion: no-preference
  assert.match(css, /@media\s*\(\s*prefers-reduced-motion:\s*no-preference\s*\)/);
  assert.match(css, /translateX\(/);
  assert.match(css, /@media\s*\(\s*forced-colors:\s*active\s*\)/);

  // Dialog scroll containment on both :modal and ::backdrop
  assert.match(css, /dialog\.ui-dialog:modal\s*\{[^}]*overscroll-behavior:\s*contain/s);
  assert.match(css, /dialog\.ui-dialog::backdrop\s*\{[^}]*overflow:\s*hidden/s);
  assert.match(css, /dialog\.ui-dialog::backdrop\s*\{[^}]*overscroll-behavior:\s*contain/s);

  // Separate transition-behavior: allow-discrete (never inside transition shorthand)
  assert.match(css, /transition-behavior:\s*allow-discrete\s*;/);
  assert.doesNotMatch(css, /transition\s*:[^;]*allow-discrete/);

  // Never set display unconditionally on closed dialog.ui-dialog or lock html/body overflow
  assert.match(css, /dialog\.ui-dialog\[open\]/);
  assert.doesNotMatch(css, /(?:html|body)\s*\{[^}]*overflow:\s*hidden/s);
});

test("Dialog.tsx uses native <dialog> with showModal and modern-web-guidance fallbacks", () => {
  const src = readRepoFile("app/components/ui/Dialog.tsx");

  assert.match(src, /<dialog\b/);
  assert.match(src, /\.showModal\(\)/);
  assert.doesNotMatch(src, /role=["']dialog["']/);
  assert.doesNotMatch(src, /aria-modal/);
  assert.match(src, /closedby/);
  assert.match(src, /closedBy/);
  assert.match(src, /pointerdown/);
  assert.match(src, /pointerup/);
  assert.match(src, /data-closing/);
  assert.match(src, /getAnimations/);
  assert.match(src, /canTransitionDisplay/);
  assert.match(src, /CSS\??\.supports/);
});
