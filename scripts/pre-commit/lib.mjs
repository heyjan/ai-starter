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

export async function capturePnpm(args, options) {
    try {
        return await captureCommand("pnpm", args, options);
    } catch (error) {
        if (isCommandNotFound(error)) {
            return captureCommand("corepack", ["pnpm", ...args], options);
        }
        throw error;
    }
}

export function isCommandNotFound(error) {
    return Boolean(error && typeof error === "object" && "code" in error && error.code === "ENOENT");
}

export async function runPnpm(args, options) {
    try {
        return await runCommand("pnpm", args, options);
    } catch (error) {
        if (isCommandNotFound(error)) {
            return runCommand("corepack", ["pnpm", ...args], options);
        }
        throw error;
    }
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
