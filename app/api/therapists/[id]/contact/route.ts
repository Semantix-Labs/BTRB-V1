import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase/server'

// Public endpoint: sends a visitor's enquiry to a listed therapist without revealing their email.
// The therapist's address is read server-side with the service role (anon cannot read `therapists`).

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/
const MAX_NAME = 100
const MAX_MESSAGE = 2000
const MIN_MESSAGE = 10
const RATE_LIMIT = 5
const RATE_WINDOW_MS = 60 * 60 * 1000

// shortcut: per-server-instance memory, resets on restart; move to a DB table if the site runs on several instances or sees abuse
const recentByIp = new Map<string, number[]>()

function isRateLimited(ip: string): boolean {
    const now = Date.now()
    const recent = (recentByIp.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS)
    recentByIp.set(ip, [...recent, now])
    return recent.length >= RATE_LIMIT
}

function escapeHtml(s: string): string {
    return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const body = await req.json().catch(() => null)
    if (!body || !UUID.test(id)) {
        return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
    }

    // Honeypot: real visitors never see or fill this field
    if (body.company) return NextResponse.json({ success: true })

    const name = String(body.name ?? '').trim()
    const email = String(body.email ?? '').trim().toLowerCase()
    const message = String(body.message ?? '').trim()

    if (!name || name.length > MAX_NAME) {
        return NextResponse.json({ error: 'Please enter your name.' }, { status: 400 })
    }
    if (!EMAIL.test(email) || email.length > 254) {
        return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
    }
    if (message.length < MIN_MESSAGE || message.length > MAX_MESSAGE) {
        return NextResponse.json({ error: `Please write a message between ${MIN_MESSAGE} and ${MAX_MESSAGE} characters.` }, { status: 400 })
    }

    const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown'
    if (isRateLimited(ip)) {
        return NextResponse.json({ error: 'Too many enquiries sent. Please try again later.' }, { status: 429 })
    }

    const resendApiKey = process.env.RESEND_API_KEY
    if (!resendApiKey || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
        console.error('Therapist contact not configured: RESEND_API_KEY or SUPABASE_SERVICE_ROLE_KEY missing')
        return NextResponse.json({ error: 'Messaging is temporarily unavailable. Please contact BARB directly.' }, { status: 503 })
    }

    const { data: therapist, error: dbError } = await getSupabaseAdmin()
        .from('therapists')
        .select('email, title, full_name, directory_visible')
        .eq('id', id)
        .maybeSingle()

    if (dbError) {
        console.error('Therapist lookup failed:', dbError.message)
        return NextResponse.json({ error: 'Could not send your message. Please try again later.' }, { status: 500 })
    }
    if (!therapist?.directory_visible || !therapist.email) {
        return NextResponse.json({ error: 'This therapist cannot be contacted through the directory.' }, { status: 404 })
    }

    const fromEmail = process.env.RESEND_FROM_EMAIL ?? 'onboarding@resend.dev'
    const therapistName = [therapist.title, therapist.full_name].filter(Boolean).join(' ')

    const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${resendApiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
            from: `BARB Directory <${fromEmail}>`,
            to: therapist.email,
            reply_to: email,
            subject: `Enquiry via the BARB Therapist Directory from ${name.replace(/[\r\n]/g, ' ')}`,
            html: `
                <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:32px 24px;background:#ffffff">
                    <div style="border-left:4px solid #1a3a61;padding-left:16px;margin-bottom:28px">
                        <h2 style="color:#1a3a61;margin:0 0 4px">New enquiry for ${escapeHtml(therapistName)}</h2>
                        <p style="color:#6b7280;margin:0;font-size:14px">Sent via the BARB Therapist Directory (barb.lk/directory)</p>
                    </div>
                    <p style="font-size:14px;color:#111827;margin:0 0 4px"><strong>From:</strong> ${escapeHtml(name)}</p>
                    <p style="font-size:14px;color:#111827;margin:0 0 20px"><strong>Email:</strong> ${escapeHtml(email)}</p>
                    <div style="background:#f9fafb;border-radius:8px;padding:16px;margin-bottom:24px">
                        <p style="color:#111827;font-size:14px;line-height:1.7;margin:0;white-space:pre-wrap">${escapeHtml(message)}</p>
                    </div>
                    <p style="color:#9ca3af;font-size:12px">
                        Reply to this email to respond to ${escapeHtml(name)} directly. Your email address was not shown to them;
                        it will only be visible if you reply.
                    </p>
                </div>
            `,
        }),
    }).catch((err: unknown) => {
        console.error('Therapist enquiry email failed:', err)
        return null
    })

    if (!res?.ok) {
        if (res) console.error('Therapist enquiry email failed:', await res.text())
        return NextResponse.json({ error: 'Could not send your message. Please try again later.' }, { status: 502 })
    }

    return NextResponse.json({ success: true })
}
