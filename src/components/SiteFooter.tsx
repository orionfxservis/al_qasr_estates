import React from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import type { Emirate, Language, PropertyType } from '../types';
import { translations } from '../i18n';
import type { PolicyKey } from './PolicyModal';

interface SiteFooterProps {
  lang: Language;
  onToggleLang: () => void;
  onOpenAdmin: () => void;
  onOpenRequirement: () => void;
  onOpenPolicy: (policy: PolicyKey) => void;
  onFilterCollection: (opts: { emirate?: Emirate | 'Any'; propertyType?: PropertyType | 'All' }) => void;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({
  lang,
  onToggleLang,
  onOpenAdmin,
  onOpenRequirement,
  onOpenPolicy,
  onFilterCollection,
}) => {
  const isAr = lang === 'ar';
  const t = translations[lang];

  return (
    <footer className="bg-[#0B0D11] text-[#C8C3B9] border-t border-[#20242E] safe-pb">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Column 1: Brand & UAE Advisory Offices */}
          <div className="lg:col-span-4 space-y-4">
            <a
              href="#top"
              className="inline-block font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#C5A059]"
            >
              {t.brand}
            </a>
            <p className="text-xs sm:text-sm text-[#9C978E] leading-relaxed max-w-sm">
              {isAr
                ? 'دار استشارات عقارية فاخرة مرخصة من مؤسسة التنظيم العقاري في دبي (ORN 29418)، متخصصة في الفلل الشاطئية، شقق البنتهاوس، وإدارة الأصول في دبي وأبوظبي.'
                : 'RERA-licensed luxury real estate advisory (ORN 29418) curating waterfront villas, skyline penthouses, and institutional asset management across Dubai & Abu Dhabi.'}
            </p>

            <div className="pt-2 space-y-2.5 text-xs sm:text-sm text-[#B8B4AC]">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
                <span>
                  {isAr
                    ? 'بوابة القرية 4، مركز دبي المالي العالمي (DIFC) · جزيرة السعديات، أبوظبي'
                    : 'Gate Village 4, DIFC, Dubai · Saadiyat Marina, Abu Dhabi, UAE'}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C5A059] shrink-0" />
                <a
                  href="tel:+97145128800"
                  dir="ltr"
                  className="font-mono-num hover:text-[#E8C984] transition-colors"
                >
                  +971 4 512 8800
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C5A059] shrink-0" />
                <a
                  href="mailto:advisory@alqasrestates.ae"
                  className="hover:text-[#E8C984] transition-colors"
                >
                  advisory@alqasrestates.ae
                </a>
              </div>
            </div>
          </div>

          {/* Column 2: Explore Sections */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-[#F9F7F3] mb-4">
              {isAr ? 'استكشف الموقع' : 'Explore'}
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-[#A8A39A]">
              <li>
                <a href="#inventories" className="hover:text-[#C5A059] transition-colors">
                  {t.nav.inventories}
                </a>
              </li>
              <li>
                <a href="#investments" className="hover:text-[#C5A059] transition-colors">
                  {t.nav.investments}
                </a>
              </li>
              <li>
                <a href="#blog" className="hover:text-[#C5A059] transition-colors">
                  {isAr ? 'المدونة والتحليلات' : 'Insights & Blog'}
                </a>
              </li>
              <li>
                <a href="#query" className="hover:text-[#C5A059] transition-colors">
                  {isAr ? 'أرسل استفسارك' : 'Send Your Query'}
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenRequirement}
                  className="hover:text-[#C5A059] transition-colors cursor-pointer text-start"
                >
                  {t.nav.placeRequirement}
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Emirates & Property Collections */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold text-[#F9F7F3] mb-4">
              {isAr ? 'الإمارات والتصنيفات' : 'Emirates & Collections'}
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-[#A8A39A]">
              <li>
                <button
                  type="button"
                  onClick={() => onFilterCollection({ emirate: 'Dubai', propertyType: 'All' })}
                  className="hover:text-[#C5A059] transition-colors cursor-pointer text-start"
                >
                  {isAr ? 'عقارات دبي — نخلة جميرا وداون تاون' : 'Dubai — Palm Jumeirah & Downtown'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onFilterCollection({ emirate: 'Abu Dhabi', propertyType: 'All' })}
                  className="hover:text-[#C5A059] transition-colors cursor-pointer text-start"
                >
                  {isAr ? 'عقارات أبوظبي — جزيرة السعديات' : 'Abu Dhabi — Saadiyat Island'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onFilterCollection({ emirate: 'Any', propertyType: 'Villa' })}
                  className="hover:text-[#C5A059] transition-colors cursor-pointer text-start"
                >
                  {isAr ? 'فلل شاطئية وفلل جولف فاخرة' : 'Beachfront & Golf Course Villas'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onFilterCollection({ emirate: 'Any', propertyType: 'Penthouse' })}
                  className="hover:text-[#C5A059] transition-colors cursor-pointer text-start"
                >
                  {isAr ? 'شقق البنتهاوس والقصور السكنية' : 'Sky Penthouses & Waterfront Mansions'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="hover:text-[#C5A059] transition-colors cursor-pointer text-start"
                >
                  {isAr ? 'لوحة الإدارة التنفيذية' : 'Executive Admin Console'}
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Policies, Legal & Regulatory */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold text-[#F9F7F3] mb-4">
              {isAr ? 'السياسات والامتثال التنظيمي' : 'Legal & Policies'}
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-[#A8A39A]">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('privacy')}
                  className="hover:text-[#C5A059] transition-colors cursor-pointer text-start"
                >
                  {isAr ? 'سياسة الخصوصية (UAE PDPL)' : 'Privacy Policy (UAE PDPL)'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('terms')}
                  className="hover:text-[#C5A059] transition-colors cursor-pointer text-start"
                >
                  {isAr ? 'الشروط والأحكام' : 'Terms & Conditions'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('cookies')}
                  className="hover:text-[#C5A059] transition-colors cursor-pointer text-start"
                >
                  {isAr ? 'سياسة ملفات الارتباط' : 'Cookie Policy'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('rera')}
                  className="hover:text-[#C5A059] transition-colors cursor-pointer text-start"
                >
                  {isAr ? 'إفصاح ريرا ودائرة الأراضي (RERA / DLD)' : 'RERA & DLD Regulatory Disclosure'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('aml')}
                  className="hover:text-[#C5A059] transition-colors cursor-pointer text-start"
                >
                  {isAr ? 'سياسة مكافحة غسل الأموال (AML / KYC)' : 'AML / KYC Compliance Notice'}
                </button>
              </li>
              <li>
                <a
                  href="https://maps.google.com/help/terms_maps/?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#C5A059] transition-colors"
                >
                  {t.footer.mapsTerms}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Policy Rule */}
        <div className="mt-12 pt-6 border-t border-[#1D2029] flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#858077]">
          <p>
            © {new Date().getFullYear()} {t.footer.rights} ·{' '}
            {isAr ? 'جميع الحقوق محفوظة · RERA ORN 29418' : 'All Rights Reserved · RERA ORN 29418'}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <button
              type="button"
              onClick={() => onOpenPolicy('privacy')}
              className="hover:text-[#C5A059] transition-colors cursor-pointer"
            >
              {isAr ? 'الخصوصية' : 'Privacy'}
            </button>
            <span aria-hidden="true" className="text-[#353945]">
              ·
            </span>
            <button
              type="button"
              onClick={() => onOpenPolicy('terms')}
              className="hover:text-[#C5A059] transition-colors cursor-pointer"
            >
              {isAr ? 'الشروط' : 'Terms'}
            </button>
            <span aria-hidden="true" className="text-[#353945]">
              ·
            </span>
            <button
              type="button"
              onClick={() => onOpenPolicy('cookies')}
              className="hover:text-[#C5A059] transition-colors cursor-pointer"
            >
              {isAr ? 'ملفات الارتباط' : 'Cookies'}
            </button>
            <span aria-hidden="true" className="text-[#353945]">
              ·
            </span>
            <button
              type="button"
              onClick={onToggleLang}
              className="text-[#C5A059] hover:text-[#E8C984] transition-colors cursor-pointer font-medium"
            >
              {t.nav.langSwitch}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
