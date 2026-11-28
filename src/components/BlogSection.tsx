import React, { useState } from 'react';
import { ArrowUpRight, BookOpen, X } from 'lucide-react';
import type { Language } from '../types';

export interface BlogArticle {
  id: string;
  categoryEn: string;
  categoryAr: string;
  dateEn: string;
  dateAr: string;
  readTimeEn: string;
  readTimeAr: string;
  titleEn: string;
  titleAr: string;
  excerptEn: string;
  excerptAr: string;
  bodyEn: string[];
  bodyAr: string[];
  imageUrl: string;
}

const BLOG_ARTICLES: BlogArticle[] = [
  {
    id: 'uae-golden-visa-2026',
    categoryEn: 'UAE Policy',
    categoryAr: 'سياسات الإمارات',
    dateEn: 'Nov 2026',
    dateAr: 'نوفمبر 2026',
    readTimeEn: '5 min read',
    readTimeAr: '5 دقائق للقراءة',
    titleEn: 'UAE 10-Year Golden Visa Through Prime Real Estate',
    titleAr: 'الإقامة الذهبية لمدة 10 سنوات عبر الاستثمار العقاري في الإمارات',
    excerptEn:
      'A practical breakdown of the AED 2M equity threshold, off-plan eligibility, mortgaged title deeds, and family sponsorship.',
    excerptAr:
      'دليل عملي لمتطلبات الاستثمار بقيمة 2 مليون درهم، وأهلية العقارات قيد الإنشاء أو الممولة، وكفالة أفراد العائلة.',
    bodyEn: [
      'Property investors acquiring residential real estate valued at AED 2,000,000 or more across Dubai, Abu Dhabi, and the Northern Emirates qualify for the renewable 10-year UAE Golden Visa without requiring a local corporate sponsor.',
      'Under updated DLD and ICP guidelines, both completed properties and approved off-plan projects from master developers qualify—and mortgaged assets are eligible upon presenting an official bank No Objection Certificate (NOC) confirming the property valuation.',
      'Golden Visa holders enjoy uninterrupted multi-year residency even while traveling abroad, alongside full sponsorship privileges for spouses, children of all ages, and domestic support staff.',
    ],
    bodyAr: [
      'يحق للمستثمرين العقاريين الذين يمتلكون عقاراً سكنياً بقيمة 2,000,000 درهم إماراتي أو أكثر في دبي أو أبوظبي التقدم للحصول على الإقامة الذهبية القابلة للتجديد لمدة 10 سنوات دون الحاجة إلى كفيل.',
      'بموجب الإرشادات المحدّثة لدائرة الأراضي والأملاك، تشمل الأهلية العقارات الجاهزة والمشاريع المعتمدة قيد الإنشاء، كما تُقبل العقارات المرهونة عند تقديم شهادة عدم ممانعة رسمية من البنك توضح القيمة العقارية.',
      'يستفيد حاملو الإقامة الذهبية من استقرار إقامة طويل الأمد دون قيود على مدة البقاء خارج الدولة، مع إمكانية كفالة الزوج والزوجة والأبناء والعمالة المنزلية.',
    ],
    imageUrl: './src/assets/images/prop_palm_villa_1795794240330.jpg',
  },
  {
    id: 'palm-vs-saadiyat-yields',
    categoryEn: 'Market Insights',
    categoryAr: 'تحليلات السوق',
    dateEn: 'Nov 2026',
    dateAr: 'نوفمبر 2026',
    readTimeEn: '6 min read',
    readTimeAr: '6 دقائق للقراءة',
    titleEn: 'Palm Jumeirah vs. Saadiyat Island: Prime Waterfront Returns',
    titleAr: 'نخلة جميرا مقابل جزيرة السعديات: مقارنة عوائد الواجهات البحرية',
    excerptEn:
      'Comparing net annual rental yields, ultra-prime beachfront scarcity, and 5-year appreciation trajectories across Dubai and Abu Dhabi.',
    excerptAr:
      'مقارنة شاملة لصافي العوائد الإيجارية السنوية، وندرة الفلل الشاطئية، وتوقعات النمو الرأسمالي خلال خمس سنوات في دبي وأبوظبي.',
    bodyEn: [
      'Waterfront residences in the UAE continue to outperform global luxury hubs including London, Monaco, and Singapore on both net rental yield and capital velocity.',
      'Palm Jumeirah Frond villas command exceptional short- and long-term corporate lease demand, delivering 6.8% to 7.6% net yields alongside constrained land supply that protects resale liquidity.',
      'Meanwhile, Abu Dhabi’s Saadiyat Cultural District has emerged as the premier low-density sanctuary for GCC family offices, pairing proximity to Louvre Abu Dhabi and Guggenheim with projected 5-year appreciation exceeding 35%.',
    ],
    bodyAr: [
      'تواصل عقارات الواجهات البحرية في دولة الإمارات تفوقها على أبرز الأسواق الفاخرة عالمياً مثل لندن وموناكو وسنغافورة من حيث صافي العائد الإيجاري وسرعة نمو رأس المال.',
      'تحقق فلل سعفات نخلة جميرا طلباً استثنائياً على الإيجار السنوي للشركات وكبار الشخصيات بعوائد صافية تتراوح بين 6.8% و7.6% مدعومة بندرة الأراضي الشاطئية.',
      'في المقابل، برزت المنطقة الثقافية في جزيرة السعديات بأبوظبي كوجهة مفضلة للمكاتب العائلية الخليجية، حيث تجمع بين الهدوء المعماري والقرب من اللوفر أبوظبي ونمو متوقع يتجاوز 35% خلال خمس سنوات.',
    ],
    imageUrl: './src/assets/images/prop_saadiyat_mansion_1795794241222.jpg',
  },
  {
    id: 'islamic-ijara-vs-mortgage',
    categoryEn: 'UAE Finance',
    categoryAr: 'التمويل العقاري',
    dateEn: 'Oct 2026',
    dateAr: 'أكتوبر 2026',
    readTimeEn: '4 min read',
    readTimeAr: '4 دقائق للقراءة',
    titleEn: 'Islamic Ijara vs. Conventional UAE Mortgages Explained',
    titleAr: 'التمويل الإسلامي (الإجارة) مقابل التمويل العقاري التقليدي',
    excerptEn:
      'How Sharia-compliant profit structures, UAE Central Bank LTV tiers, and 4% DLD transfer fees affect your acquisition strategy.',
    excerptAr:
      'كيف تؤثر هياكل المرابحة والإجارة المتوافقة مع الشريعة، ونسب الدفعة الأولى للمصرف المركزي، ورسوم دائرة الأراضي على خطة التملك.',
    bodyEn: [
      'Buyers in the Emirates can choose between Sharia-compliant Ijara/Murabaha home finance and conventional fixed-to-variable bank mortgages—both regulated tightly under UAE Central Bank Loan-to-Value (LTV) rules.',
      'UAE Nationals benefit from minimum 15% down payments on primary homes, Expat Residents typically start at 20%, and international Non-Resident investors can secure up to 60% financing with competitive 3- to 5-year fixed profit periods.',
      'When budgeting closing liquidity, buyers should account for the 4% DLD transfer fee, registration trustee fee, and 0.25% mortgage registration levy—all modeled transparently inside our integrated property mortgage tool.',
    ],
    bodyAr: [
      'يتاح للمشترين في الإمارات الاختيار بين التمويل الإسلامي (الإجارة والمرابحة) المتوافق مع الشريعة أو الرهن العقاري التقليدي الثابت، وكلاهما يخضع لضوابط نسب التمويل المعتمدة من مصرف الإمارات المركزي.',
      'يستفيد المواطنون الإماراتيون من دفعة أولى تبدأ من 15% للمسكن الأول، والمقيمون من 20%، بينما يمكن للمستثمرين غير المقيمين الحصول على تمويل يصل إلى 60% بمعدلات ربح تنافسية ثابتة لمدة 3 إلى 5 سنوات.',
      'عند التخطيط للسيولة المطلوبة عند التملك، ينبغي احتساب رسوم دائرة الأراضي والأملاك (4%) ورسوم أمين التسجيل ورسوم تسجيل الرهن (0.25%) المتوفرة بدقة داخل حاسبة التمويل المدمجة لدينا.',
    ],
    imageUrl: './src/assets/images/prop_downtown_residence_1795794238350.jpg',
  },
  {
    id: 'ejari-tawtheeq-renewals',
    categoryEn: 'Advisory',
    categoryAr: 'الاستشارات',
    dateEn: 'Oct 2026',
    dateAr: 'أكتوبر 2026',
    readTimeEn: '5 min read',
    readTimeAr: '5 دقائق للقراءة',
    titleEn: 'Ejari & Tawtheeq Renewals: Navigating RERA Rental Rules',
    titleAr: 'تجديد عقود إيجاري وتوثيق: دليلك لضوابط الإيجارات في الإمارات',
    excerptEn:
      'Key 90-day notice timelines, RERA Smart Rental Index benchmarks, and multi-cheque structuring for luxury landlords and tenants.',
    excerptAr:
      'أهم مواعيد إشعار التجديد قبل 90 يوماً، ومعايير مؤشر ريرا الذكي للإيجارات، وهيكلة الشيكات لملاك ومستأجري العقارات الفاخرة.',
    bodyEn: [
      'Maintaining seamless tenancy compliance across Dubai (Ejari) and Abu Dhabi (Tawtheeq) protects both institutional landlords and high-net-worth corporate tenants from unexpected disputes.',
      'Under Dubai Law No. 33 of 2008, any proposed rent adjustment or amendment to lease terms must be communicated formally at least 90 days prior to contract expiry and must strictly align with the RERA Rental Index band.',
      'Our dedicated portfolio management desk tracks renewal windows proactively, coordinates RERA valuation certificates where warranted, and manages escrow security deposits and cheque schedules seamlessly.',
    ],
    bodyAr: [
      'يضمن الالتزام الدقيق بتسجيل وتجديد عقود إيجاري في دبي وتوثيق في أبوظبي حماية كاملة لحقوق الملاك والمستأجرين وتفادي أي نزاعات إيجارية.',
      'وفقاً للقانون العقاري في دبي، يتعين إرسال أي إشعار رسمي بتعديل القيمة الإيجارية أو شروط العقد قبل 90 يوماً على الأقل من تاريخ الانتهاء وبما يتوافق مع مؤشر الإيجارات المعتمد من ريرا.',
      'يتولى فريق إدارة العقارات لدينا متابعة مواعيد التجديد بشكل استباقي، وتنظيم دفعات الشيكات، وحفظ ودائع التأمين بأعلى معايير الدقة والشفافية.',
    ],
    imageUrl: './src/assets/images/prop_emirates_hills_estate_1795794241580.jpg',
  },
];

