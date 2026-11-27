import React from 'react';
import { X } from 'lucide-react';
import type { Language } from '../types';

export type PolicyKey = 'privacy' | 'terms' | 'cookies' | 'rera' | 'aml';

interface PolicyModalProps {
  policy: PolicyKey | null;
  lang: Language;
  onClose: () => void;
}

interface PolicyDoc {
  titleEn: string;
  titleAr: string;
  updatedEn: string;
  updatedAr: string;
  sections: Array<{
    headingEn: string;
    headingAr: string;
    bodyEn: string;
    bodyAr: string;
  }>;
}

const POLICY_CONTENT: Record<PolicyKey, PolicyDoc> = {
  privacy: {
    titleEn: 'Privacy Policy',
    titleAr: 'سياسة الخصوصية',
    updatedEn: 'Effective November 2026 · UAE PDPL Compliant',
    updatedAr: 'سارية من نوفمبر 2026 · متوافقة مع قانون حماية البيانات الإماراتي',
    sections: [
      {
        headingEn: '1. Data Collection & Purpose',
        headingAr: '1. جمع البيانات والغرض منها',
        bodyEn:
          'Al-Qasr Estates Real Estate LLC collects contact information, property preferences, and financing inquiries solely to deliver private brokerage advisory, schedule 3D or in-person viewings, and administer Ejari/Tawtheeq tenancy documentation in accordance with UAE Federal Decree-Law No. 45 of 2021 (PDPL).',
        bodyAr:
          'تجمع شركة القصر للعقارات ذ.م.م بيانات التواصل وتفضيلات العقارات واستفسارات التمويل حصراً لتقديم الاستشارات العقارية الخاصة وتنسيق المعاينات وإدارة عقود إيجاري وتوثيق وفقاً للمرسوم بقانون اتحادي رقم 45 لسنة 2021 بشأن حماية البيانات الشخصية في الإمارات.',
      },
      {
        headingEn: '2. Confidentiality & Storage Security',
        headingAr: '2. السرية وأمن حفظ البيانات',
        bodyEn:
          'Client records, Emirates ID references, and transaction disclosures are encrypted in transit and stored with strict role-based administrative access. We never sell or lease client data to third-party marketing brokers.',
        bodyAr:
          'يتم تشفير سجلات العملاء وبيانات الهوية الإماراتية وتخزينها بصلاحيات وصول إدارية مقيدة، ولا نقوم مطلقاً ببيع أو تأجير بيانات العملاء لأي جهات تسويقية خارجية.',
      },
      {
        headingEn: '3. Your Privacy Rights',
        headingAr: '3. حقوق الخصوصية الخاصة بك',
        bodyEn:
          'You may request access, correction, or erasure of your personal inquiry records at any time by emailing privacy@alqasrestates.ae or contacting our DIFC compliance desk.',
        bodyAr:
          'يحق لك طلب الاطلاع على بياناتك الشخصية أو تعديلها أو حذفها في أي وقت عبر مراسلة privacy@alqasrestates.ae أو التواصل مع مكتب الامتثال في مركز دبي المالي العالمي.',
      },
    ],
  },
  terms: {
    titleEn: 'Terms & Conditions',
    titleAr: 'الشروط والأحكام',
    updatedEn: 'Effective November 2026 · Governed by UAE Law',
    updatedAr: 'سارية من نوفمبر 2026 · خاضعة لقوانين دولة الإمارات',
    sections: [
      {
        headingEn: '1. Property Information & Virtual Tours',
        headingAr: '1. معلومات العقارات والجولات الافتراضية',
        bodyEn:
          'All property specifications, 3D virtual tours, projected rental yields, and AED pricing displayed on this platform are prepared in good faith for advisory guidance and remain subject to final verification against Dubai Land Department (DLD) or Abu Dhabi DMT title deeds and signed Form A/B/F brokerage agreements.',
        bodyAr:
          'تُعرض جميع مواصفات العقارات والجولات ثلاثية الأبعاد وتقديرات العوائد والأسعار بالدرهم الإماراتي لأغراض إرشادية وتخضع للتحقق النهائي مقابل سندات الملكية الصادرة عن دائرة الأراضي والأملاك في دبي أو دائرة البلديات والنقل في أبوظبي.',
      },
      {
        headingEn: '2. Mortgage & ROI Estimations',
        headingAr: '2. تقديرات التمويل العقاري والعائد',
        bodyEn:
          'Integrated mortgage calculations and UAE upfront fee schedules are illustrative simulations aligned with UAE Central Bank LTV tiers and do not constitute a binding bank financing offer.',
        bodyAr:
          'تُعد حسابات التمويل العقاري ورسوم التسجيل محاكاة تقديرية متوافقة مع إرشادات مصرف الإمارات المركزي ولا تمثل عرضاً تمويلياً ملزماً من أي بنك.',
      },
      {
        headingEn: '3. Governing Jurisdiction',
        headingAr: '3. الاختصاص القضائي',
        bodyEn:
          'Use of this website and all advisory engagements are governed by the applicable federal laws of the United Arab Emirates and the real estate regulations of the Emirate of Dubai and the Emirate of Abu Dhabi.',
        bodyAr:
          'يخضع استخدام هذا الموقع وكافة الخدمات الاستشارية للقوانين الاتحادية لدولة الإمارات العربية المتحدة والأنظمة العقارية المعمول بها في إمارتي دبي وأبوظبي.',
      },
    ],
  },
  cookies: {
    titleEn: 'Cookie Policy',
    titleAr: 'سياسة ملفات الارتباط',
    updatedEn: 'Effective November 2026',
    updatedAr: 'سارية من نوفمبر 2026',
    sections: [
      {
        headingEn: '1. Essential Functional Cookies',
        headingAr: '1. ملفات الارتباط الأساسية',
        bodyEn:
          'We use essential browser storage and session tokens strictly to preserve your Arabic/English language preference, interactive map sessions, and secure executive authentication.',
        bodyAr:
          'نستخدم التخزين الأساسي للمتصفح لحفظ تفضيل اللغة العربية أو الإنجليزية، وتشغيل الخرائط التفاعلية، وتأمين جلسات الدخول للوحة الإدارة.',
      },
      {
        headingEn: '2. Managing Preferences',
        headingAr: '2. إدارة التفضيلات',
        bodyEn:
          'You may clear or restrict cookies via your iOS Safari, Android Chrome, or desktop browser settings at any time without affecting access to public property listings.',
        bodyAr:
          'يمكنك مسح ملفات الارتباط أو تقييدها من إعدادات المتصفح في أي وقت دون التأثير على تصفح العقارات المتاحة.',
      },
    ],
  },
  rera: {
    titleEn: 'RERA & DLD Regulatory Disclosure',
    titleAr: 'الإفصاح التنظيمي — ريرا ودائرة الأراضي والأملاك',
    updatedEn: 'RERA ORN 29418 · DLD & DMT Registered Brokerage',
    updatedAr: 'رقم التسجيل العقاري ORN 29418 · وسيط معتمد',
    sections: [
      {
        headingEn: '1. Licensing & Escrow Compliance',
        headingAr: '1. الترخيص وحسابات الضمان',
        bodyEn:
          'Al-Qasr Estates Real Estate LLC operates under Dubai Real Estate Regulatory Agency (RERA) Office Registration Number 29418. Off-plan developer payments are remitted exclusively into DLD-approved project escrow accounts—never to personal brokerage accounts.',
        bodyAr:
          'تعمل شركة القصر للعقارات ذ.م.م تحت رقم تسجيل مؤسسة التنظيم العقاري في دبي ORN 29418. تُحوّل جميع دفعات المشاريع قيد الإنشاء حصرياً إلى حسابات الضمان المعتمدة لدى دائرة الأراضي والأملاك.',
      },
      {
        headingEn: '2. Verified Broker Representation',
        headingAr: '2. التمثيل العقاري المعتمد',
        bodyEn:
          'Every assigned advisor holds an active RERA Broker Registration Number (BRN) and complies with Trakheesi advertising permits and Ejari / Tawtheeq tenancy registration standards.',
        bodyAr:
          'يحمل كل مستشار عقاري رقم تسجيل وسيط معتمد (BRN) ويلتزم بتصاريح تراخيصي ومعايير تسجيل عقود الإيجار في إيجاري وتوثيق.',
      },
    ],
  },
  aml: {
    titleEn: 'AML / KYC Compliance Notice',
    titleAr: 'إشعار الامتثال لمكافحة غسل الأموال (AML / KYC)',
    updatedEn: 'UAE Ministry of Economy & DNFBP Standards',
    updatedAr: 'وفق معايير وزارة الاقتصاد الإماراتية',
    sections: [
      {
        headingEn: '1. Mandatory Due Diligence',
        headingAr: '1. العناية الواجبة الإلزامية',
        bodyEn:
          'As a Designated Non-Financial Business and Profession (DNFBP) in the UAE, Al-Qasr Estates conducts mandatory identity verification (Emirates ID or Passport), source-of-funds verification, and goAML reporting compliance prior to executing property sales or high-value leases.',
        bodyAr:
          'بصفتنا منشأة عقارية خاضعة للرقابة في دولة الإمارات، تطبق القصر للعقارات إجراءات التحقق الإلزامي من الهوية (الهوية الإماراتية أو جواز السفر) ومصدر الأموال قبل إتمام صفقات البيع أو الإيجارات عالية القيمة.',
      },
      {
        headingEn: '2. Escrow & Banking Transparency',
        headingAr: '2. شفافية المدفوعات البنكية',
        bodyEn:
          'All purchase transactions above AED 55,000 require traceable UAE banking instruments (Manager’s Cheque, Wire Transfer, or DLD Escrow) in accordance with UAE Central Bank directives.',
        bodyAr:
          'تتطلب كافة المعاملات العقارية التي تتجاوز 55,000 درهم إماراتي وسائل دفع بنكية موثقة (شيك مدير أو تحويل بنكي أو حساب ضمان) وفق توجيهات مصرف الإمارات المركزي.',
      },
    ],
  },
};

