"use client"

import { useEffect, useRef, useState } from "react"

const UPSTREAM_URL = "https://github.com/DayuanJiang/next-ai-draw-io"

/**
 * 0G demo: says what this fork is, at the foot of every page. While it
 * shows, its height is --demo-notice-height on the page's root element, so
 * the editor, which fills the window, ends above it.
 */
export function DemoNotice() {
    const [open, setOpen] = useState(true)
    const ref = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const notice = ref.current
        if (!open || !notice) return
        const root = document.documentElement.style
        const observer = new ResizeObserver(() =>
            root.setProperty(
                "--demo-notice-height",
                `${notice.offsetHeight}px`,
            ),
        )
        observer.observe(notice)
        return () => {
            observer.disconnect()
            root.removeProperty("--demo-notice-height")
        }
    }, [open])

    if (!open) return null

    return (
        <div
            ref={ref}
            id="zg-demo-notice"
            role="note"
            style={{
                position: "fixed",
                left: 0,
                right: 0,
                bottom: 0,
                zIndex: 2147483647,
                padding: "4px 12px calc(4px + env(safe-area-inset-bottom))",
                background: "rgba(17,17,17,0.9)",
                color: "#f5f5f5",
                font: "12px/1.4 system-ui,-apple-system,'Segoe UI',sans-serif",
                textAlign: "center",
            }}
        >
            Unofficial demo by 0G. This fork runs its AI on 0G Private API.
            Changed with AI help. Uses PostHog analytics without prompts or
            responses. Original project:{" "}
            <a
                href={UPSTREAM_URL}
                style={{ color: "inherit", textDecoration: "underline" }}
            >
                {UPSTREAM_URL}
            </a>
            .
            <button
                type="button"
                aria-label="Hide this notice"
                onClick={() => setOpen(false)}
                style={{
                    marginLeft: 8,
                    padding: "0 4px",
                    background: "none",
                    border: 0,
                    color: "inherit",
                    font: "inherit",
                    cursor: "pointer",
                }}
            >
                ×
            </button>
        </div>
    )
}
