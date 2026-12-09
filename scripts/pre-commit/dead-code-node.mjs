#!/usr/bin/env node

import path from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

import { createLogger, fileExists, runAsHook, runPnpm } from "./lib.mjs";

const TAG = "dead-code-node";
const PACKAGE_MANIFEST_NAME = "package.json";

export async function runNodeDeadCodeCheck({ rootDir = process.cwd() } = {}) {
    const log = createLogger(TAG);

    if (!(await fileExists(path.join(rootDir, PACKAGE_MANIFEST_NAME)))) {
        log.info("No package.json; skipping knip.");
        return 0;
    }

    log.info("Running knip (unused files, exports, and dependencies).");
    const exitCode = await runPnpm(["exec", "knip"], { cwd: rootDir });
    if (exitCode !== 0) {
        log.error(
            "FAILED: knip found dead code, or is not installed (`pnpm add -D knip`). Delete the unused code; do not widen knip.json ignores.",
        );
        return 1;
    }

    return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    await runAsHook(TAG, () => runNodeDeadCodeCheck());
}
