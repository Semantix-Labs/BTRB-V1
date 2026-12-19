import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase/server'
import { paymentTokenMatches } from '@/lib/payment-token'

// Public endpoint behind the emailed link: the applicant uploads proof of payment.
// Access is by the secret link token only, so reads and writes use the service role.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const MAX_FILE_SIZE = 10 * 1024 * 1024
const CONTENT_TYPES: Record<string, string> = { pdf: 'application/pdf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png' }
const OPEN_STATUSES = ['pending', 'under_review', 'in_progress']
const INVALID_LINK = 'This payment link is invalid or has been replaced by a newer one. Please use the latest email from BARB.'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const form = await req.formData().catch(() => null)
    const token = String(form?.get('token') ?? '')
    const file = form?.get('file')
    if (!UUID.test(id) || !token) return NextResponse.json({ error: INVALID_LINK }, { status: 403 })

    if (!(file instanceof File) || file.size === 0) {
        return NextResponse.json({ error: 'Please choose your receipt file.' }, { status: 400 })
    }
    const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
    // Stored with a type derived from the extension, never the browser's claim, so admin previews open it correctly
    const contentType = CONTENT_TYPES[ext]
    if (!contentType) return NextResponse.json({ error: 'Please upload a PDF, JPG or PNG file.' }, { status: 400 })
    if (file.size > MAX_FILE_SIZE) return NextResponse.json({ error: 'The file is larger than 10 MB.' }, { status: 400 })

    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
        console.error('Payment proof upload not configured: SUPABASE_SERVICE_ROLE_KEY missing')
        return NextResponse.json({ error: 'Uploads are temporarily unavailable. Please email your receipt to info@barb.lk.' }, { status: 503 })
    }

    const db = getSupabaseAdmin()
    const { data: app, error: readError } = await db
        .from('therapist_applications')
        .select('payment_token, review_status')
        .eq('id', id)
        .maybeSingle()
    if (readError) {
        console.error('Payment proof: application lookup failed:', readError.message)
        return NextResponse.json({ error: 'Something went wrong. Please try again later.' }, { status: 500 })
    }
    if (!app || !paymentTokenMatches(token, app.payment_token)) return NextResponse.json({ error: INVALID_LINK }, { status: 403 })
    if (!OPEN_STATUSES.includes(app.review_status)) {
        return NextResponse.json({ error: 'This application has already been decided, so no upload is needed.' }, { status: 409 })
    }

    const path = `payment-proofs/${id}/${Date.now()}.${ext}`
    const { error: uploadError } = await db.storage.from('application-documents').upload(path, file, { contentType })
    if (uploadError) {
        console.error('Payment proof upload failed:', uploadError.message)
        return NextResponse.json({ error: 'Your file could not be uploaded. Please try again.' }, { status: 500 })
    }

    const { error: updateError } = await db
        .from('therapist_applications')
        .update({ payment_proof_file_name: path, payment_proof_uploaded_at: new Date().toISOString() })
        .eq('id', id)
    if (updateError) {
        console.error('Payment proof: could not save file path:', updateError.message)
        return NextResponse.json({ error: 'Your file could not be saved. Please try again.' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
}
