import type { Metadata } from 'next';
import { PaymentProofForm } from './PaymentProofForm';

export const metadata: Metadata = {
    title: 'Upload Proof of Payment | BARB',
    robots: { index: false, follow: false },
};

export default async function PaymentProofPage({
    params,
    searchParams,
}: {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ token?: string }>;
}) {
    const { id } = await params;
    const { token } = await searchParams;

    return (
        <section className="py-20 bg-gray-50 min-h-[70vh]">
            <div className="container mx-auto px-4 max-w-xl">
                <h1 className="text-3xl font-bold font-heading text-[var(--color-primary)] mb-3">Upload Proof of Payment</h1>
                <p className="text-gray-600 mb-8">
                    Upload the receipt or bank slip for your BARB application fee. Accepted files: PDF, JPG or PNG, up to 10 MB.
                </p>
                <PaymentProofForm applicationId={id} token={token ?? ''} />
            </div>
        </section>
    );
}
