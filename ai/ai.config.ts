import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";

function loadMyloEnv(): void {
    const moduleDir = path.dirname(fileURLToPath(import.meta.url));
    const envPath = path.resolve(moduleDir, "../.env");
    if (!fs.existsSync(envPath)) return;

    const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
    for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) continue;

        const match = trimmed.match(/^(?:export\s+)?([A-Za-z_][A-ZaLZ0-9_]*)\s*=\s*(.*)$/);
        if (!match) continue;

        const [, name, rawValue] = match;
        if (!name) continue;
        if (process.env[name]?.trim()) continue;

        let value = rawValue?.trim() ?? "";
        if ((value.startsWith('"') && value.endsWith('"')) ||
            (value.startsWith("'") && value.endsWith("'"))) {
            value = value.slice(1, -1);
        }
        process.env[name] = value;
    }
}

loadMyloEnv();

export function getAgentModel() {
    const apiKey = process.env.OPENROUTER_API_KEY?.trim();
    if (!apiKey) {
        throw new Error("OPENROUTER_API_KEY is missing from Mylo's .env file.");
    }

    if (!apiKey.startsWith("sk-or-") && !apiKey.startsWith("sk-") && !apiKey.startsWith("org-")) {
        throw new Error("OPENROUTER_API_KEY is invalid. Check that the value is a real OpenRouter key.");
    }

    const provider = createOpenRouter({ apiKey });
    const modelID = process.env.OPENROUTER_DEFAULT_MODEL?.trim() || "openrouter/free";
    return provider(modelID);
}