function errorDetails(error: unknown): string {
    const parts: string[] = [];

    const visit = (value: unknown, depth = 0) => {
        if (value == null || depth > 5) return;

        if (typeof value === "string" || typeof value === "number") {
            parts.push(String(value));
            return;
        }

        if (value instanceof Error) {
            parts.push(value.name, value.message);
            for (const key of ["code", "statusCode", "responseBody", "data", "errors", "cause"] as const) {
                visit((value as unknown as Record<string, unknown>)[key], depth + 1);
            }
            return;
        }

        if (typeof value === "object") {
            const record = value as Record<string, unknown>;
            for (const key of ["message", "code", "statusCode", "responseBody", "data", "errors", "cause", "error"] as const) {
                if (key in record) visit(record[key], depth + 1);
            }

            if (Array.isArray(value)) {
                for (const item of value) visit(item, depth + 1);
            }
        }
    };

    visit(error);
    return parts.join(" ");
}

export function isMissingKeyError(error: unknown): boolean {
    return /api key is missing|OPENROUTER_API_KEY|apiKey.*missing/i.test(errorDetails(error));
}

export function isInvalidKeyError(error: unknown): boolean {
    return /401|403|unauthorized|invalid.*key|authentication|no auth/i.test(errorDetails(error));
}

export function isRateLimitError(error: unknown): boolean {
    return /429|rate.?limit|free-models-per-day|too many requests|quota|exceeded/i.test(errorDetails(error));
}

export function isCreditsError(error: unknown): boolean {
    return /402|insufficient (balance|credits)|payment required|add .* credits|credits/i.test(errorDetails(error));
}

export function isModelError(error: unknown): boolean {
    return /404|model.*(not found|unavailable|no endpoints)|no.*provider|unsupported.*model/i.test(errorDetails(error));
}

export function isTimeoutError(error: unknown): boolean {
    return /timeout|timed out|deadline exceeded|etimedout|ECONNABORTED/i.test(errorDetails(error));
}

export function getAIErrorMessage(error: unknown): string {
    if (isMissingKeyError(error)) {
        return "⚠️ OpenRouter API key is missing. Add OPENROUTER_API_KEY to the Mylo project's .env file, then try again.";
    }
    if (isInvalidKeyError(error)) {
        return "⚠️ The OpenRouter API key is invalid or revoked. Create a new key and update OPENROUTER_API_KEY in Mylo's .env file.";
    }
    if (isCreditsError(error)) {
        return "⚠️ Your OpenRouter account has insufficient credits. Add credits or switch to a free model, then try again.";
    }
    if (isRateLimitError(error)) {
        return "⚠️ The AI model rate limit has been reached. Please wait for the daily reset or add credits to your OpenRouter account, then try again.";
    }
    if (isModelError(error)) {
        return "⚠️ The selected AI model is unavailable. Change OPENROUTER_DEFAULT_MODEL in Mylo's .env file, then try again.";
    }
    if (isTimeoutError(error)) {
        return "⚠️ The AI provider timed out. Check your internet connection and try again.";
    }

    if (error instanceof Error && error.message.trim()) {
        return `⚠️ AI request failed: ${error.message}`;
    }

    return "⚠️ The AI request failed unexpectedly. Please try again.";
}
