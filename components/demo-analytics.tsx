"use client"

import posthog from "posthog-js"
import { useEffect } from "react"
import { siteConfig } from "@/lib/site-config"

/**
 * A visitor's words can be in the page address (a shared ?prompt= link)
 * and in the page title. Cuts every web address at "?" or "#" and drops
 * titles and search keywords, at any depth.
 */
function removeVisitorText<T>(value: T): T {
    if (typeof value === "string") {
        return (
            /^https?:\/\//i.test(value) ? value.split(/[?#]/)[0] : value
        ) as T
    }
    if (Array.isArray(value)) return value.map(removeVisitorText) as T
    if (value && typeof value === "object") {
        return Object.fromEntries(
            Object.entries(value)
                .filter(([key]) => key !== "title" && key !== "ph_keyword")
                .map(([key, entry]) => [key, removeVisitorText(entry)]),
        ) as T
    }
    return value
}

/**
 * 0G demo: counts page views in PostHog, and nothing else, when the server
 * has a PostHog token and a repo tag. The page asks the server, as for
 * Google Analytics (SiteAnalytics): pages are rendered when the app is built.
 */
export function DemoAnalytics() {
    useEffect(() => {
        void siteConfig().then(({ posthog: analytics }) => {
            if (!analytics || posthog.__loaded) return
            posthog.init(analytics.token, {
                api_host: analytics.host,
                person_profiles: "identified_only",
                capture_pageview: "history_change",
                capture_pageleave: false,
                autocapture: false,
                capture_dead_clicks: false,
                capture_exceptions: false,
                capture_heatmaps: false,
                capture_performance: false,
                disable_session_recording: true,
                disable_surveys: true,
                // Flag requests carry the first page address and skip before_send
                advanced_disable_flags: true,
                before_send: (event) =>
                    event && {
                        ...event,
                        properties: removeVisitorText(event.properties),
                        $set: removeVisitorText(event.$set),
                        $set_once: removeVisitorText(event.$set_once),
                    },
                loaded: (client) =>
                    client.register({
                        experiment: "repo-swap",
                        repo: analytics.repo,
                    }),
            })
        })
    }, [])

    return null
}