export const PolicyModal: React.FC<PolicyModalProps> = ({ policy, lang, onClose }) => {
  if (!policy) return null;
  const doc = POLICY_CONTENT[policy];
  const isAr = lang === 'ar';

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F1115]/80 flex items-end sm:items-center justify-center sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? doc.titleAr : doc.titleEn}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white w-full max-w-2xl sm:rounded-2xl border border-[#E2DBD0] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-5 border-b border-[#EAE4DA] flex items-start justify-between gap-4">
          <div>
            <p className="text-xs text-[#8C6823] font-medium">
              {isAr ? doc.updatedAr : doc.updatedEn}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#141413] mt-1">
              {isAr ? doc.titleAr : doc.titleEn}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? 'إغلاق' : 'Close'}
            className="w-10 h-10 rounded-lg border border-[#E2DBD0] text-[#141413] hover:bg-[#F5F1EA] inline-flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 overflow-y-auto safe-pb">
          {doc.sections.map((sec, idx) => (
            <div key={idx} className="space-y-1.5">
              <h3 className="text-sm sm:text-base font-semibold text-[#141413]">
                {isAr ? sec.headingAr : sec.headingEn}
              </h3>
              <p className="text-sm text-[#524D45] leading-relaxed">
                {isAr ? sec.bodyAr : sec.bodyEn}
              </p>
            </div>
          ))}

          <div className="pt-4 border-t border-[#EAE4DA] flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 rounded-lg bg-[#0F1115] text-[#C5A059] text-xs font-semibold hover:bg-[#1E222B] transition-colors cursor-pointer"
            >
              {isAr ? 'إغلاق' : 'Close'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
