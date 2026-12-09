import path from "node:path";

import { capturePnpm, fileExists, listTrackedFiles, runPnpm } from "./lib.mjs";

const TSCONFIG_NAME = "tsconfig.json";
const TYPESCRIPT_PATHSPECS = ["*.ts", "*.tsx", "*.mts", "*.cts", "*.vue"];
const VUE_PATHSPECS = ["*.vue"];

export const REQUIRED_COMPILER_OPTIONS = [
    "strict",
    "noUncheckedIndexedAccess",
    "noImplicitOverride",
    "noImplicitReturns",
    "noFallthroughCasesInSwitch",
];

export async function detectTypeScript(rootDir) {
    const sources = await listTrackedFiles(rootDir, TYPESCRIPT_PATHSPECS);
    const vueSources = await listTrackedFiles(rootDir, VUE_PATHSPECS);
    return {
        hasSources: sources.length > 0,
        hasVue: vueSources.length > 0,
        hasConfig: await fileExists(path.join(rootDir, TSCONFIG_NAME)),
    };
}

export function findMissingStrictOptions(compilerOptions) {
    return REQUIRED_COMPILER_OPTIONS.filter((option) => compilerOptions?.[option] !== true);
}

async function checkStrictConfig(rootDir, log) {
    const { code, stdout, stderr } = await capturePnpm(["exec", "tsc", "--showConfig"], { cwd: rootDir });
    if (code !== 0) {
        log.error(`FAILED: \`tsc --showConfig\` failed. Install TypeScript (\`pnpm add -D typescript\`).\n${stderr}`);
        return false;
    }
    const missing = findMissingStrictOptions(JSON.parse(stdout).compilerOptions);
    if (missing.length > 0) {
        log.error(
            `FAILED: tsconfig.json must enable: ${missing.join(", ")}. Extend ./tsconfig.base.json instead of loosening it.`,
        );
        return false;
    }
    return true;
}

export async function runTypeScriptChecks({ rootDir, log }) {
    const { hasSources, hasVue, hasConfig } = await detectTypeScript(rootDir);

    if (hasSources && !hasConfig) {
        log.error('FAILED: TypeScript sources found but no tsconfig.json. Create one that has `"extends": "./tsconfig.base.json"`.');
        return 1;
    }

    if (!hasConfig) {
        log.info("Running oxlint (no tsconfig.json; type-aware rules skipped).");
        const exitCode = await runPnpm(["exec", "oxlint", "--deny-warnings"], { cwd: rootDir });
        if (exitCode !== 0) {
            log.error("FAILED: oxlint reported issues or is not installed (`pnpm add -D oxlint`).");
            return 1;
        }
        return 0;
    }

    log.info("Checking tsconfig.json strictness.");
    if (!(await checkStrictConfig(rootDir, log))) {
        return 1;
    }

    log.info("Running oxlint with type-aware rules and type checking.");
    const lintCode = await runPnpm(["exec", "oxlint", "--type-aware", "--type-check", "--deny-warnings"], {
        cwd: rootDir,
    });
    if (lintCode !== 0) {
        log.error(
            "FAILED: oxlint reported lint or type errors, or is not installed (`pnpm add -D oxlint oxlint-tsgolint typescript`).",
        );
        return 1;
    }

    if (hasVue) {
        log.info("Running vue-tsc for .vue files.");
        const vueCode = await runPnpm(["exec", "vue-tsc", "--noEmit"], { cwd: rootDir });
        if (vueCode !== 0) {
            log.error("FAILED: vue-tsc reported type errors, or is not installed (`pnpm add -D vue-tsc typescript@6`).");
            return 1;
        }
    }

    return 0;
}
