'use client';

import { useState } from 'react';
import { CheckCircle2, Loader2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';

type Status = 'idle' | 'uploading' | 'done' | 'error';

export function PaymentProofForm({ applicationId, token }: { applicationId: string; token: string }) {
    const [file, setFile] = useState<File | null>(null);
    const [status, setStatus] = useState<Status>('idle');
    const [error, setError] = useState('');

    if (!token) {
        return (
            <p role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
                This link is incomplete. Please open the link from your BARB email again, or email your receipt to info@barb.lk.
            </p>
        );
    }

    if (status === 'done') {
        return (
            <div className="rounded-xl bg-white border border-green-200 p-6 text-center">
                <CheckCircle2 className="w-10 h-10 text-green-600 mx-auto mb-3" />
                <p className="font-semibold text-gray-900 mb-1">Thank you — your proof of payment has been received.</p>
                <p className="text-sm text-gray-600">BARB will continue processing your application and contact you by email.</p>
            </div>
        );
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file) return;
        setStatus('uploading');
        setError('');
        const body = new FormData();
        body.append('token', token);
        body.append('file', file);
        const res = await fetch(`/api/applications/${applicationId}/payment-proof`, { method: 'POST', body }).catch(() => null);
        const json = res ? await res.json().catch(() => ({})) : {};
        if (res?.ok) {
            setStatus('done');
        } else {
            setStatus('error');
            setError(json.error ?? 'Your file could not be uploaded. Please check your connection and try again.');
        }
    };

    return (
        <form onSubmit={handleSubmit} className="rounded-xl bg-white border border-gray-200 p-6 space-y-5">
            <div>
                <label htmlFor="paymentProof" className="block text-sm font-medium text-gray-900 mb-2">
                    Receipt or bank slip <span className="text-red-500">*</span>
                </label>
                <input
                    id="paymentProof"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    required
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                    className="block w-full text-sm text-gray-700 file:mr-4 file:rounded-md file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-[var(--color-primary)] hover:file:bg-blue-100"
                />
            </div>
            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            <Button type="submit" disabled={!file || status === 'uploading'} className="w-full">
                {status === 'uploading' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Upload className="w-4 h-4 mr-2" />}
                {status === 'uploading' ? 'Uploading…' : 'Upload proof of payment'}
            </Button>
        </form>
    );
}
