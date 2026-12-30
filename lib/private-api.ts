import { withTracing } from "@posthog/ai"
import { PostHog } from "posthog-node"

// 0G demo: 0G Private API, an OpenAI-compatible router
export const PRIVATE_API_URL = "https://router-api.0g.ai/v1"

/**
 * 0G demo: with PC_API_KEY set, the server's one model is PC_MODEL on 0G
 * Private API, through the OpenAI-compatible provider ("custom"). Set over
 * the environment at startup, like the admin panel's settings, so every
 * check of the server's provider and model applies to it. The demo never
 * fetches a private or internal address for a visitor, and asks for no more
 * than the 32,768 tokens that 0gm-1.0 writes at most.
 */
export function applyPrivateApi(): void {
    if (!process.env.PC_API_KEY) return
    process.env.AI_PROVIDER = "custom"
    process.env.AI_MODEL = process.env.PC_MODEL || "0gm-1.0"
    process.env.CUSTOM_API_KEY = process.env.PC_API_KEY
    process.env.CUSTOM_BASE_URL = PRIVATE_API_URL
    process.env.ALLOW_PRIVATE_URLS = "false"
    process.env.MAX_OUTPUT_TOKENS = "32768"
}

/** Whether a call uses the demo's Private API key */
export function onPrivateApi(apiKey: string | undefined): boolean {
    return !!process.env.PC_API_KEY && apiKey === process.env.PC_API_KEY
}

/** 0gm-1.0 thinks unless its chat template is told not to */
export function withoutThinking(
    body: Record<string, any>,
): Record<string, any> {
    return { ...body, chat_template_kwargs: { enable_thinking: false } }
}

let posthog: PostHog | undefined

/**
 * 0G demo: records each Private API call in PostHog, without prompts or
 * answers (privacy mode), with the experiment and repo tags. Without
 * POSTHOG_PROJECT_TOKEN the model stays as it is.
 */
export function traced<T extends Parameters<typeof withTracing>[0]>(
    model: T,
): T {
    const token = process.env.POSTHOG_PROJECT_TOKEN
    if (!token) return model
    posthog ??= new PostHog(token, {
        host: process.env.POSTHOG_HOST || "https://us.i.posthog.com",
        privacyMode: true,
    })
    return withTracing(model, posthog, {
        posthogPrivacyMode: true,
        posthogProperties: {
            experiment: "repo-swap",
            repo: process.env.REPO_TAG,
        },
    })
}
