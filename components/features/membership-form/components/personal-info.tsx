import React, { useRef, useState } from 'react';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Button } from '../ui/button';
import type { ComponentProps } from '../types/form-types';
import { RESIDENCE_LABELS, type Residence } from '@/lib/fees';

function DateOfBirthInput({
    value,
    onChange,
}: {
    value: string;
    onChange: (iso: string) => void;
}) {
    const parts = value ? value.split('-') : [];
    const [day, setDay] = useState(parts[2] ?? '');
    const [month, setMonth] = useState(parts[1] ?? '');
    const [year, setYear] = useState(parts[0] ?? '');
    const [dateError, setDateError] = useState<string | null>(null);

    const monthRef = useRef<HTMLInputElement>(null);
    const yearRef = useRef<HTMLInputElement>(null);

    const emit = (d: string, m: string, y: string) => {
        if (d.length === 2 && m.length === 2 && y.length === 4) {
            const dayN = parseInt(d, 10);
            const monthN = parseInt(m, 10);
            const yearN = parseInt(y, 10);
            const parsed = new Date(yearN, monthN - 1, dayN);
            const isValid =
                monthN >= 1 && monthN <= 12 &&
                dayN >= 1 &&
                parsed.getFullYear() === yearN &&
                parsed.getMonth() === monthN - 1 &&
                parsed.getDate() === dayN;
            if (isValid) {
                setDateError(null);
                onChange(`${y}-${m}-${d}`);
            } else {
                setDateError('Invalid date');
                onChange('');
            }
        } else {
            setDateError(null);
            onChange('');
        }
    };

    const handleDay = (e: React.ChangeEvent<HTMLInputElement>) => {
        const v = e.target.value.replace(/\D/g, '').slice(0, 2);
        setDay(v);
        emit(v, month, year);
        if (v.length === 2) monthRef.current?.focus();
    };

    const handleMonth = (e: React.ChangeEvent<HTMLInputElement>) => {
        const v = e.target.value.replace(/\D/g, '').slice(0, 2);
        setMonth(v);
        emit(day, v, year);
        if (v.length === 2) yearRef.current?.focus();
    };

    const handleYear = (e: React.ChangeEvent<HTMLInputElement>) => {
        const v = e.target.value.replace(/\D/g, '').slice(0, 4);
        setYear(v);
        emit(day, month, v);
    };

    return (
        <>
        <div className="flex items-stretch border border-gray-300 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 bg-white h-10">
            <input
                type="text"
                inputMode="numeric"
                placeholder="DD"
                value={day}
                onChange={handleDay}
                maxLength={2}
                aria-label="Day"
                className="w-14 text-center text-sm outline-none bg-transparent py-2 placeholder-gray-400"
            />
            <span className="flex items-center text-gray-300 select-none">/</span>
            <input
                ref={monthRef}
                type="text"
                inputMode="numeric"
                placeholder="MM"
                value={month}
                onChange={handleMonth}
                maxLength={2}
                aria-label="Month"
                className="w-14 text-center text-sm outline-none bg-transparent py-2 placeholder-gray-400"
            />
            <span className="flex items-center text-gray-300 select-none">/</span>
            <input
                ref={yearRef}
                type="text"
                inputMode="numeric"
                placeholder="YYYY"
                value={year}
                onChange={handleYear}
                maxLength={4}
                aria-label="Year"
                className="w-20 text-center text-sm outline-none bg-transparent py-2 placeholder-gray-400"
            />
        </div>
        {dateError && <p className="text-xs text-red-500 mt-1">{dateError}</p>}
        </>
    );
}

const TITLES = ['Mr.', 'Mrs.', 'Miss', 'Ms.', 'Dr.'];
const RESIDENCES = Object.entries(RESIDENCE_LABELS) as [Residence, string][];

