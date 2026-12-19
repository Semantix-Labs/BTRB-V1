'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { Eye, X } from 'lucide-react';

const IMAGE_EXT = /\.(jpe?g|png|gif|webp)$/i;
const PDF_EXT = /\.pdf$/i;

// Opens the attachment in an in-page window. Renders nothing for types the browser can't show (e.g. old Word files).
export function AttachmentPreview({ url, name }: { url: string; name: string }) {
    const isImage = IMAGE_EXT.test(name);
    if (!isImage && !PDF_EXT.test(name)) return null;

    return (
        <Dialog.Root>
            <Dialog.Trigger asChild>
                <button
                    type="button"
                    className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-[var(--color-primary)] rounded-lg hover:opacity-90 transition-opacity shrink-0"
                >
                    <Eye className="w-3.5 h-3.5" /> Preview
                </button>
            </Dialog.Trigger>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60" />
                <Dialog.Content className="fixed inset-4 md:inset-10 z-50 flex flex-col rounded-xl bg-white shadow-2xl overflow-hidden focus:outline-none">
                    <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-gray-100">
                        <Dialog.Title className="text-sm font-semibold text-gray-800 truncate">{name}</Dialog.Title>
                        <Dialog.Close className="p-1 rounded-md text-gray-500 hover:bg-gray-100" aria-label="Close preview">
                            <X className="w-5 h-5" />
                        </Dialog.Close>
                    </div>
                    <Dialog.Description className="sr-only">Preview of the attached file {name}</Dialog.Description>
                    <div className="flex-1 bg-gray-100 overflow-auto">
                        {isImage ? (
                            // eslint-disable-next-line @next/next/no-img-element -- short-lived signed URL, next/image can't optimise it
                            <img src={url} alt={name} className="mx-auto max-h-full max-w-full object-contain" />
                        ) : (
                            <iframe src={url} title={name} className="w-full h-full border-0" />
                        )}
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
