import { BANK_DETAILS } from "@/lib/bank-details";

export function BankDetailsCard() {
    return (
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-200 max-w-lg mx-auto relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-[var(--color-secondary)]" />

            <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-[var(--color-primary)] mb-2">Bank Transfer Details</h3>
                <p className="text-sm text-gray-500">Please use the details below to make a direct deposit.</p>
            </div>

            <dl className="space-y-6">
                {BANK_DETAILS.map(([label, value]) => (
                    <div key={label} className="flex justify-between items-center gap-4 py-3 border-b border-gray-100">
                        <dt className="text-gray-500 font-medium text-sm">{label}</dt>
                        <dd className="font-bold text-[var(--color-primary)] text-right">{value}</dd>
                    </div>
                ))}
            </dl>

            <div className="mt-8 bg-blue-50 p-4 rounded-lg text-sm text-blue-800 text-center">
                <p>
                    <span className="font-semibold block mb-1">Important:</span>
                    Please ensure to state your name and 'Donation' in the transfer description.
                </p>
            </div>
        </div>
    );
}
