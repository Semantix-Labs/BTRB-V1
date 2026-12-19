// Application fee by where the applicant currently lives (stored as therapist_applications.current_residence).
export type Residence = 'sri_lanka' | 'abroad';

export const RESIDENCE_LABELS: Record<Residence, string> = {
    sri_lanka: 'Sri Lanka',
    abroad: 'Outside Sri Lanka',
};

export const APPLICATION_FEE: Record<Residence, string> = {
    sri_lanka: 'LKR 5,000',
    abroad: 'LKR 10,000',
};

export const isResidence = (v: unknown): v is Residence => v === 'sri_lanka' || v === 'abroad';
