import { Checkbox } from '../ui/checkbox'
import { Label } from '../ui/label'
import { Input } from '../ui/input'
import { Button } from '../ui/button'
import type { ApplicationFormData, ComponentProps } from '../types/form-types'
import React from 'react'

type FileKey = 'behaviourAnalystFile' | 'expiredRBTFile' | 'expiredBAFile'

const ALLOWED_TYPES = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']

export function CriteriaSelection({ formData, updateFormData }: ComponentProps) {
    const handleCheck = (checked: boolean, name: keyof ApplicationFormData) => {
        updateFormData({ [name]: checked })
    }

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        updateFormData({ [e.target.name]: e.target.value })
    }

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, key: FileKey) => {
        const file = e.target.files?.[0]
        if (!file) return
        if (!ALLOWED_TYPES.includes(file.type)) {
            alert('Please upload only PDF or DOC/DOCX files.')
            e.target.value = ''
            return
        }
        updateFormData({
            [`${key}Name`]: file.name,
            files: { ...formData.files, [key]: file },
        })
    }

    // Analyst categories become RBA-SL; everyone else becomes RBT-SL and may name a supervisor
    const isTherapistApplicant =
        Boolean(formData.currentRBT || formData.expiredRBT || formData.otherABAQualifications) &&
        !formData.behaviourAnalyst && !formData.expiredBA

    const renderUpload = (key: FileKey) => (
        <div className="space-y-2 pl-6">
            <input
                type="file"
                id={`${key}Upload`}
                accept=".pdf,.doc,.docx"
                onChange={(e) => handleFileChange(e, key)}
                className="hidden"
            />
            <div className="flex items-center space-x-2">
                <Button
                    type="button"
                    variant="outline"
                    onClick={() => document.getElementById(`${key}Upload`)?.click()}
                >
                    Upload Documentation
                </Button>
                {formData.files?.[key] && (
                    <span className="text-sm text-gray-600">{formData.files[key].name}</span>
                )}
            </div>
        </div>
    )

    const renderCheckbox = (name: keyof ApplicationFormData, label: string) => (
        <div className="flex items-start space-x-2">
            <Checkbox
                id={name}
                className="mt-0.5"
                checked={Boolean(formData[name])}
                onCheckedChange={(checked) => handleCheck(checked === true, name)}
            />
            <Label htmlFor={name} className="leading-snug">{label}</Label>
        </div>
    )

    return (
        <div className="space-y-4">
            <h2 className="text-2xl font-semibold">Section 2. Check all criteria that apply</h2>
            <div className="space-y-3">
                {renderCheckbox('currentRBT', 'Currently Certified Behaviour Therapist (RBT, IBT, ABAT, etc.)')}
                {formData.currentRBT && (
                    <div className="pl-6">
                        <Input
                            name="rbtCertificationNo"
                            placeholder="Certification No."
                            value={formData.rbtCertificationNo || ''}
                            onChange={handleInputChange}
                        />
                    </div>
                )}

                {renderCheckbox('behaviourAnalyst', 'Currently Certified Behaviour Analyst or Assistant Behaviour Analyst (BCBA, BCaBA, QBA, QASP-S, etc.)')}
                {formData.behaviourAnalyst && renderUpload('behaviourAnalystFile')}

                {renderCheckbox('expiredRBT', 'Previously Certified Behaviour Therapist (expired, inactive, dormant, etc. – RBT, IBT, ABAT) (Provide documentation)')}
                {formData.expiredRBT && renderUpload('expiredRBTFile')}

                {renderCheckbox('expiredBA', 'Previously Certified Behaviour Analyst (expired, inactive, dormant, etc. – BCBA, BCaBA, QBA, QASP-S, etc.) (Provide documentation)')}
                {formData.expiredBA && renderUpload('expiredBAFile')}

                {renderCheckbox('otherABAQualifications', 'Other (e.g., individuals with relevant training and/or experience)')}
            </div>

            {isTherapistApplicant && (
                <div className="space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
                    <h3 className="font-semibold">Supervising Behaviour Analyst (RBT-SL applicants)</h3>
                    <p className="text-sm text-gray-600">
                        Your supervising Behaviour Analyst may be any appropriately licensed or credentialed Behaviour Analyst,
                        including one based overseas who supervises remotely. They do not need to be registered with BARB or
                        listed in its Therapist Directory. Their name and email will be shown on your public profile so the
                        public has a point of contact for queries, concerns or complaints.
                    </p>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <Label htmlFor="supervisorName">Full name</Label>
                            <Input
                                id="supervisorName"
                                name="supervisorName"
                                value={formData.supervisorName || ''}
                                onChange={handleInputChange}
                            />
                        </div>
                        <div>
                            <Label htmlFor="supervisorEmail">Professional email</Label>
                            <Input
                                id="supervisorEmail"
                                name="supervisorEmail"
                                type="email"
                                value={formData.supervisorEmail || ''}
                                onChange={handleInputChange}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
