import React, { useEffect, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { CheckCircle2, X } from 'lucide-react';
import type { Emirate, Language, Property } from '../types';
import { EMIRATE_LABELS, PROPERTY_TYPE_LABELS, translations } from '../i18n';
import { OperationType, db, generateValidDocId, handleFirestoreError } from '../firebase';

interface RequirementModalProps {
  isOpen: boolean;
  lang: Language;
  preselectedProperty?: Property | null;
  onClose: () => void;
}

export const RequirementModal: React.FC<RequirementModalProps> = ({
  isOpen,
  lang,
  preselectedProperty,
  onClose,
}) => {
  const t = translations[lang].requirement;

  const [clientName, setClientName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [purpose, setPurpose] = useState<'buy' | 'rent' | 'invest'>('buy');
  const [emirate, setEmirate] = useState<Emirate | 'Any'>('Dubai');
  const [propertyType, setPropertyType] = useState('Villa');
  const [budgetAed, setBudgetAed] = useState<number>(10000000);
  const [bedrooms, setBedrooms] = useState<number>(4);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setSubmitted(false);
    setFormError(null);
    if (preselectedProperty) {
      setPurpose(
        preselectedProperty.isInvestmentOpportunity
          ? 'invest'
          : preselectedProperty.listingType === 'rent'
            ? 'rent'
            : 'buy',
      );
      setEmirate(preselectedProperty.emirate);
      setPropertyType(preselectedProperty.propertyType);
      setBudgetAed(preselectedProperty.priceAed);
      setBedrooms(preselectedProperty.bedrooms);
      setNotes(
        lang === 'ar'
          ? `استفسار حول: ${preselectedProperty.titleAr}`
          : `Inquiry regarding: ${preselectedProperty.titleEn}`,
      );
    }
  }, [isOpen, preselectedProperty, lang]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedName = clientName.trim();
    const trimmedPhone = phone.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2 || trimmedName.length > 100) {
      setFormError(lang === 'ar' ? 'يرجى إدخال اسم صحيح.' : 'Please enter a valid full name.');
      return;
    }
    if (trimmedPhone.length < 6 || trimmedPhone.length > 30) {
      setFormError(lang === 'ar' ? 'يرجى إدخال رقم هاتف صحيح.' : 'Please enter a valid mobile number.');
      return;
    }
    if (!trimmedEmail.includes('@') || trimmedEmail.length < 5 || trimmedEmail.length > 120) {
      setFormError(lang === 'ar' ? 'يرجى إدخال بريد إلكتروني صحيح.' : 'Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    const reqId = generateValidDocId('req');
    const docPath = `requirements/${reqId}`;

    try {
      const payload: Record<string, unknown> = {
        clientName: trimmedName.slice(0, 100),
        phone: trimmedPhone.slice(0, 30),
        email: trimmedEmail.slice(0, 120),
        purpose,
        emirate,
        propertyType: propertyType.slice(0, 50),
        budgetAed: Math.min(1000000000, Math.max(0, Number(budgetAed) || 0)),
        bedrooms: Math.min(30, Math.max(0, Number(bedrooms) || 0)),
        preferredLanguage: lang,
        notes: notes.trim().slice(0, 1000),
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (preselectedProperty?.id) {
        payload.propertyId = preselectedProperty.id.slice(0, 128);
      }

      await setDoc(doc(db, 'requirements', reqId), payload);
      setSubmitted(true);
      setClientName('');
      setPhone('');
      setEmail('');
      setNotes('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, docPath);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F1115]/75 flex items-end sm:items-center justify-center sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={t.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white w-full max-w-xl sm:rounded-2xl border border-[#E2DBD0] shadow-2xl overflow-hidden max-h-[94vh] flex flex-col">
        <div className="px-6 py-5 border-b border-[#EAE4DA] flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#141413]">{t.title}</h2>
            <p className="text-xs sm:text-sm text-[#615C53] mt-1">{t.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-lg border border-[#E2DBD0] text-[#141413] hover:bg-[#F5F1EA] inline-flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto safe-pb">
          {submitted ? (
            <div className="py-8 text-center">
              <CheckCircle2 className="w-12 h-12 text-[#16A34A] mx-auto mb-3" />
              <h3 className="font-display text-2xl font-semibold text-[#141413]">
                {t.successTitle}
              </h3>
              <p className="text-sm text-[#5C574E] max-w-md mx-auto mt-2 leading-relaxed">
                {t.successBody}
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 px-6 py-2.5 rounded-lg bg-[#0F1115] text-[#C5A059] text-sm font-semibold hover:bg-[#1E222B] transition-colors cursor-pointer"
              >
                {t.done}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {formError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#524D45] mb-1.5">
                  {t.purpose}
                </label>
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F4F0E8] rounded-lg">
                  {(
                    [
                      ['buy', t.purposeBuy],
                      ['rent', t.purposeRent],
                      ['invest', t.purposeInvest],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setPurpose(val)}
                      className={`py-2 px-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        purpose === val
                          ? 'bg-[#0F1115] text-[#C5A059]'
                          : 'text-[#524D45] hover:text-[#141413]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#524D45] mb-1">
                    {t.fullName} *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder={lang === 'ar' ? 'الاسم الكامل' : 'e.g. Abdullah Al Mazrouei'}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCD5C9] text-sm focus:outline-none focus:border-[#B88E3E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#524D45] mb-1">
                    {t.phone} *
                  </label>
                  <input
                    type="tel"
                    required
                    maxLength={30}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+971 50 000 0000"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCD5C9] text-sm font-mono-num focus:outline-none focus:border-[#B88E3E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#524D45] mb-1">
                  {t.email} *
                </label>
                <input
                  type="email"
                  required
                  maxLength={120}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.ae"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCD5C9] text-sm focus:outline-none focus:border-[#B88E3E]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#524D45] mb-1">
                    {t.emirate}
                  </label>
                  <select
                    value={emirate}
                    onChange={(e) => setEmirate(e.target.value as Emirate | 'Any')}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCD5C9] bg-white text-sm focus:outline-none focus:border-[#B88E3E]"
                  >
                    {(['Any', 'Dubai', 'Abu Dhabi', 'Sharjah', 'Ras Al Khaimah'] as const).map(
                      (em) => (
                        <option key={em} value={em}>
                          {EMIRATE_LABELS[em][lang]}
                        </option>
                      ),
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524D45] mb-1">
                    {t.propertyType}
                  </label>
                  <select
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCD5C9] bg-white text-sm focus:outline-none focus:border-[#B88E3E]"
                  >
                    {(['Villa', 'Penthouse', 'Apartment', 'Mansion', 'Townhouse', 'Commercial'] as const).map(
                      (pt) => (
                        <option key={pt} value={pt}>
                          {PROPERTY_TYPE_LABELS[pt][lang]}
                        </option>
                      ),
                    )}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#524D45] mb-1">
                    {t.budget}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={1000000000}
                    step={100000}
                    value={budgetAed}
                    onChange={(e) => setBudgetAed(Number(e.target.value) || 0)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCD5C9] text-sm font-mono-num focus:outline-none focus:border-[#B88E3E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#524D45] mb-1">
                    {t.bedrooms}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={20}
                    value={bedrooms}
                    onChange={(e) => setBedrooms(Number(e.target.value) || 0)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCD5C9] text-sm font-mono-num focus:outline-none focus:border-[#B88E3E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#524D45] mb-1">
                  {t.notes}
                </label>
                <textarea
                  rows={3}
                  maxLength={1000}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCD5C9] text-sm focus:outline-none focus:border-[#B88E3E]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-lg bg-[#B88E3E] text-[#0F1115] font-semibold text-sm hover:bg-[#C5A059] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? t.submitting : t.submit}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
