import { execFile, spawn } from "node:child_process";
import { access } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { promisify } from "node:util";

export async function fileExists(filePath) {
    try {
        await access(filePath);
        return true;
    } catch {
        return false;
    }
}

export async function findExistingFiles(rootDir, fileNames) {
    const checks = await Promise.all(
        fileNames.map(async (fileName) => ((await fileExists(path.join(rootDir, fileName))) ? fileName : null)),
    );
    return checks.filter((fileName) => fileName !== null);
}

export function runCommand(command, args, { cwd = process.cwd() } = {}) {
    return new Promise((resolve, reject) => {
        const child = spawn(command, args, { cwd, stdio: "inherit" });
        child.on("error", reject);
        child.on("close", (code) => {
            resolve(code ?? 1);
        });
    });
}

const execFileAsync = promisify(execFile);
const MAX_BUFFER = 64 * 1024 * 1024;

export async function listTrackedFiles(rootDir, pathspecs) {
    const { stdout } = await execFileAsync(
        "git",
        ["ls-files", "--cached", "--others", "--exclude-standard", "--", ...pathspecs],
        { cwd: rootDir, maxBuffer: MAX_BUFFER },
    );
    return stdout.split("\n").filter((line) => line.length > 0);
}

export async function listStagedFiles(rootDir, pathspecs) {
    const { stdout } = await execFileAsync(
        "git",
        ["diff", "--cached", "--name-only", "--diff-filter=ACMR", "--", ...pathspecs],
        { cwd: rootDir, maxBuffer: MAX_BUFFER },
    );
    return stdout.split("\n").filter((line) => line.length > 0);
}

export async function readStagedFile(rootDir, filePath) {
    const { stdout } = await execFileAsync("git", ["show", `:${filePath}`], { cwd: rootDir, maxBuffer: MAX_BUFFER });
    return stdout;
}

export async function captureCommand(command, args, { cwd = process.cwd() } = {}) {
    try {
        const { stdout, stderr } = await execFileAsync(command, args, { cwd, maxBuffer: MAX_BUFFER });
        return { code: 0, stdout, stderr };
    } catch (error) {
        if (isCommandNotFound(error)) {
            throw error;
        }
        const code = typeof error?.code === "number" ? error.code : 1;
        return { code, stdout: error?.stdout ?? "", stderr: error?.stderr ?? String(error) };
    }
}


export function isCommandNotFound(error) {
    return Boolean(error && typeof error === "object" && "code" in error && error.code === "ENOENT");
}


export const PNPM_MISSING_HINT =
    "pnpm is not installed. Run `mise install` (see mise.toml), or install pnpm: https://pnpm.io/installation";

export const UV_MISSING_HINT =
    "uv is not installed. Run `mise install` (see mise.toml), or install uv: https://docs.astral.sh/uv/getting-started/installation/";

async function withPnpm(runner, args, options) {
    try {
        return await runner("pnpm", args, options);
    } catch (error) {
        if (!isCommandNotFound(error)) {
            throw error;
        }
    }
    try {
        return await runner("corepack", ["pnpm", ...args], options);
    } catch (error) {
        if (isCommandNotFound(error)) {
            throw new Error(PNPM_MISSING_HINT, { cause: error });
        }
        throw error;
    }
}

export function runPnpm(args, options) {
    return withPnpm(runCommand, args, options);
}

export function capturePnpm(args, options) {
    return withPnpm(captureCommand, args, options);
}

export async function runUv(args, options) {
    try {
        return await runCommand("uv", args, options);
    } catch (error) {
        if (isCommandNotFound(error)) {
            throw new Error(UV_MISSING_HINT, { cause: error });
        }
        throw error;
    }
}

export function isCiRun() {
    return process.env.CI === "true";
}

export function createLogger(tag) {
    return {
        info: (message) => process.stdout.write(`[${tag}] ${message}\n`),
        error: (message) => process.stderr.write(`[${tag}] ${message}\n`),
    };
}

export async function runAsHook(tag, check) {
    try {
        process.exitCode = await check();
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        createLogger(tag).error(message);
        process.exitCode = 1;
    }
}
