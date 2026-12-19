import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { createAuthClient, getToken } from '@/lib/supabase/admin-client'
import { APPLICATION_FEE, isResidence } from '@/lib/fees'
import { BANK_DETAILS, BANK_DETAILS_READY } from '@/lib/bank-details'
import { hashPaymentToken, newPaymentToken } from '@/lib/payment-token'

// Admin action: emails the applicant the fee, BARB's bank details and a private link to upload proof of payment.
// Each request issues a new link; the previous one stops working.

const SITE_URL = 'https://barb.lk'
const OPEN_STATUSES = ['pending', 'under_review', 'in_progress']

function escapeHtml(s: string): string {
    return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
}

async function getAdminUser(token: string) {
    const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)
    const { data: { user } } = await client.auth.getUser(token)
    return user
}

function buildEmail(name: string, fee: string, link: string): string {
    const row = (label: string, value: string) =>
        `<tr><td style="padding:8px 12px;color:#6b7280;font-size:14px">${label}</td><td style="padding:8px 12px;font-size:14px;font-weight:600;color:#0A1E3B">${escapeHtml(value)}</td></tr>`
    return `
        <div style="font-family:Georgia,'Times New Roman',serif;max-width:600px;margin:0 auto;padding:40px 32px;background:#ffffff;color:#1a1a1a">
            <div style="border-bottom:3px solid #0A1E3B;padding-bottom:20px;margin-bottom:32px">
                <p style="margin:0;font-size:13px;font-weight:600;color:#C1A033;letter-spacing:1px;text-transform:uppercase">Behaviour Analysis Registration Board</p>
                <h1 style="margin:6px 0 0;font-size:22px;color:#0A1E3B;font-weight:700">Application Fee &amp; Proof of Payment</h1>
            </div>
            <p style="font-size:15px;line-height:1.7">Dear ${escapeHtml(name)},</p>
            <p style="font-size:15px;line-height:1.7">
                Thank you for your application. We have begun processing it. To continue, please pay the non-refundable
                application processing fee of <strong>${fee}</strong>, which also covers your first year of membership.
            </p>
            <p style="font-size:15px;line-height:1.7;margin-bottom:8px">Please deposit the fee into the following account:</p>
            <table style="border-collapse:collapse;background:#f9fafb;border-radius:8px;margin-bottom:24px">
                ${row('Account name', BANK_DETAILS.accountName)}
                ${row('Account number', BANK_DETAILS.accountNumber)}
                ${row('Bank', BANK_DETAILS.bank)}
                ${row('Branch', BANK_DETAILS.branch)}
                ${row('SWIFT code', BANK_DETAILS.swiftCode)}
                ${row('Reference', `${name} – Application fee`)}
            </table>
            <p style="font-size:15px;line-height:1.7">Once paid, upload your receipt or bank slip (PDF, JPG or PNG) using your private link:</p>
            <p style="margin:24px 0">
                <a href="${link}" style="display:inline-block;background:#0A1E3B;color:#ffffff;padding:12px 24px;border-radius:6px;text-decoration:none;font-size:15px;font-weight:600">Upload proof of payment</a>
            </p>
            <p style="font-size:13px;color:#6b7280;line-height:1.6">
                This link is personal to your application, so please do not share it. If you have any questions, reply to this email
                or write to <a href="mailto:info@barb.lk" style="color:#0A1E3B">info@barb.lk</a>.
            </p>
        </div>`
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const authToken = getToken(req)
    if (!authToken) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const user = await getAdminUser(authToken)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params
    const body = await req.json().catch(() => ({}))
    if (!isResidence(body.fee)) {
        return NextResponse.json({ error: 'Choose the fee: Sri Lanka (LKR 5,000) or outside Sri Lanka (LKR 10,000).' }, { status: 400 })
    }

    if (!BANK_DETAILS_READY) {
        return NextResponse.json({ error: "BARB's bank details for the payment email haven't been set up yet (lib/bank-details.ts)." }, { status: 503 })
    }
    const resendApiKey = process.env.RESEND_API_KEY
    if (!resendApiKey) return NextResponse.json({ error: 'Email service not configured' }, { status: 500 })

    const db = createAuthClient(authToken)
    const { data: app, error: readError } = await db
        .from('therapist_applications')
        .select('id, email, title, first_name, surname, review_status')
        .eq('id', id)
        .single()
    if (readError || !app) return NextResponse.json({ error: 'Application not found' }, { status: 404 })
    if (!OPEN_STATUSES.includes(app.review_status)) {
        return NextResponse.json({ error: 'This application has already been decided.' }, { status: 409 })
    }

    const linkToken = newPaymentToken()
    const requestedAt = new Date().toISOString()
    const { error: updateError } = await db
        .from('therapist_applications')
        .update({ payment_token: hashPaymentToken(linkToken), payment_requested_at: requestedAt })
        .eq('id', id)
    if (updateError) {
        console.error('Payment request: could not save token:', updateError.message)
        return NextResponse.json({ error: 'Could not create the payment link. Please try again.' }, { status: 500 })
    }

    const fee = APPLICATION_FEE[body.fee as keyof typeof APPLICATION_FEE]
    const name = [app.title, app.first_name, app.surname].filter(Boolean).join(' ')
    const link = `${SITE_URL}/certification/payment/${id}?token=${linkToken}`

    const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${resendApiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
            from: `Behaviour Analysis Registration Board <${process.env.RESEND_FROM_EMAIL ?? 'onboarding@resend.dev'}>`,
            to: app.email,
            reply_to: 'info@barb.lk',
            subject: 'Application fee and proof of payment – BARB',
            html: buildEmail(name, fee, link),
        }),
    }).catch((err: unknown) => {
        console.error('Payment request email failed:', err)
        return null
    })
    if (!res?.ok) {
        if (res) console.error('Payment request email failed:', await res.text())
        return NextResponse.json({ error: 'The payment request email could not be sent. Please try again.' }, { status: 502 })
    }

    // Log it in the internal notes so other admins can see it was sent
    const { data: comment } = await db
        .from('application_comments')
        .insert({
            application_id: id,
            comment: `Payment request emailed to ${app.email} (${fee}).`,
            admin_email: user.email ?? 'unknown',
            admin_name: (user.user_metadata?.full_name as string) ?? user.email ?? 'unknown',
        })
        .select()
        .single()

    return NextResponse.json({ requested_at: requestedAt, comment })
}
