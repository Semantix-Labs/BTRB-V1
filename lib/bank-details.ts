// BARB's bank account for application fees, sent in the admin's payment request email.
// The values below are placeholders. Fill in the real account, then set BANK_DETAILS_READY to true;
// until then the payment request email is refused so applicants are never sent a wrong account.
export const BANK_DETAILS_READY = false;

export const BANK_DETAILS = {
    accountName: 'BARB Sri Lanka',
    accountNumber: '1234-5678-9012',
    bank: 'Commercial Bank',
    branch: 'Main Branch, Colombo',
    swiftCode: 'COMBALK',
} as const;
