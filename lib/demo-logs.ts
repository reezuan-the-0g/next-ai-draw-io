// Where a log line repeats a visitor's words or the model's answer, they come
// after the app's own text: a broken tool call's input starts after about
// 110 characters
const MAX_TEXT = 100

function summarize(value: unknown, index: number): unknown {
    if (value && typeof value === "object") {
        const { name, statusCode, status, code } = value as Record<string, any>
        return [name ?? "details removed", statusCode ?? status ?? code]
            .filter(Boolean)
            .join(" ")
    }
    if (typeof value !== "string") return value
    return index === 0
        ? value.split("\n")[0].slice(0, MAX_TEXT)
        : "details removed"
}

/**
 * 0G demo: server logs keep what went wrong, not what visitors wrote or what
 * the model answered. An AI SDK error holds the request's messages, and a
 * broken tool call holds its input. A log line keeps the first line of its
 * first text, up to 100 characters, and the kind and status of an error, and
 * drops the rest.
 */
export function keepVisitorTextOutOfLogs() {
    for (const level of ["log", "info", "warn", "error", "debug"] as const) {
        const write = console[level].bind(console)
        console[level] = (...args: unknown[]) => write(...args.map(summarize))
    }
}