interface BlogSectionProps {
  lang: Language;
  onScrollToQuery: () => void;
}

export const BlogSection: React.FC<BlogSectionProps> = ({ lang, onScrollToQuery }) => {
  const isAr = lang === 'ar';
  const [activeArticle, setActiveArticle] = useState<BlogArticle | null>(null);
  const [failedImgs, setFailedImgs] = useState<Record<string, boolean>>({});

  return (
    <section
      id="blog"
      className="bg-[#F9F7F3] text-[#141413] py-16 sm:py-24 border-b border-[#E6E0D5]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E6E0D5]">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#8C6823] tracking-wide">
              {isAr ? 'مجلة القصر العقارية · رؤى السوق' : 'Al-Qasr Journal · Market Insights'}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#141413] mt-1.5">
              {isAr ? 'أحدث المقالات والتحليلات العقارية' : 'Latest Insights & UAE Property Blog'}
            </h2>
          </div>
          <p className="text-sm text-[#5C574E] max-w-md leading-relaxed">
            {isAr
              ? 'تقارير وتحليلات موثوقة حول الإقامة الذهبية، عوائد الواجهات البحرية، التمويل العقاري الإسلامي، وتنظيمات ريرا في الإمارات.'
              : 'Research and advisory briefings covering UAE Golden Visa regulations, prime waterfront yields, Sharia financing, and RERA tenancy rules.'}
          </p>
        </div>

        {/* Strictly 4 Cards in a Row on Desktop */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {BLOG_ARTICLES.map((article) => {
            const title = isAr ? article.titleAr : article.titleEn;
            const excerpt = isAr ? article.excerptAr : article.excerptEn;
            const category = isAr ? article.categoryAr : article.categoryEn;
            const date = isAr ? article.dateAr : article.dateEn;
            const readTime = isAr ? article.readTimeAr : article.readTimeEn;
            const imgFailed = Boolean(failedImgs[article.id]);

            return (
              <article
                key={article.id}
                className="group bg-white border border-[#E6E0D5] rounded-xl overflow-hidden flex flex-col transition-colors hover:border-[#C5A059]/75"
              >
                <button
                  type="button"
                  onClick={() => setActiveArticle(article)}
                  className="relative aspect-[4/3] w-full overflow-hidden bg-[#181B22] text-start cursor-pointer"
                >
                  {!imgFailed ? (
                    <img
                      src={article.imageUrl}
                      alt={title}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={() =>
                        setFailedImgs((prev) => ({ ...prev, [article.id]: true }))
                      }
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#1C2029] to-[#2B251B] flex flex-col items-center justify-center p-5 text-center">
                      <BookOpen className="w-7 h-7 text-[#C5A059] mb-2" />
                      <span className="font-display text-sm text-[#F9F7F3] line-clamp-2">
                        {title}
                      </span>
                    </div>
                  )}
                </button>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Clean Unboxed Metadata */}
                    <div className="flex items-center gap-1.5 text-xs text-[#7A6A4F] truncate">
                      <span className="font-medium text-[#8C6823]">{category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{date}</span>
                      <span aria-hidden="true">·</span>
                      <span>{readTime}</span>
                    </div>

                    <h3 className="font-display text-xl font-semibold text-[#141413] mt-2 leading-snug line-clamp-2">
                      <button
                        type="button"
                        onClick={() => setActiveArticle(article)}
                        className="text-start hover:text-[#8C6823] transition-colors cursor-pointer"
                      >
                        {title}
                      </button>
                    </h3>

                    <p className="text-xs sm:text-[13px] text-[#5C574E] mt-2.5 leading-relaxed line-clamp-3">
                      {excerpt}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#EFEAE0]">
                    <button
                      type="button"
                      onClick={() => setActiveArticle(article)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#141413] group-hover:text-[#8C6823] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>{isAr ? 'اقرأ المقال كاملاً' : 'Read Full Article'}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Interactive Blog Article Reader Modal */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 bg-[#0F1115]/80 flex items-end sm:items-center justify-center sm:p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={isAr ? activeArticle.titleAr : activeArticle.titleEn}
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveArticle(null);
          }}
        >
          <div className="bg-white w-full max-w-2xl sm:rounded-2xl border border-[#E2DBD0] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
            <div className="relative h-56 sm:h-64 bg-[#181B22] shrink-0">
              <img
                src={activeArticle.imageUrl}
                alt={isAr ? activeArticle.titleAr : activeArticle.titleEn}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F1115]/85 via-[#0F1115]/25 to-transparent" />
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label={isAr ? 'إغلاق' : 'Close'}
                className="absolute top-4 end-4 w-10 h-10 rounded-full bg-[#0F1115]/80 border border-white/20 text-white hover:bg-[#0F1115] inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-4 start-6 end-6 text-white">
                <p className="text-xs text-[#E8C984]">
                  {isAr ? activeArticle.categoryAr : activeArticle.categoryEn} ·{' '}
                  {isAr ? activeArticle.dateAr : activeArticle.dateEn} ·{' '}
                  {isAr ? activeArticle.readTimeAr : activeArticle.readTimeEn}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold mt-1 leading-snug">
                  {isAr ? activeArticle.titleAr : activeArticle.titleEn}
                </h3>
              </div>
            </div>

            <div className="p-6 sm:p-7 space-y-4 overflow-y-auto safe-pb">
              {(isAr ? activeArticle.bodyAr : activeArticle.bodyEn).map((para, i) => (
                <p key={i} className="text-sm sm:text-[15px] text-[#3B3731] leading-relaxed">
                  {para}
                </p>
              ))}

              <div className="pt-5 mt-2 border-t border-[#EAE4DA] flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setActiveArticle(null);
                    onScrollToQuery();
                  }}
                  className="px-5 py-2.5 rounded-lg bg-[#B88E3E] text-[#0F1115] text-xs font-semibold hover:bg-[#C5A059] transition-colors cursor-pointer"
                >
                  {isAr ? 'تواصل مع مستشار عقاري' : 'Speak With an Advisor'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveArticle(null)}
                  className="px-5 py-2.5 rounded-lg border border-[#DCD5C9] text-xs font-medium text-[#141413] hover:bg-[#F5F1EA] transition-colors cursor-pointer"
                >
                  {isAr ? 'إغلاق' : 'Close'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
