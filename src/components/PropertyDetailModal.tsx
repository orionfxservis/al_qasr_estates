import React, { useEffect, useState } from 'react';
import { Box, Calculator, Check, Home, MapPin, X } from 'lucide-react';
import type { Language, Property } from '../types';
import { EMIRATE_LABELS, PROPERTY_TYPE_LABELS, STATUS_LABELS, formatAed, translations } from '../i18n';
import { VirtualTour3D } from './VirtualTour3D';
import { PropertyMap } from './PropertyMap';
import { MortgageCalculator } from './MortgageCalculator';

export type DetailTab = '3d' | 'overview' | 'map' | 'mortgage';

interface PropertyDetailModalProps {
  property: Property | null;
  initialTab?: DetailTab;
  lang: Language;
  onClose: () => void;
  onInquire: (property: Property) => void;
}

export const PropertyDetailModal: React.FC<PropertyDetailModalProps> = ({
  property,
  initialTab = '3d',
  lang,
  onClose,
  onInquire,
}) => {
  const [activeTab, setActiveTab] = useState<DetailTab>(initialTab);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
    setImgFailed(false);
  }, [property?.id, initialTab]);

  useEffect(() => {
    if (!property) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [property, onClose]);

  if (!property) return null;

  const t = translations[lang].detail;
  const invT = translations[lang].inventories;
  const title = lang === 'ar' ? property.titleAr : property.titleEn;
  const community = lang === 'ar' ? property.communityAr : property.communityEn;
  const description = lang === 'ar' ? property.descriptionAr : property.descriptionEn;
  const paymentPlan = lang === 'ar' ? property.paymentPlanAr : property.paymentPlanEn;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F1115]/80 flex items-end sm:items-center justify-center sm:p-4 lg:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[#F9F7F3] w-full max-w-6xl sm:rounded-2xl border border-[#DED7CB] shadow-2xl max-h-[96vh] sm:max-h-[92vh] flex flex-col overflow-hidden">
        {/* Top Modal Header */}
        <div className="px-5 sm:px-7 py-4 bg-white border-b border-[#E6E0D5] flex items-start sm:items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-xs text-[#7A6A4F]">
              <span>{community}</span>
              <span aria-hidden="true">·</span>
              <span>{EMIRATE_LABELS[property.emirate][lang]}</span>
              <span aria-hidden="true">·</span>
              <span>{PROPERTY_TYPE_LABELS[property.propertyType][lang]}</span>
              <span aria-hidden="true">·</span>
              <span>{STATUS_LABELS[property.status][lang]}</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#141413] truncate mt-0.5">
              {title}
            </h2>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden md:block text-end">
              <p className="text-lg font-mono-num font-semibold text-[#141413]">
                {formatAed(property.priceAed, lang)}
                {property.listingType === 'rent' && (
                  <span className="text-xs font-normal text-[#615C53] ms-1">
                    {invT.perYear}
                  </span>
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.close}
              className="w-10 h-10 rounded-lg border border-[#E2DBD0] bg-white text-[#141413] hover:bg-[#F4F0E8] inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Interactive Tab Bar */}
        <div className="px-5 sm:px-7 py-3 bg-[#F4F0E8] border-b border-[#E6E0D5] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-0.5 sm:pb-0">
            {(
              [
                ['3d', t.tab3d, Box],
                ['overview', t.tabOverview, Home],
                ['map', t.tabMap, MapPin],
                ['mortgage', t.tabMortgage, Calculator],
              ] as const
            ).map(([key, label, Icon]) => {
              const isActive = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveTab(key)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#0F1115] text-[#C5A059]'
                      : 'text-[#4F4A42] hover:bg-white hover:text-[#141413]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onInquire(property)}
            className="w-full sm:w-auto px-4 py-2 rounded-lg bg-[#B88E3E] text-[#0F1115] font-semibold text-xs sm:text-sm hover:bg-[#C5A059] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.inquireBtn}
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 safe-pb">
          {activeTab === '3d' && <VirtualTour3D property={property} lang={lang} />}

          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
              <div className="lg:col-span-7">
                <div className="aspect-[4/3] w-full rounded-xl overflow-hidden border border-[#E6E0D5] bg-[#1A1D24]">
                  {property.imageUrl && !imgFailed ? (
                    <img
                      src={property.imageUrl}
                      alt={title}
                      referrerPolicy="no-referrer"
                      onError={() => setImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#1C1F28] to-[#2B251B] flex flex-col items-center justify-center p-6 text-center">
                      <Home className="w-10 h-10 text-[#C5A059] mb-2" />
                      <span className="font-display text-lg text-[#F9F7F3]">{title}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5 space-y-6">
                <div className="pb-5 border-b border-[#E6E0D5]">
                  <p className="text-2xl sm:text-3xl font-mono-num font-semibold text-[#141413]">
                    {formatAed(property.priceAed, lang)}
                    {property.listingType === 'rent' && (
                      <span className="text-sm font-normal text-[#615C53] ms-1.5">
                        {invT.perYear}
                      </span>
                    )}
                  </p>
                  <div className="flex items-center flex-wrap gap-x-3 gap-y-1 text-sm text-[#5C574E] mt-2 font-mono-num">
                    <span>
                      {property.bedrooms} {invT.beds}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {property.bathrooms} {invT.baths}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {property.areaSqft.toLocaleString()} {invT.sqft}
                    </span>
                  </div>
                  {paymentPlan && (
                    <p className="text-xs text-[#8C6823] font-medium mt-2">{paymentPlan}</p>
                  )}
                </div>

                {description && (
                  <p className="text-sm sm:text-[15px] text-[#3E3A34] leading-relaxed">
                    {description}
                  </p>
                )}

                {property.features && property.features.length > 0 && (
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#141413] mb-3">
                      {t.keyFeatures}
                    </h3>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {property.features.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-center gap-2 text-xs sm:text-sm text-[#3E3A34]"
                        >
                          <Check className="w-4 h-4 text-[#B88E3E] shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'map' && (
            <PropertyMap
              properties={[property]}
              focusedProperty={property}
              lang={lang}
              heightClass="h-[460px] sm:h-[540px]"
            />
          )}

          {activeTab === 'mortgage' && (
            <MortgageCalculator
              initialPriceAed={
                property.listingType === 'sale' ? property.priceAed : property.priceAed * 14
              }
              lang={lang}
            />
          )}
        </div>
      </div>
    </div>
  );
};