export function PersonalInfo({ formData, updateFormData }: ComponentProps) {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        updateFormData({ [e.target.name]: e.target.value });
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'front' | 'back') => {
        const file = e.target.files?.[0];
        if (file) {
            const key = type === 'front' ? 'nicFrontFile' : 'nicBackFile';
            const nameField = type === 'front' ? 'nicFrontFileName' : 'nicBackFileName';
            updateFormData({
                [nameField]: file.name,
                files: { ...formData.files, [key]: file },
            });
        }
    };

    const nicFrontFile = formData.files?.['nicFrontFile'] ?? null;
    const nicBackFile = formData.files?.['nicBackFile'] ?? null;

    return (
        <div className="space-y-4">
            <h2 className="text-2xl font-semibold">Section 1. Personal Information</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex gap-2">
                    <div className="w-24 shrink-0">
                        <Label htmlFor="title">Title <span className="text-red-500">*</span></Label>
                        <select
                            id="title"
                            name="title"
                            value={formData.title || ''}
                            onChange={(e) => updateFormData({ title: e.target.value })}
                            required
                            className="flex h-10 w-full rounded-lg border border-gray-200 bg-white px-2 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]"
                        >
                            <option value="" disabled>Select</option>
                            {TITLES.map((t) => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                    <div className="flex-1">
                        <Label htmlFor="firstName">First name <span className="text-red-500">*</span></Label>
                        <Input
                            id="firstName"
                            name="firstName"
                            value={formData.firstName || ''}
                            onChange={handleChange}
                            required
                        />
                    </div>
                </div>
                <div>
                    <Label htmlFor="surname">Surname <span className="text-red-500">*</span></Label>
                    <Input
                        id="surname"
                        name="surname"
                        value={formData.surname || ''}
                        onChange={handleChange}
                        required
                    />
                </div>
                <div>
                    <Label>Date of Birth <span className="text-red-500">*</span></Label>
                    <DateOfBirthInput
                        value={formData.dateOfBirth ?? ''}
                        onChange={(iso) => updateFormData({ dateOfBirth: iso })}
                    />
                    <p className="text-xs text-gray-400 mt-1">Day / Month / Year</p>
                </div>
                <div className="sm:col-span-2">
                    <Label htmlFor="addressLine">Address Line <span className="text-red-500">*</span></Label>
                    <Input
                        id="addressLine"
                        name="addressLine"
                        value={formData.addressLine || ''}
                        onChange={handleChange}
                        required
                    />
                </div>
                <div>
                    <Label htmlFor="city">City <span className="text-red-500">*</span></Label>
                    <Input
                        id="city"
                        name="city"
                        value={formData.city || ''}
                        onChange={handleChange}
                        required
                    />
                </div>
                <div>
                    <Label htmlFor="postCode">Post Code <span className="text-red-500">*</span></Label>
                    <Input
                        id="postCode"
                        name="postCode"
                        value={formData.postCode || ''}
                        onChange={handleChange}
                        required
                    />
                </div>
                <fieldset>
                    <legend className="text-sm font-medium leading-none mb-2">
                        Where do you currently live? <span className="text-red-500">*</span>
                    </legend>
                    <div className="flex gap-6">
                        {RESIDENCES.map(([value, label]) => (
                            <label key={value} className="flex items-center gap-2 text-sm cursor-pointer">
                                <input
                                    type="radio"
                                    name="currentResidence"
                                    value={value}
                                    checked={formData.currentResidence === value}
                                    onChange={() => updateFormData({ currentResidence: value })}
                                    required
                                    className="h-4 w-4 accent-[var(--color-primary)]"
                                />
                                {label}
                            </label>
                        ))}
                    </div>
                </fieldset>
                <div>
                    <Label htmlFor="phone">Phone <span className="text-red-500">*</span></Label>
                    <Input
                        id="phone"
                        name="phone"
                        value={formData.phone || ''}
                        onChange={handleChange}
                        required
                    />
                </div>
                <div>
                    <Label htmlFor="phoneOptional">Phone (Optional) </Label>
                    <Input
                        id="phoneOptional"
                        name="phoneOptional"
                        value={formData.phoneOptional || ''}
                        onChange={handleChange}
                    />
                </div>
                <div>
                    <Label htmlFor="email">Email <span className="text-red-500">*</span></Label>
                    <Input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email || ''}
                        onChange={handleChange}
                        required
                    />
                </div>
                <div className="sm:col-span-2">
                    <Label htmlFor="nicOrPassport">NIC or Passport <span className="text-red-500">*</span></Label>
                    <Input
                        id="nicOrPassport"
                        name="nicOrPassport"
                        value={formData.nicOrPassport || ''}
                        onChange={handleChange}
                        required
                    />
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div className="mt-2 ">
                            <Label htmlFor="nicFrontFileUpload">NIC/Passport Front Image </Label>
                            <input
                                type="file"
                                id="nicFrontFileUpload"
                                accept="image/*"
                                onChange={(e) => handleFileChange(e, 'front')}
                                className="hidden"
                            />
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => document.getElementById('nicFrontFileUpload')?.click()}
                            >
                                Upload Front Image
                            </Button>
                            {nicFrontFile && (
                                <div className="mt-2 border-dotted border-2 border-gray-300 p-2 rounded">
                                    <img src={URL.createObjectURL(nicFrontFile)} alt="NIC Front" className="w-32 h-32 object-cover mx-auto" />
                                    <span className="text-sm text-gray-600 block text-center mt-2">{nicFrontFile.name}</span>
                                </div>
                            )}
                        </div>
                        <div className="mt-2">
                            <Label htmlFor="nicBackFileUpload">NIC/Passport Back Image </Label>
                            <input
                                type="file"
                                id="nicBackFileUpload"
                                accept="image/*"
                                onChange={(e) => handleFileChange(e, 'back')}
                                className="hidden"
                            />
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => document.getElementById('nicBackFileUpload')?.click()}
                            >
                                Upload Back Image
                            </Button>
                            {nicBackFile && (
                                <div className="mt-2 border-dotted border-2 border-gray-300 p-2 rounded">
                                    <img src={URL.createObjectURL(nicBackFile)} alt="NIC Back" className="w-32 h-32 object-cover mx-auto" />
                                    <span className="text-sm text-gray-600 block text-center mt-2">{nicBackFile.name}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
            <p className="text-sm text-gray-500 mt-4">* Required fields</p>
        </div>
    );
}
