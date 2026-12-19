import { createHash, randomBytes, timingSafeEqual } from 'crypto'

// Secret for the emailed proof-of-payment upload link. Only its hash is stored in the database.
export const newPaymentToken = (): string => randomBytes(32).toString('base64url')

export const hashPaymentToken = (token: string): string => createHash('sha256').update(token).digest('hex')

export function paymentTokenMatches(token: string, storedHash: string | null | undefined): boolean {
    if (!token || !storedHash) return false
    const given = Buffer.from(hashPaymentToken(token))
    const stored = Buffer.from(storedHash)
    return given.length === stored.length && timingSafeEqual(given, stored)
}
