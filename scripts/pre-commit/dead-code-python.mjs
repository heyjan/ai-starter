#!/usr/bin/env node

import path from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

import { createLogger, fileExists, listTrackedFiles, runAsHook, runUv } from "./lib.mjs";

const TAG = "dead-code-python";
const PROJECT_MANIFEST_NAME = "pyproject.toml";
const MIN_CONFIDENCE = "60";

export async function runPythonDeadCodeCheck({ rootDir = process.cwd() } = {}) {
    const log = createLogger(TAG);

    if (!(await fileExists(path.join(rootDir, PROJECT_MANIFEST_NAME)))) {
        log.info("No pyproject.toml; skipping vulture.");
        return 0;
    }

    const sources = await listTrackedFiles(rootDir, ["*.py"]);
    if (sources.length === 0) {
        log.info("No Python files; skipping vulture.");
        return 0;
    }

    log.info(`Running vulture (min confidence ${MIN_CONFIDENCE}%).`);
    const exitCode = await runUv(
        ["run", "--frozen", "vulture", "--min-confidence", MIN_CONFIDENCE, ...sources],
        { cwd: rootDir },
    );
    if (exitCode !== 0) {
        log.error(
            "FAILED: vulture found dead code, or is not installed (`uv add --dev vulture`). Delete the unused code. Framework entry points go in [tool.vulture] in pyproject.toml, nowhere else.",
        );
        return 1;
    }

    return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    await runAsHook(TAG, () => runPythonDeadCodeCheck());
}
