import React, { useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { CheckCircle2, ChevronDown } from 'lucide-react';
import type { Language } from '../types';
import { OperationType, db, generateValidDocId, handleFirestoreError } from '../firebase';
import type { PolicyKey } from './PolicyModal';

interface SendQuerySectionProps {
  lang: Language;
  onOpenPolicy: (policy: PolicyKey) => void;
}

const COUNTRY_CODES = [
  { code: '+971', iso: 'AE', label: 'UAE' },
  { code: '+966', iso: 'SA', label: 'KSA' },
  { code: '+974', iso: 'QA', label: 'Qatar' },
  { code: '+965', iso: 'KW', label: 'Kuwait' },
  { code: '+973', iso: 'BH', label: 'Bahrain' },
  { code: '+968', iso: 'OM', label: 'Oman' },
  { code: '+44', iso: 'GB', label: 'UK' },
  { code: '+1', iso: 'US', label: 'US' },
  { code: '+91', iso: 'IN', label: 'India' },
];

const PROPERTY_OPTIONS = [
  { value: 'Villa', en: 'Villas', ar: 'فلل فاخرة' },
  { value: 'Penthouse', en: 'Penthouses', ar: 'شقق بنتهاوس' },
  { value: 'Mansion', en: 'Waterfront Mansions', ar: 'قصور شاطئية' },
  { value: 'Apartment', en: 'Skyline Apartments', ar: 'شقق بإطلالة أفقية' },
  { value: 'Townhouse', en: 'Townhouses', ar: 'تاون هاوس' },
  { value: 'Commercial', en: 'Commercial & Plots', ar: 'عقارات تجارية وأراضٍ' },
];

const TIMELINE_OPTIONS = [
  { value: 'Immediate (0–3 Months)', en: 'Immediate (0–3 Months)', ar: 'فوري (خلال 0–3 أشهر)' },
  { value: '3–6 Months', en: 'Within 3–6 Months', ar: 'خلال 3–6 أشهر' },
  { value: '6–12 Months', en: 'Within 6–12 Months', ar: 'خلال 6–12 شهراً' },
  { value: '12+ Months / Off-Plan', en: '12+ Months / Off-Plan', ar: 'أكثر من سنة / قيد الإنشاء' },
];

const PURPOSE_OPTIONS = [
  {
    value: 'Primary Residence',
    purposeKey: 'buy' as const,
    en: 'End-Use / Primary Residence',
    ar: 'السكن الشخصي / الإقامة الرئيسية',
  },
  {
    value: 'Investment & Rental Yield',
    purposeKey: 'invest' as const,
    en: 'Investment / High Rental Yield',
    ar: 'استثمار وعائد إيجاري مرتفع',
  },
  {
    value: 'UAE Golden Visa',
    purposeKey: 'invest' as const,
    en: 'UAE 10-Year Golden Visa',
    ar: 'الحصول على الإقامة الذهبية',
  },
  {
    value: 'Holiday Home',
    purposeKey: 'buy' as const,
    en: 'Holiday / Second Residence',
    ar: 'منزل عطلات / إقامة ثانية',
  },
  {
    value: 'Annual Luxury Lease',
    purposeKey: 'rent' as const,
    en: 'Annual Luxury Lease',
    ar: 'استئجار سنوي فاخر',
  },
];

export const SendQuerySection: React.FC<SendQuerySectionProps> = ({ lang, onOpenPolicy }) => {
  const isAr = lang === 'ar';

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [dialCode, setDialCode] = useState('+971');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [propertyType, setPropertyType] = useState('Villa');
  const [timeline, setTimeline] = useState('');
  const [buyingPurpose, setBuyingPurpose] = useState('');
  const [agreedPrivacy, setAgreedPrivacy] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const cleanedDigits = phoneNumber.replace(/[^\d\s-]/g, '').trim();
    const fullPhone = `${dialCode} ${cleanedDigits}`.trim();

    if (trimmedName.length < 2 || trimmedName.length > 100) {
      setErrorMsg(isAr ? 'يرجى إدخال الاسم الكامل.' : 'Please enter your full name.');
      return;
    }
    if (!trimmedEmail.includes('@') || trimmedEmail.length < 5 || trimmedEmail.length > 120) {
      setErrorMsg(
        isAr ? 'يرجى إدخال بريد إلكتروني صحيح.' : 'Please enter a valid email address.',
      );
      return;
    }
    if (cleanedDigits.length < 5 || fullPhone.length > 30) {
      setErrorMsg(
        isAr ? 'يرجى إدخال رقم هاتف متحرك صحيح.' : 'Please enter a valid mobile number.',
      );
      return;
    }
    if (!agreedPrivacy) {
      setErrorMsg(
        isAr
          ? 'يرجى الموافقة على سياسة الخصوصية للمتابعة.'
          : 'Please agree to the privacy policy before submitting.',
      );
      return;
    }

    setSubmitting(true);
    const reqId = generateValidDocId('qry');
    const docPath = `requirements/${reqId}`;

    const matchedPurpose =
      PURPOSE_OPTIONS.find((p) => p.value === buyingPurpose)?.purposeKey || 'buy';

    const noteParts = [
      `Source: Send Your Query`,
      `Interest: ${propertyType}`,
      timeline ? `Timeline: ${timeline}` : null,
      buyingPurpose ? `Purpose: ${buyingPurpose}` : null,
      'Privacy Policy Accepted: Yes',
    ].filter(Boolean);

    try {
      await setDoc(doc(db, 'requirements', reqId), {
        clientName: trimmedName.slice(0, 100),
        phone: fullPhone.slice(0, 30),
        email: trimmedEmail.slice(0, 120),
        purpose: matchedPurpose,
        emirate: 'Any',
        propertyType: propertyType.slice(0, 50),
        budgetAed: 0,
        preferredLanguage: lang,
        notes: noteParts.join(' · ').slice(0, 1000),
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setSubmitted(true);
      setFullName('');
      setEmail('');
      setPhoneNumber('');
      setTimeline('');
      setBuyingPurpose('');
      setAgreedPrivacy(false);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, docPath);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="query"
      className="bg-white text-[#141413] py-16 sm:py-24 border-b border-[#E6E0D5]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column — Sobha Editorial Serif Headline */}
          <div className="lg:col-span-4 lg:pt-2">
            <h2
              className="font-display font-medium text-[#141413] leading-[1.12] tracking-tight"
              style={{
                fontSize: 'clamp(2.25rem, 3.6vw, 3.35rem)',
                textWrap: 'balance',
              }}
            >
              {isAr
                ? 'هل تحتاج مساعدة في العثور على الفيلا المناسبة لك؟'
                : 'Need help finding the right villa for you?'}
            </h2>
          </div>

          {/* Right Column — Clean 2-Column Rounded Inquiry Form */}
          <div className="lg:col-span-8">
            {submitted ? (
              <div className="rounded-2xl border border-[#E6E0D5] bg-[#FAF8F4] p-8 sm:p-10 text-center">
                <CheckCircle2 className="w-11 h-11 text-[#8C6823] mx-auto mb-3" />
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#141413]">
                  {isAr ? 'تم استلام استفسارك بنجاح' : 'Your Query Has Been Received'}
                </h3>
                <p className="text-sm text-[#5C574E] max-w-md mx-auto mt-2 leading-relaxed">
                  {isAr
                    ? 'شكراً لتواصلك مع القصر للعقارات. سيتواصل معك أحد مستشارينا المعتمدين في الإمارات قريباً بعروض مخصصة.'
                    : 'Thank you for contacting Al-Qasr Estates. A senior UAE property advisor will get in touch with tailored recommendations shortly.'}
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-6 rounded-full border border-[#141413] px-9 py-3 text-xs font-medium tracking-[0.2em] uppercase text-[#141413] hover:bg-[#0F1115] hover:text-[#C5A059] hover:border-[#0F1115] transition-colors cursor-pointer"
                >
                  {isAr ? 'إرسال استفسار آخر' : 'Send Another Query'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                {errorMsg && (
                  <div className="mb-5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-800">
                    {errorMsg}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  {/* Full Name * */}
                  <div>
                    <input
                      type="text"
                      required
                      maxLength={100}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={isAr ? 'الاسم الكامل *' : 'Full name *'}
                      aria-label={isAr ? 'الاسم الكامل' : 'Full name'}
                      className="w-full h-[52px] px-4 rounded-xl border border-[#CFCAC1] bg-white text-sm text-[#141413] placeholder:text-[#6E6A63] focus:outline-none focus:border-[#B88E3E] transition-colors"
                    />
                  </div>

                  {/* Email * */}
                  <div>
                    <input
                      type="email"
                      required
                      maxLength={120}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={isAr ? 'البريد الإلكتروني *' : 'Email *'}
                      aria-label={isAr ? 'البريد الإلكتروني' : 'Email'}
                      className="w-full h-[52px] px-4 rounded-xl border border-[#CFCAC1] bg-white text-sm text-[#141413] placeholder:text-[#6E6A63] focus:outline-none focus:border-[#B88E3E] transition-colors"
                    />
                  </div>

                  {/* Country Code + Phone Number */}
                  <div className="flex items-center gap-2.5" dir="ltr">
                    <div className="relative shrink-0">
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 flex items-center"
                      >
                        {dialCode === '+971' ? (
                          <svg
                            viewBox="0 0 24 16"
                            className="w-5 h-3.5 rounded-[2px] border border-black/10"
                          >
                            <rect width="24" height="5.33" y="0" fill="#00732F" />
                            <rect width="24" height="5.34" y="5.33" fill="#FFFFFF" />
                            <rect width="24" height="5.33" y="10.67" fill="#000000" />
                            <rect width="6.5" height="16" x="0" y="0" fill="#FF0000" />
                          </svg>
                        ) : (
                          <span className="text-[10px] font-semibold text-[#6E6A63] w-5 text-center">
                            {COUNTRY_CODES.find((c) => c.code === dialCode)?.iso || 'INT'}
                          </span>
                        )}
                      </span>
                      <select
                        aria-label="Country calling code"
                        value={dialCode}
                        onChange={(e) => setDialCode(e.target.value)}
                        className="appearance-none h-[52px] pl-10 pr-7 rounded-xl border border-[#CFCAC1] bg-white text-sm font-mono-num text-[#141413] focus:outline-none focus:border-[#B88E3E] cursor-pointer"
                      >
                        {COUNTRY_CODES.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.code}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-[#7A756D] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
                    </div>

                    <input
                      type="tel"
                      required
                      maxLength={22}
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="XX XXX XXXX"
                      aria-label={isAr ? 'رقم الهاتف' : 'Mobile number'}
                      className="flex-1 min-w-0 h-[52px] px-4 rounded-xl border border-[#CFCAC1] bg-white text-sm font-mono-num text-[#141413] placeholder:text-[#8A857D] focus:outline-none focus:border-[#B88E3E] transition-colors"
                    />
                  </div>

                  {/* Property Category (Defaults to Villas matching screenshot) */}
                  <div className="relative">
                    <select
                      aria-label={isAr ? 'نوع العقار' : 'Property category'}
                      value={propertyType}
                      onChange={(e) => setPropertyType(e.target.value)}
                      className="appearance-none w-full h-[52px] ps-4 pe-10 rounded-xl border border-[#CFCAC1] bg-white text-sm text-[#141413] focus:outline-none focus:border-[#B88E3E] cursor-pointer transition-colors"
                    >
                      {PROPERTY_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {isAr ? opt.ar : opt.en}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-[#5C574E] pointer-events-none absolute top-1/2 -translate-y-1/2 end-3.5" />
                  </div>

                  {/* Timeline to Purchase */}
                  <div className="relative">
                    <select
                      aria-label={isAr ? 'الجدول الزمني للشراء' : 'Timeline to purchase'}
                      value={timeline}
                      onChange={(e) => setTimeline(e.target.value)}
                      className={`appearance-none w-full h-[52px] ps-4 pe-10 rounded-xl border border-[#CFCAC1] bg-white text-sm focus:outline-none focus:border-[#B88E3E] cursor-pointer transition-colors ${
                        timeline ? 'text-[#141413]' : 'text-[#5C574E]'
                      }`}
                    >
                      <option value="">
                        {isAr ? 'الجدول الزمني للشراء' : 'Timeline to purchase'}
                      </option>
                      {TIMELINE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {isAr ? opt.ar : opt.en}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-[#5C574E] pointer-events-none absolute top-1/2 -translate-y-1/2 end-3.5" />
                  </div>

                  {/* Purpose of Buying */}
                  <div className="relative">
                    <select
                      aria-label={isAr ? 'الغرض من الشراء' : 'Purpose of buying'}
                      value={buyingPurpose}
                      onChange={(e) => setBuyingPurpose(e.target.value)}
                      className={`appearance-none w-full h-[52px] ps-4 pe-10 rounded-xl border border-[#CFCAC1] bg-white text-sm focus:outline-none focus:border-[#B88E3E] cursor-pointer transition-colors ${
                        buyingPurpose ? 'text-[#141413]' : 'text-[#5C574E]'
                      }`}
                    >
                      <option value="">
                        {isAr ? 'الغرض من الشراء' : 'Purpose of buying'}
                      </option>
                      {PURPOSE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {isAr ? opt.ar : opt.en}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-[#5C574E] pointer-events-none absolute top-1/2 -translate-y-1/2 end-3.5" />
                  </div>

                  {/* Privacy Checkbox (Bottom Left) */}
                  <div className="pt-1 flex items-start gap-3">
                    <input
                      id="query-privacy-consent"
                      type="checkbox"
                      checked={agreedPrivacy}
                      onChange={(e) => setAgreedPrivacy(e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded border-[#B8B2A8] accent-[#0F1115] cursor-pointer shrink-0"
                    />
                    <label
                      htmlFor="query-privacy-consent"
                      className="text-xs sm:text-sm text-[#3A3732] leading-snug cursor-pointer"
                    >
                      {isAr ? (
                        <>
                          لقد قرأت وأوافق على{' '}
                          <button
                            type="button"
                            onClick={() => onOpenPolicy('privacy')}
                            className="underline underline-offset-2 text-[#141413] hover:text-[#8C6823] cursor-pointer"
                          >
                            سياسة الخصوصية.
                          </button>{' '}
                          *
                        </>
                      ) : (
                        <>
                          I&apos;ve read and agree to the{' '}
                          <button
                            type="button"
                            onClick={() => onOpenPolicy('privacy')}
                            className="underline underline-offset-2 text-[#141413] hover:text-[#8C6823] cursor-pointer"
                          >
                            privacy policy.
                          </button>{' '}
                          *
                        </>
                      )}
                    </label>
                  </div>

                  {/* Pill Outlined Submit Button + Legal Caption (Bottom Right) */}
                  <div className="pt-1 flex flex-col items-start">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="min-w-[172px] h-[50px] px-10 rounded-full border border-[#141413] bg-white text-[#141413] text-xs font-medium tracking-[0.22em] hover:bg-[#0F1115] hover:text-[#C5A059] hover:border-[#0F1115] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {submitting
                        ? isAr
                          ? 'جاري الإرسال...'
                          : 'SUBMITTING...'
                        : isAr
                          ? 'إرسال الطلب'
                          : 'SUBMIT'}
                    </button>

                    <p className="mt-4 text-[11px] sm:text-xs text-[#6E6A63] leading-relaxed">
                      {isAr ? (
                        <>
                          هذا الموقع محمي وفق معايير حماية البيانات الإماراتية وتنطبق عليه{' '}
                          <button
                            type="button"
                            onClick={() => onOpenPolicy('privacy')}
                            className="text-[#2B59C3] underline hover:text-[#1D3E8A] cursor-pointer"
                          >
                            سياسة الخصوصية
                          </button>{' '}
                          و
                          <button
                            type="button"
                            onClick={() => onOpenPolicy('terms')}
                            className="text-[#2B59C3] underline hover:text-[#1D3E8A] cursor-pointer"
                          >
                            شروط الخدمة
                          </button>
                          .
                        </>
                      ) : (
                        <>
                          This site is protected under UAE data privacy standards and our{' '}
                          <button
                            type="button"
                            onClick={() => onOpenPolicy('privacy')}
                            className="text-[#2B59C3] underline hover:text-[#1D3E8A] cursor-pointer"
                          >
                            Privacy Policy
                          </button>{' '}
                          and{' '}
                          <button
                            type="button"
                            onClick={() => onOpenPolicy('terms')}
                            className="text-[#2B59C3] underline hover:text-[#1D3E8A] cursor-pointer"
                          >
                            Terms of Service
                          </button>{' '}
                          apply.
                        </>
                      )}
                    </p>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
