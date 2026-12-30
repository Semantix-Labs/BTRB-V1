'use client';

import { useState, type ComponentType } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { PersonalInfo } from './components/personal-info';
import { CriteriaSelection } from './components/criteria-selection';
import { AdditionalInfo } from './components/additional-info';
import { TermsAndConditions } from './components/terms-and-conditions';
import { PaymentProof } from './components/payment-proof';
import { ReviewAndSubmit } from './components/review-and-submit';
import { OtpVerificationModal } from './components/OtpVerificationModal';
import { BANK_DETAILS_READY } from '@/lib/bank-details';
import type { ApplicationFormData, ComponentProps } from './types/form-types';

const STEPS: ComponentType<ComponentProps>[] = [
    PersonalInfo,
    CriteriaSelection,
    AdditionalInfo,
    TermsAndConditions,
    ...(BANK_DETAILS_READY ? [PaymentProof] : []),
    ReviewAndSubmit,
];

export function MembershipForm() {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState<ApplicationFormData>({});
    const [showError, setShowError] = useState(false);
    const [errorMessage, setErrorMessage] = useState('Please fill in all required fields before proceeding.');
    const [emailVerified, setEmailVerified] = useState(false);
    const [isOtpModalOpen, setIsOtpModalOpen] = useState(false);
    const [otpLoading, setOtpLoading] = useState(false);

    const updateFormData = (data: Partial<ApplicationFormData>) => {
        setFormData((prev) => ({ ...prev, ...data }));
        setShowError(false);
    };

    const CurrentStep = STEPS[step - 1];

    const validateStep = () => {
        if (step === 1) {
            return (
                formData.title &&
                formData.firstName?.trim() &&
                formData.surname?.trim() &&
                formData.dateOfBirth?.trim() &&
                formData.addressLine?.trim() &&
                formData.city?.trim() &&
                formData.postCode?.trim() &&
                formData.currentResidence &&
                formData.phone?.trim() &&
                formData.email?.trim() &&
                formData.nicOrPassport?.trim()
            );
        }
        if (CurrentStep === PaymentProof) return Boolean(formData.files?.paymentProofFile);
        return true;
    };

    const sendOtp = async () => {
        setOtpLoading(true);
        setShowError(false);
        const res = await fetch('/api/otp/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: formData.email }),
        });
        const json = await res.json();
        setOtpLoading(false);
        if (!res.ok) {
            setErrorMessage(`Could not send verification email: ${json.error}`);
            setShowError(true);
            return false;
        }
        return true;
    };

    const nextStep = async () => {
        if (!validateStep()) {
            setErrorMessage(CurrentStep === PaymentProof
                ? 'Please upload your proof of payment before proceeding.'
                : 'Please fill in all required fields before proceeding.');
            setShowError(true);
            return;
        }

        if (step === 1 && !emailVerified) {
            const sent = await sendOtp();
            if (sent) setIsOtpModalOpen(true);
            return;
        }

        setStep((prev) => prev + 1);
        setShowError(false);
    };

    const prevStep = () => {
        setStep((prev) => prev - 1);
        setShowError(false);
    };

    const handleOtpVerify = async (otp: string) => {
        const res = await fetch('/api/otp/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: formData.email, code: otp }),
        });
        const json = await res.json();
        if (!res.ok) {
            return { success: false, message: json.error as string };
        }
        setEmailVerified(true);
        setIsOtpModalOpen(false);
        setStep((prev) => prev + 1);
        return { success: true };
    };

    const handleResendOtp = async () => {
        await sendOtp();
    };

    return (
        <div className="w-full max-w-4xl mx-auto">
            <Card className="border-0 shadow-none">
                <CardHeader>
                    <CardTitle className="text-3xl font-bold text-center pt-4">
                        Application to become Registered Behaviour Therapist or Registered Behaviour Analyst.
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {showError && (
                        <Alert variant="destructive" className="mb-6">
                            <AlertDescription>{errorMessage}</AlertDescription>
                        </Alert>
                    )}
                    <CurrentStep formData={formData} updateFormData={updateFormData} />
                    <div className="mt-8 flex justify-between">
                        {step > 1 && (
                            <Button onClick={prevStep} variant="outline">
                                Previous
                            </Button>
                        )}
                        {step < STEPS.length && (
                            <Button onClick={nextStep} className="ml-auto" disabled={otpLoading}>
                                {otpLoading ? 'Sending email…' : 'Next'}
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>

            <OtpVerificationModal
                isOpen={isOtpModalOpen}
                email={formData.email ?? ''}
                onClose={() => setIsOtpModalOpen(false)}
                onVerify={handleOtpVerify}
                onResend={handleResendOtp}
            />
        </div>
    );
}
