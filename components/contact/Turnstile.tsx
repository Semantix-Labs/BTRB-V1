"use client";

import { useCallback, useEffect, useRef } from "react";
import Script from "next/script";

declare global {
    interface Window {
        turnstile?: {
            render: (el: HTMLElement, options: { sitekey: string; size: "flexible" | "compact"; theme: "light" }) => string;
            reset: () => void;
            remove: (widgetId: string) => void;
        };
    }
}

// Adds a hidden "cf-turnstile-response" field to the surrounding form once the visitor passes.
export function Turnstile({ siteKey }: { siteKey: string }) {
    const containerRef = useRef<HTMLDivElement>(null);
    const widgetId = useRef<string | null>(null);

    const renderWidget = useCallback(() => {
        if (!window.turnstile || !containerRef.current || widgetId.current) return;
        // The flexible size needs at least 300px, which the form does not have on phones
        const size = containerRef.current.offsetWidth < 300 ? "compact" : "flexible";
        widgetId.current = window.turnstile.render(containerRef.current, { sitekey: siteKey, size, theme: "light" });
    }, [siteKey]);

    // The script loads once per page visit; when the form is shown again it is already there, so draw the widget on mount
    useEffect(() => {
        renderWidget();
        return () => {
            if (widgetId.current) window.turnstile?.remove(widgetId.current);
            widgetId.current = null;
        };
    }, [renderWidget]);

    return (
        <>
            <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={renderWidget} />
            <div ref={containerRef} className="min-h-[65px]" />
        </>
    );
}
