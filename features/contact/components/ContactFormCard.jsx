'use client';

import { useState } from 'react';
import {
    ArrowRight,
    Briefcase,
    Building2,
    Mail,
    Send,
    User,
    Wallet,
} from 'lucide-react';
import SectionHeader from '@/components/ui/SectionHeader';
import SectionScrollReveal from '@/components/common/SectionScrollReveal';
import Button from '@/components/ui/Button';
import {
    CheckboxField,
    SelectInput,
    TextInput,
} from '@/components/ui/FormField';
import { VoiceMessageField } from '@/components/ui/VoiceMessageField';
import { submitContactInquiry } from '../api/contact.service';

const INITIAL_FORM = {
    fullName: '',
    email: '',
    company: '',
    projectType: '',
    budget: '',
    message: '',
    includeNda: false,
};

export function ContactFormCard({ data, isRtl = false }) {
    const [form, setForm] = useState(INITIAL_FORM);
    const [messageMode, setMessageMode] = useState('text'); // 'text' | 'voice'
    const [voiceNote, setVoiceNote] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [status, setStatus] = useState(null);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus(null);

        if (messageMode === 'voice' && !voiceNote) {
            setStatus({
                type: 'error',
                text: isRtl
                    ? 'يرجى تسجيل رسالة صوتية أولاً أو التبديل إلى الكتابة.'
                    : 'Please record a voice note first or switch to text.',
            });
            return;
        }

        setIsSubmitting(true);

        try {
            await submitContactInquiry({
                ...form,
                messageMode,
                voiceNote: messageMode === 'voice' ? voiceNote : null,
            });

            setStatus({ type: 'success', text: data.successMessage });
            setForm(INITIAL_FORM);
            setVoiceNote(null);
            setMessageMode('text');
        } catch {
            setStatus({
                type: 'error',
                text: isRtl
                    ? 'حدث خطأ أثناء الإرسال. حاول مرة أخرى.'
                    : 'Something went wrong. Please try again.',
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <SectionScrollReveal
            preset="slide-end"
            duration={0.6}
            start="top 88%"
            className="flex flex-col justify-center px-6 py-14 sm:px-12 lg:col-span-6"
        >
            <SectionHeader
                eyebrow={data.formEyebrow}
                heading={data.formHeading}
                headingAccent={data.formHeadingAccent}
                subtitle={data.formSubtitle}
                icon={Send}
                theme="lime"
                layout="start"
                className="mb-8 lg:mb-10"
            />

            <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <TextInput
                        name="fullName"
                        label={data.fields.fullName.label}
                        placeholder={data.fields.fullName.placeholder}
                        leftIcon={User}
                        required
                        value={form.fullName}
                        onChange={handleChange}
                    />
                    <TextInput
                        type="email"
                        name="email"
                        label={data.fields.email.label}
                        placeholder={data.fields.email.placeholder}
                        leftIcon={Mail}
                        required
                        value={form.email}
                        onChange={handleChange}
                    />
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <TextInput
                        name="company"
                        label={data.fields.company.label}
                        placeholder={data.fields.company.placeholder}
                        leftIcon={Building2}
                        value={form.company}
                        onChange={handleChange}
                    />
                    <TextInput
                        name="projectType"
                        label={data.fields.projectType.label}
                        placeholder={data.fields.projectType.placeholder}
                        leftIcon={Briefcase}
                        value={form.projectType}
                        onChange={handleChange}
                    />
                </div>

                <SelectInput
                    name="budget"
                    label={data.fields.budget.label}
                    placeholder={data.fields.budget.placeholder}
                    options={data.fields.budget.options}
                    leftIcon={Wallet}
                    value={form.budget}
                    onChange={handleChange}
                />

                <VoiceMessageField
                    name="message"
                    label={data.fields.message.label}
                    placeholder={data.fields.message.placeholder}
                    required
                    rows={4}
                    mode={messageMode}
                    onModeChange={setMessageMode}
                    textValue={form.message}
                    onTextChange={handleChange}
                    audioFile={voiceNote}
                    onAudioChange={setVoiceNote}
                    labels={
                        isRtl
                            ? {
                                textTab: 'كتابة نص',
                                voiceTab: 'رسالة صوتية',
                                startRecording: 'اضغط لبدء تسجيل الرسالة الصوتية',
                                recording: 'جاري التسجيل...',
                                stop: 'إيقاف',
                                ready: 'التسجيل الصوتي جاهز للإرسال',
                                remove: 'حذف التسجيل',
                                micError: 'تم رفض الوصول للميكروفون. يرجى السماح بالإذن.',
                            }
                            : undefined
                    }
                />

                {status && (
                    <p
                        className={`text-xs font-medium ${status.type === 'success' ? 'text-[#a9f542]' : 'text-red-400'
                            }`}
                    >
                        {status.text}
                    </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <CheckboxField
                        name="includeNda"
                        label={data.fields.nda}
                        checked={form.includeNda}
                        onChange={handleChange}
                    />

                    <Button
                        type="submit"
                        variant="glow"
                        size="md"
                        isLoading={isSubmitting}
                        rightIcon={ArrowRight}
                        rtlFlipRightIcon
                    >
                        {isSubmitting ? data.submittingLabel : data.submitLabel}
                    </Button>
                </div>
            </form>
        </SectionScrollReveal>
    );
}

export default ContactFormCard;
