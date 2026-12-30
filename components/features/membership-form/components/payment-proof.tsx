import { Label } from '../ui/label';
import { Button } from '../ui/button';
import type { ComponentProps } from '../types/form-types';
import { BANK_DETAILS } from '@/lib/bank-details';
import { APPLICATION_FEE, RESIDENCE_LABELS } from '@/lib/fees';
import type { ChangeEvent } from 'react';

export function PaymentProof({ formData, updateFormData }: ComponentProps) {
    const file = formData.files?.paymentProofFile;
    const residence = formData.currentResidence;

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const selected = e.target.files?.[0];
        if (!selected) return;
        updateFormData({
            paymentProofFileName: selected.name,
            files: { ...formData.files, paymentProofFile: selected },
        });
    };

    const bankRows = [
        ...BANK_DETAILS,
        ['Reference', `${[formData.firstName, formData.surname].filter(Boolean).join(' ')} – Application fee`],
    ];

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-semibold mb-4 text-[var(--color-primary)]">Application Fee Payment</h2>

            {residence && (
                <p className="text-sm text-gray-700">
                    Your application processing fee is <strong>{APPLICATION_FEE[residence]}</strong> (currently living in:{' '}
                    {RESIDENCE_LABELS[residence]}). It is non-refundable and includes your first year of membership. Please
                    transfer it to the BARB account below, then upload your receipt to continue.
                </p>
            )}

            <div className="space-y-2">
                <Label htmlFor="paymentProofUpload">
                    Upload Proof of Payment <span className="text-red-500">*</span>
                </Label>
                <input
                    type="file"
                    id="paymentProofUpload"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleFileChange}
                    className="hidden"
                />
                <div className="flex flex-wrap items-center gap-3">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => document.getElementById('paymentProofUpload')?.click()}
                    >
                        {file ? 'Change Receipt' : 'Upload Receipt'}
                    </Button>
                    {file && <span className="text-sm text-gray-600 break-all">{file.name}</span>}
                </div>
                <p className="text-xs text-gray-500">Bank slip or transfer receipt. PDF, JPG or PNG, up to 10 MB.</p>
            </div>

            <div className="bg-blue-50 border border-blue-100 rounded-lg p-6">
                <h3 className="font-semibold text-[var(--color-primary)] mb-3">BARB Bank Details</h3>
                <dl className="divide-y divide-blue-100 text-sm">
                    {bankRows.map(([label, value]) => (
                        <div key={label} className="flex justify-between gap-4 py-2">
                            <dt className="text-gray-600">{label}</dt>
                            <dd className="font-semibold text-gray-900 text-right break-words min-w-0">{value}</dd>
                        </div>
                    ))}
                </dl>
            </div>
        </div>
    );
}
