// Cloudflare Turnstile captcha. Server-only: reads the secret key.
// Off until both keys are set, so a half-finished setup cannot block the form.
export function getTurnstileSiteKey(): string | undefined {
    return process.env.TURNSTILE_SECRET_KEY ? process.env.TURNSTILE_SITE_KEY || undefined : undefined
}

export async function verifyTurnstile(token: unknown): Promise<boolean> {
    if (!getTurnstileSiteKey()) return true
    if (typeof token !== 'string' || !token) return false
    try {
        const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
            method: 'POST',
            body: new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY!, response: token }),
            signal: AbortSignal.timeout(10_000),
        })
        const result = await res.json()
        if (!result.success) console.warn('Turnstile rejected a submission:', result['error-codes'])
        return result.success === true
    } catch (err: unknown) {
        console.error('Turnstile check failed:', err)
        return false
    }
}
