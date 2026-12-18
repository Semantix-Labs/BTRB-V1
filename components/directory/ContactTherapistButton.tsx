'use client';

import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Mail, X, CheckCircle2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

type Status = 'idle' | 'sending' | 'sent' | 'error';

type Props = {
    therapistId: string;
    therapistName: string;
};

const FIELD = 'w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]';

export function ContactTherapistButton({ therapistId, therapistName }: Props) {
    const [open, setOpen] = useState(false);
    const [status, setStatus] = useState<Status>('idle');
    const [error, setError] = useState<string | null>(null);

    const handleOpenChange = (next: boolean) => {
        setOpen(next);
        if (!next && status !== 'sending') {
            setStatus('idle');
            setError(null);
        }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        setStatus('sending');
        setError(null);
        try {
            const res = await fetch(`/api/therapists/${therapistId}/contact`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(Object.fromEntries(form)),
            });
            const json = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(json.error ?? 'Could not send your message. Please try again later.');
            setStatus('sent');
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Could not send your message. Please try again later.');
            setStatus('error');
        }
    };

    return (
        <Dialog.Root open={open} onOpenChange={handleOpenChange}>
            <Dialog.Trigger asChild>
                <Button className="w-full bg-white border border-gray-200 text-gray-700 hover:bg-blue-50 hover:text-[var(--color-primary)] hover:border-blue-100 transition-colors shadow-sm">
                    <Mail className="w-4 h-4 mr-2 text-[var(--color-secondary)]" />
                    Contact Therapist
                </Button>
            </Dialog.Trigger>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50" />
                <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
                    <Dialog.Close className="absolute right-4 top-4 text-gray-400 hover:text-gray-700" aria-label="Close">
                        <X className="w-5 h-5" />
                    </Dialog.Close>
                    <Dialog.Title className="text-xl font-bold text-[var(--color-primary)] pr-8">
                        Contact {therapistName}
                    </Dialog.Title>

                    {status === 'sent' ? (
                        <div className="py-8 text-center">
                            <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto mb-3" />
                            <p className="font-semibold text-gray-900">Your message has been sent.</p>
                            <p className="text-sm text-gray-600 mt-1">{therapistName} will reply to you by email.</p>
                        </div>
                    ) : (
                        <>
                            <Dialog.Description className="text-sm text-gray-600 mt-1 mb-5">
                                Your message is sent by email through BARB. The therapist will reply to the email address you give below.
                            </Dialog.Description>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                {/* Honeypot for bots — hidden from people and screen readers */}
                                <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
                                <div>
                                    <label htmlFor={`name-${therapistId}`} className="block text-sm font-medium text-gray-700 mb-1">Your name</label>
                                    <input id={`name-${therapistId}`} name="name" required maxLength={100} className={FIELD} />
                                </div>
                                <div>
                                    <label htmlFor={`email-${therapistId}`} className="block text-sm font-medium text-gray-700 mb-1">Your email</label>
                                    <input id={`email-${therapistId}`} name="email" type="email" required maxLength={254} className={FIELD} />
                                </div>
                                <div>
                                    <label htmlFor={`message-${therapistId}`} className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                                    <textarea id={`message-${therapistId}`} name="message" required minLength={10} maxLength={2000} rows={5} className={FIELD} />
                                </div>
                                {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
                                <Button
                                    type="submit"
                                    disabled={status === 'sending'}
                                    className="w-full bg-[var(--color-primary)] text-white hover:opacity-90"
                                >
                                    {status === 'sending' ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Sending…</> : 'Send message'}
                                </Button>
                            </form>
                        </>
                    )}
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
