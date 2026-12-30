// BARB's bank account, shown in the application form's payment step (and BankDetailsCard), and sent in the
// admin's payment request email. Change it here only.
export const BANK_DETAILS: [label: string, value: string][] = [
    ['Account name', 'Behaviour Analysis Registration Board'],
    ['Account number', '093010137808'],
    ['Bank', 'Hatton National Bank'],
    ['Branch', 'Dehiwala Branch'],
    ['SWIFT / BIC', 'HBLILKLX'],
];

// Set to false to stop taking application fees: the payment step is left out of the form and the payment
// request email is refused.
export const BANK_DETAILS_READY: boolean = true;
