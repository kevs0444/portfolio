const { test } = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const repoRoot = path.resolve(__dirname, "..");
const syncScriptPath = path.join(repoRoot, "scripts", "sync-resume.mjs");

function withTempWorkspace(run) {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "sync-resume-test-"));
  try {
    return run(tempDir);
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

test("sync-resume rejects non-.pdf files", () => {
  withTempWorkspace((tempDir) => {
    const sourceFile = path.join(tempDir, "Mar_Kevin_Alcantara_Resume.docx");
    fs.writeFileSync(sourceFile, "not a pdf");

    assert.throws(
      () =>
        execFileSync(process.execPath, [syncScriptPath], {
          cwd: tempDir,
          env: { ...process.env, PORTFOLIO_RESUME_SOURCE: sourceFile },
          stdio: "pipe",
        }),
      /must be a PDF/,
    );
  });
});

test("sync-resume rejects .pdf files missing the %PDF- header", () => {
  withTempWorkspace((tempDir) => {
    const sourceFile = path.join(tempDir, "Mar_Kevin_Alcantara_Resume.pdf");
    fs.writeFileSync(sourceFile, "NOTPDF content");

    assert.throws(
      () =>
        execFileSync(process.execPath, [syncScriptPath], {
          cwd: tempDir,
          env: { ...process.env, PORTFOLIO_RESUME_SOURCE: sourceFile },
          stdio: "pipe",
        }),
      /missing %PDF- header/,
    );
  });
});

test("sync-resume copies valid Mar_Kevin_Alcantara_Resume.pdf to public/assets/resume.pdf", () => {
  withTempWorkspace((tempDir) => {
    const sourceFile = path.join(tempDir, "Mar_Kevin_Alcantara_Resume.pdf");
    const pdfPayload = Buffer.from("%PDF-1.4\n%Valid resume bytes\n");
    fs.writeFileSync(sourceFile, pdfPayload);

    const previewDir = path.join(tempDir, "public", "assets", "images");
    fs.mkdirSync(previewDir, { recursive: true });
    fs.writeFileSync(path.join(previewDir, "resume-preview.png"), "stub-png");

    execFileSync(process.execPath, [syncScriptPath], {
      cwd: tempDir,
      env: { ...process.env, PORTFOLIO_RESUME_SOURCE: sourceFile },
      stdio: "pipe",
    });

    const targetFile = path.join(tempDir, "public", "assets", "resume.pdf");
    assert.equal(fs.existsSync(targetFile), true);
    assert.deepEqual(fs.readFileSync(targetFile), pdfPayload);
  });
});

test("sync-resume defaults to Mar_Kevin_Alcantara_Resume.pdf and pre-push hook invokes sync:resume", () => {
  const syncSource = fs.readFileSync(syncScriptPath, "utf8");
  assert.match(syncSource, /D:\\Job Related\\Resume\\Mar_Kevin_Alcantara_Resume\.pdf/);

  const hookPath = path.join(repoRoot, ".githooks", "pre-push");
  assert.equal(fs.existsSync(hookPath), true);
  const hookContent = fs.readFileSync(hookPath, "utf8");
  assert.match(hookContent, /npm run sync:resume/);
});
