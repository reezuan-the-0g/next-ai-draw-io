// Quotes inside answers are escaped, so only a real tool call can match
const isNamelessCall = (line: string) =>
    ['"tool_calls":[', '"index":-1', '"name":null'].every((s) =>
        line.includes(s),
    )

/**
 * 0G demo: now and then 0gm-1.0 ends an answer with a stray "</parameter>",
 * and Private API then streams a tool call with no name and index -1. The AI
 * SDK rejects it ("Expected 'function.name' to be a string") and ends the
 * answer with an error, so this drops those calls and leaves real tool calls
 * untouched.
 */
export const privateApiFetch: typeof fetch = async (input, init) => {
    const response = await fetch(input, init)
    const type = response.headers.get("content-type")
    if (!response.body || !type?.includes("text/event-stream")) return response

    const decoder = new TextDecoder()
    const encoder = new TextEncoder()
    let rest = ""
    const dropNamelessCalls = new TransformStream<Uint8Array, Uint8Array>({
        transform(chunk, controller) {
            rest += decoder.decode(chunk, { stream: true })
            const lines = rest.split("\n")
            rest = lines.pop() ?? ""
            const kept = lines.filter((line) => !isNamelessCall(line))
            if (kept.length === 0) return
            controller.enqueue(encoder.encode(`${kept.join("\n")}\n`))
        },
        flush(controller) {
            if (rest) controller.enqueue(encoder.encode(rest))
        },
    })
    return new Response(response.body.pipeThrough(dropNamelessCalls), response)
}
