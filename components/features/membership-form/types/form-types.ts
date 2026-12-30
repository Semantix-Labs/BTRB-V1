export interface ApplicationFormData {
    // Personal Information
    title?: string;
    firstName?: string;
    surname?: string;
    dateOfBirth?: string;
    addressLine?: string;
    city?: string;
    postCode?: string;
    currentResidence?: 'sri_lanka' | 'abroad';
    phone?: string;
    phoneOptional?: string; // Optional phone number
    email?: string;
    nicOrPassport?: string; // NIC or Passport field
    nicFrontFileName?: string; // NIC Front file name field
    nicBackFileName?: string; // NIC Back file name field

    // Criteria Selection
    currentRBT?: boolean; // Currently Certified Behaviour Therapist
    rbtCertificationNo?: string;
    behaviourAnalyst?: boolean; // Currently Certified Behaviour Analyst / Assistant
    behaviourAnalystFileName?: string;
    expiredRBT?: boolean; // Previously Certified Behaviour Therapist
    expiredRBTFileName?: string;
    expiredBA?: boolean; // Previously Certified Behaviour Analyst
    expiredBAFileName?: string;
    otherABAQualifications?: boolean; // Other
    supervisorName?: string; // Supervising Behaviour Analyst — RBT-SL applicants only
    supervisorEmail?: string;


    // Additional Information
    institution?: string;
    periodOfEducation?: string;
    qualifications?: string;
    educationFileName?: string;
    workPlaceName?: string;
    workPlaceAddress?: string;
    employmentPeriod?: string;
    designation?: string;
    fullTimePartTime?: string;
    explanationOfServices?: string;
    workExperienceFileName?: string;
    cvFileName?: string;
    insuranceFileName?: string;

    // Terms and Conditions
    resident?: boolean;
    agreeObjectives?: boolean;
    agreeMaintenance?: boolean;
    agreeLicense?: boolean;
    agreeUpdate?: boolean;
    agreeMalpractice?: boolean;
    agreeEthics?: boolean;
    agreePoliceClearance?: boolean;

    // Payment
    paymentProofFileName?: string;

    // Actual File objects, keyed by field name — lifted up so review-and-submit can upload them
    files?: Record<string, File>;
}

export interface ComponentProps {
    formData: ApplicationFormData;
    updateFormData: (data: Partial<ApplicationFormData>) => void;
}
