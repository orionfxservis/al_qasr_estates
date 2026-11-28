import React, { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import {
  Box,
  Calculator,
  Grid2X2,
  Home,
  Map as MapIcon,
  Menu,
  Search,
  X,
} from 'lucide-react';
import type { Emirate, Language, ListingType, Property, PropertyType } from './types';
import { auth, db } from './firebase';
import { HERO_IMAGE_URL, INITIAL_PROPERTIES } from './data/seedData';
import {
  EMIRATE_LABELS,
  PROPERTY_TYPE_LABELS,
  STATUS_LABELS,
  formatAed,
  translations,
} from './i18n';
import { PropertyMap } from './components/PropertyMap';
import { PropertyDetailModal, type DetailTab } from './components/PropertyDetailModal';
import { RequirementModal } from './components/RequirementModal';
import { AdminConsole } from './components/AdminConsole';
import { InvestmentOpportunitiesSlider } from './components/InvestmentOpportunitiesSlider';
import { BlogSection } from './components/BlogSection';
import { SendQuerySection } from './components/SendQuerySection';
import { SiteFooter } from './components/SiteFooter';
import { PolicyModal, type PolicyKey } from './components/PolicyModal';

interface PropertyCardProps {
  property: Property;
  lang: Language;
  onOpen: (property: Property, tab?: DetailTab) => void;
}

const PropertyCard: React.FC<PropertyCardProps> = ({ property, lang, onOpen }) => {
  const [imgError, setImgError] = useState(false);
  const t = translations[lang].inventories;
  const title = lang === 'ar' ? property.titleAr : property.titleEn;
  const community = lang === 'ar' ? property.communityAr : property.communityEn;

  return (
    <article className="group bg-white border border-[#E6E0D5] rounded-xl overflow-hidden flex flex-col transition-colors hover:border-[#C5A059]/70">
      <button
        type="button"
        onClick={() => onOpen(property, 'overview')}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#181B22] text-start cursor-pointer"
      >
        {property.imageUrl && !imgError ? (
          <img
            src={property.imageUrl}
            alt={title}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#1C2029] to-[#2B251B] flex flex-col items-center justify-center p-6 text-center">
            <Home className="w-8 h-8 text-[#C5A059] mb-2" />
            <span className="font-display text-base text-[#F9F7F3]">{title}</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
        <div className="absolute bottom-3 start-4 end-4 flex items-center justify-between text-xs text-white/95 pointer-events-none">
          <span className="font-medium tracking-wide">
            {property.listingType === 'rent'
              ? translations[lang].hero.rent
              : translations[lang].hero.buy}{' '}
            · {STATUS_LABELS[property.status][lang]}
          </span>
          <span className="font-mono-num text-[#E8C984]">3D</span>
        </div>
      </button>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center gap-1.5 text-xs text-[#7A6A4F] truncate">
          <span>{community}</span>
          <span aria-hidden="true">·</span>
          <span>{EMIRATE_LABELS[property.emirate][lang]}</span>
          <span aria-hidden="true">·</span>
          <span>{PROPERTY_TYPE_LABELS[property.propertyType][lang]}</span>
        </div>

        <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#141413] mt-1.5 leading-snug line-clamp-2">
          <button
            type="button"
            onClick={() => onOpen(property, 'overview')}
            className="text-start hover:text-[#8C6823] transition-colors cursor-pointer"
          >
            {title}
          </button>
        </h3>

        <p className="text-lg sm:text-xl font-mono-num font-semibold text-[#141413] mt-3">
          {formatAed(property.priceAed, lang)}
          {property.listingType === 'rent' && (
            <span className="text-xs font-normal text-[#615C53] ms-1">{t.perYear}</span>
          )}
        </p>

        <div className="flex items-center gap-2 text-xs text-[#5C574E] mt-2 font-mono-num">
          <span>
            {property.bedrooms} {t.beds}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {property.bathrooms} {t.baths}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {property.areaSqft.toLocaleString()} {t.sqft}
          </span>
        </div>

        <div className="mt-5 pt-4 border-t border-[#EFEAE0] flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpen(property, '3d')}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-[#0F1115] text-[#C5A059] text-xs font-semibold hover:bg-[#1E222C] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Box className="w-3.5 h-3.5 shrink-0" />
            <span>{t.launch3d}</span>
          </button>
          <button
            type="button"
            onClick={() => onOpen(property, 'mortgage')}
            title={translations[lang].detail.tabMortgage}
            className="px-3 py-2.5 rounded-lg border border-[#DCD5C9] text-[#141413] hover:border-[#B88E3E] hover:text-[#8C6823] transition-colors cursor-pointer shrink-0"
          >
            <Calculator className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onOpen(property, 'overview')}
            className="px-3.5 py-2.5 rounded-lg border border-[#DCD5C9] text-xs font-medium text-[#141413] hover:bg-[#F5F1EA] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {t.viewDetails}
          </button>
        </div>
      </div>
    </article>
  );
};

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [viewMode, setViewMode] = useState<'storefront' | 'admin'>('storefront');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Firebase Auth & Live Published Properties
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [firestoreProperties, setFirestoreProperties] = useState<Property[]>([]);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  // Search & Filter State
  const [searchText, setSearchText] = useState('');
  const [listingFilter, setListingFilter] = useState<'all' | ListingType>('all');
  const [emirateFilter, setEmirateFilter] = useState<Emirate | 'Any'>('Any');
  const [typeFilter, setTypeFilter] = useState<PropertyType | 'All'>('All');
  const [maxBudget, setMaxBudget] = useState<number>(0);
  const [inventoryDisplay, setInventoryDisplay] = useState<'grid' | 'map'>('grid');

  // Modals
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [detailTab, setDetailTab] = useState<DetailTab>('3d');
  const [requirementModalOpen, setRequirementModalOpen] = useState(false);
  const [requirementProperty, setRequirementProperty] = useState<Property | null>(null);
  const [activePolicy, setActivePolicy] = useState<PolicyKey | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  // Sync HTML lang and dir for seamless Arabic RTL & English LTR
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  // Listen for Google Maps Platform Demo Key Quota Event
  useEffect(() => {
    const onQuota = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  // Auth State Subscription
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Live published listings listener (public read per firestore.rules)
  useEffect(() => {
    const q = query(collection(db, 'properties'), where('isPublished', '==', true));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const docs = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Property, 'id'>),
        }));
        setFirestoreProperties(docs);
      },
      (err) => {
        console.warn('Published properties listener fallback active:', err.message);
      },
    );
    return () => unsub();
  }, []);

  // Use live Firestore properties when populated, otherwise showcase curated UAE luxury portfolio
  const allProperties = useMemo(() => {
    return firestoreProperties.length > 0 ? firestoreProperties : INITIAL_PROPERTIES;
  }, [firestoreProperties]);

  const filteredProperties = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return allProperties.filter((p) => {
      if (listingFilter !== 'all' && p.listingType !== listingFilter) return false;
      if (emirateFilter !== 'Any' && p.emirate !== emirateFilter) return false;
      if (typeFilter !== 'All' && p.propertyType !== typeFilter) return false;
      if (maxBudget > 0 && p.priceAed > maxBudget) return false;
      if (q) {
        const hay = `${p.titleEn} ${p.titleAr} ${p.communityEn} ${p.communityAr} ${p.emirate} ${p.propertyType}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allProperties, searchText, listingFilter, emirateFilter, typeFilter, maxBudget]);

  const investmentProperties = useMemo(
    () => allProperties.filter((p) => p.isInvestmentOpportunity),
    [allProperties],
  );

  const t = translations[lang];

  const handleOpenProperty = (property: Property, tab: DetailTab = '3d') => {
    setSelectedProperty(property);
    setDetailTab(tab);
  };

  const handleOpenRequirement = (property: Property | null = null) => {
    setSelectedProperty(null);
    setRequirementProperty(property);
    setRequirementModalOpen(true);
  };

  const handleResetFilters = () => {
    setSearchText('');
    setListingFilter('all');
    setEmirateFilter('Any');
    setTypeFilter('All');
    setMaxBudget(0);
  };

  const handleFilterCollection = (opts: {
    emirate?: Emirate | 'Any';
    propertyType?: PropertyType | 'All';
  }) => {
    setSearchText('');
    setListingFilter('all');
    setMaxBudget(0);
    setEmirateFilter(opts.emirate ?? 'Any');
    setTypeFilter(opts.propertyType ?? 'All');
    setInventoryDisplay('grid');
    document.getElementById('inventories')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleScrollToQuery = () => {
    document.getElementById('query')?.scrollIntoView({ behavior: 'smooth' });
  };

  const quotaBanner = gmpQuotaExceeded ? (
    <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
      <span>
        Google Maps Platform quota reached. If you are the app owner, visit{' '}
        <a
          href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
          target="_blank"
          rel="noopener noreferrer"
          className="underline font-semibold text-amber-950 hover:text-amber-800"
        >
          maps developer site
        </a>{' '}
        for instructions to update your account.
      </span>
    </div>
  ) : null;

  if (viewMode === 'admin') {
    return (
      <div className="h-screen h-dvh flex flex-col overflow-hidden bg-[#0F1115]">
        {quotaBanner}
        <AdminConsole
          user={user}
          authReady={authReady}
          lang={lang}
          onBackToStorefront={() => setViewMode('storefront')}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9F7F3] text-[#141413] flex flex-col">
      {quotaBanner}

      {/* Strict 3-Zone Top Navigation Bar (Compact for iOS/Android 15% mobile sticky cap) */}
      <header className="sticky top-0 z-40 bg-[#0F1115]/95 border-b border-[#252832] safe-pt">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Clean single-line brand wordmark */}
          <a
            href="#top"
            className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#C5A059] whitespace-nowrap shrink-0"
          >
            {t.brand}
          </a>

          {/* Zone 2: 4 concise single-line navigation links */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#D8D3C8]"
          >
            <a
              href="#inventories"
              className="hover:text-[#C5A059] transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.inventories}
            </a>
            <a
              href="#investments"
              className="hover:text-[#C5A059] transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.investments}
            </a>
            <a
              href="#blog"
              className="hover:text-[#C5A059] transition-colors whitespace-nowrap shrink-0"
            >
              {lang === 'ar' ? 'المدونة' : 'Blog'}
            </a>
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'en' ? 'ar' : 'en'))}
              className="hover:text-[#C5A059] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.langSwitch}
            </button>
            <button
              type="button"
              onClick={() => setViewMode('admin')}
              className="hover:text-[#C5A059] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.admin}
            </button>
          </nav>

          {/* Zone 3: 1 Primary CTA Action (+ mobile menu button on narrow screens) */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => handleOpenRequirement(null)}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#B88E3E] text-[#0F1115] text-xs sm:text-sm font-semibold hover:bg-[#C5A059] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.placeRequirement}
            </button>

            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-label="Menu"
              className="md:hidden w-11 h-11 rounded-lg border border-[#2B2F3B] text-[#F9F7F3] inline-flex items-center justify-center cursor-pointer"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileNavOpen && (
          <div className="md:hidden bg-[#13161D] border-t border-[#252832] px-4 py-4 space-y-2">
            <a
              href="#inventories"
              onClick={() => setMobileNavOpen(false)}
              className="block py-2.5 px-3 rounded-lg text-sm font-medium text-[#F9F7F3] hover:bg-[#1E222B]"
            >
              {t.nav.inventories}
            </a>
            <a
              href="#investments"
              onClick={() => setMobileNavOpen(false)}
              className="block py-2.5 px-3 rounded-lg text-sm font-medium text-[#F9F7F3] hover:bg-[#1E222B]"
            >
              {t.nav.investments}
            </a>
            <a
              href="#blog"
              onClick={() => setMobileNavOpen(false)}
              className="block py-2.5 px-3 rounded-lg text-sm font-medium text-[#F9F7F3] hover:bg-[#1E222B]"
            >
              {lang === 'ar' ? 'المدونة' : 'Blog'}
            </a>
            <a
              href="#query"
              onClick={() => setMobileNavOpen(false)}
              className="block py-2.5 px-3 rounded-lg text-sm font-medium text-[#F9F7F3] hover:bg-[#1E222B]"
            >
              {lang === 'ar' ? 'أرسل استفسارك' : 'Send Query'}
            </a>
            <button
              type="button"
              onClick={() => {
                setLang((prev) => (prev === 'en' ? 'ar' : 'en'));
                setMobileNavOpen(false);
              }}
              className="block w-full text-start py-2.5 px-3 rounded-lg text-sm font-medium text-[#C5A059] hover:bg-[#1E222B]"
            >
              {t.nav.langSwitch}
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode('admin');
                setMobileNavOpen(false);
              }}
              className="block w-full text-start py-2.5 px-3 rounded-lg text-sm font-medium text-[#D8D3C8] hover:bg-[#1E222B]"
            >
              {t.nav.admin}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileNavOpen(false);
                handleOpenRequirement(null);
              }}
              className="w-full mt-2 py-3 rounded-lg bg-[#B88E3E] text-[#0F1115] text-sm font-semibold"
            >
              {t.nav.placeRequirement}
            </button>
          </div>
        )}
      </header>

      <main id="top" className="flex-1">
        {/* Cinematic UAE Architectural Hero + Integrated Real Estate Search */}
        <section className="relative bg-[#0F1115] overflow-hidden">
          <div className="absolute inset-0">
            {!heroImgFailed ? (
              <img
                src={HERO_IMAGE_URL}
                alt="Luxury Dubai Penthouse overlooking Palm Jumeirah at golden hour"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#13161E] via-[#211E17] to-[#0F1115]" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F1115] via-[#0F1115]/60 to-[#0F1115]/35" />
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-14 sm:pt-24 sm:pb-20">
            <div className="max-w-3xl">
              <p className="text-xs sm:text-sm font-medium text-[#E2BE78] tracking-wide">
                {t.hero.kicker}
              </p>
              <h1
                className="font-display font-semibold text-[#F9F7F3] mt-3 leading-[1.08] tracking-tight"
                style={{
                  fontSize: 'clamp(2.25rem, 4.4vw, 3.85rem)',
                  textWrap: 'balance',
                }}
              >
                {t.hero.headline}
              </h1>
              <p className="text-sm sm:text-base text-[#DED9CF] mt-4 max-w-2xl leading-relaxed">
                {t.hero.subtitle}
              </p>
            </div>

            {/* Integrated Real Estate Search Panel */}
            <div className="mt-10 bg-white/98 rounded-2xl border border-[#E2DBD0] p-4 sm:p-5 shadow-2xl">
              <div className="flex items-center gap-1.5 mb-4 p-1 bg-[#F4F0E8] rounded-lg w-fit">
                {(
                  [
                    ['all', t.hero.allListing],
                    ['sale', t.hero.buy],
                    ['rent', t.hero.rent],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setListingFilter(val)}
                    className={`px-4 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      listingFilter === val
                        ? 'bg-[#0F1115] text-[#C5A059]'
                        : 'text-[#524D45] hover:text-[#141413]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
                <div className="lg:col-span-4 relative">
                  <Search className="w-4 h-4 text-[#7A6A4F] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
                  <input
                    type="text"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    placeholder={t.hero.searchPlaceholder}
                    className="w-full ps-10 pe-3.5 py-3 rounded-lg border border-[#DCD5C9] bg-[#FCFBF8] text-sm text-[#141413] placeholder:text-[#8A8377] focus:outline-none focus:border-[#B88E3E]"
                  />
                </div>

                <div className="lg:col-span-2">
                  <select
                    aria-label={t.requirement.emirate}
                    value={emirateFilter}
                    onChange={(e) => setEmirateFilter(e.target.value as Emirate | 'Any')}
                    className="w-full px-3.5 py-3 rounded-lg border border-[#DCD5C9] bg-[#FCFBF8] text-sm text-[#141413] focus:outline-none focus:border-[#B88E3E]"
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

                <div className="lg:col-span-2">
                  <select
                    aria-label={t.requirement.propertyType}
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value as PropertyType | 'All')}
                    className="w-full px-3.5 py-3 rounded-lg border border-[#DCD5C9] bg-[#FCFBF8] text-sm text-[#141413] focus:outline-none focus:border-[#B88E3E]"
                  >
                    {(['All', 'Villa', 'Penthouse', 'Apartment', 'Mansion', 'Townhouse'] as const).map(
                      (pt) => (
                        <option key={pt} value={pt}>
                          {PROPERTY_TYPE_LABELS[pt][lang]}
                        </option>
                      ),
                    )}
                  </select>
                </div>

                <div className="lg:col-span-2">
                  <select
                    aria-label={t.hero.maxBudget}
                    value={maxBudget}
                    onChange={(e) => setMaxBudget(Number(e.target.value))}
                    className="w-full px-3.5 py-3 rounded-lg border border-[#DCD5C9] bg-[#FCFBF8] text-sm text-[#141413] focus:outline-none focus:border-[#B88E3E]"
                  >
                    <option value={0}>{t.hero.anyBudget}</option>
                    <option value={2000000}>{formatAed(2000000, lang)}</option>
                    <option value={15000000}>{formatAed(15000000, lang)}</option>
                    <option value={40000000}>{formatAed(40000000, lang)}</option>
                    <option value={70000000}>{formatAed(70000000, lang)}</option>
                  </select>
                </div>

                <div className="lg:col-span-2">
                  <a
                    href="#inventories"
                    className="w-full h-full min-h-[46px] inline-flex items-center justify-center rounded-lg bg-[#B88E3E] text-[#0F1115] font-semibold text-sm hover:bg-[#C5A059] transition-colors whitespace-nowrap"
                  >
                    {t.hero.searchBtn}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 1: AVAILABLE INVENTORIES (Grid & Interactive UAE Google Maps View) */}
        <section id="inventories" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E6E0D5]">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#141413]">
                {t.inventories.heading}
              </h2>
              <p className="text-sm sm:text-base text-[#5C574E] mt-2 max-w-2xl">
                {t.inventories.subheading}
              </p>
            </div>

            <div className="flex items-center justify-between md:justify-end gap-4 shrink-0">
              <span className="text-xs sm:text-sm font-mono-num text-[#6B655B]">
                {filteredProperties.length} {t.inventories.resultsCount}
              </span>

              <div className="inline-flex items-center p-1 bg-[#EFEAE0] rounded-lg">
                <button
                  type="button"
                  onClick={() => setInventoryDisplay('grid')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    inventoryDisplay === 'grid'
                      ? 'bg-[#0F1115] text-[#C5A059]'
                      : 'text-[#524D45] hover:text-[#141413]'
                  }`}
                >
                  <Grid2X2 className="w-3.5 h-3.5" />
                  <span>{t.inventories.gridView}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInventoryDisplay('map')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    inventoryDisplay === 'map'
                      ? 'bg-[#0F1115] text-[#C5A059]'
                      : 'text-[#524D45] hover:text-[#141413]'
                  }`}
                >
                  <MapIcon className="w-3.5 h-3.5" />
                  <span>{t.inventories.mapView}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="mt-10">
            {filteredProperties.length === 0 ? (
              <div className="bg-white border border-[#E6E0D5] rounded-2xl p-10 text-center">
                <h3 className="font-display text-2xl font-semibold text-[#141413]">
                  {t.inventories.emptyTitle}
                </h3>
                <p className="text-sm text-[#615C53] max-w-lg mx-auto mt-2">
                  {t.inventories.emptyBody}
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="px-5 py-2.5 rounded-lg border border-[#DCD5C9] text-sm font-medium text-[#141413] hover:bg-[#F5F1EA] cursor-pointer"
                  >
                    {t.inventories.clearFilters}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenRequirement(null)}
                    className="px-5 py-2.5 rounded-lg bg-[#B88E3E] text-[#0F1115] text-sm font-semibold hover:bg-[#C5A059] cursor-pointer"
                  >
                    {t.inventories.customReqBtn}
                  </button>
                </div>
              </div>
            ) : inventoryDisplay === 'map' ? (
              <PropertyMap
                properties={filteredProperties}
                lang={lang}
                heightClass="h-[540px] sm:h-[600px]"
                onOpenProperty={handleOpenProperty}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {filteredProperties.map((prop) => (
                  <PropertyCard
                    key={prop.id}
                    property={prop}
                    lang={lang}
                    onOpen={handleOpenProperty}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Client Requirement Strip */}
          <div className="mt-12 bg-[#F2EDE4] border border-[#E2DBD0] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h3 className="font-display text-2xl font-semibold text-[#141413]">
                {t.inventories.customReqTitle}
              </h3>
              <p className="text-sm text-[#5C574E] mt-1">{t.inventories.customReqBody}</p>
            </div>
            <button
              type="button"
              onClick={() => handleOpenRequirement(null)}
              className="px-6 py-3 rounded-lg bg-[#0F1115] text-[#C5A059] text-sm font-semibold hover:bg-[#1E222B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.inventories.customReqBtn}
            </button>
          </div>
        </section>

        {/* SECTION 2: BEST INVESTMENT OPPORTUNITIES (Sobha-Style Center-Zoom Showcase) */}
        <InvestmentOpportunitiesSlider
          properties={investmentProperties}
          lang={lang}
          onOpenProperty={handleOpenProperty}
          onRequestDossier={(prop) => handleOpenRequirement(prop)}
        />

        {/* SECTION 3: UAE REAL ESTATE BLOG (4 Cards in a Row) */}
        <BlogSection lang={lang} onScrollToQuery={handleScrollToQuery} />

        {/* SECTION 4: SEND YOUR QUERY (Sobha Editorial Inquiry Split) */}
        <SendQuerySection lang={lang} onOpenPolicy={(policy) => setActivePolicy(policy)} />
      </main>

      {/* Comprehensive UAE Real Estate Footer with Sections & Policy Links */}
      <SiteFooter
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'en' ? 'ar' : 'en'))}
        onOpenAdmin={() => setViewMode('admin')}
        onOpenRequirement={() => handleOpenRequirement(null)}
        onOpenPolicy={(policy) => setActivePolicy(policy)}
        onFilterCollection={handleFilterCollection}
      />

      {/* Property Studio Modal (3D Tour + Overview + Map + UAE Mortgage) */}
      <PropertyDetailModal
        property={selectedProperty}
        initialTab={detailTab}
        lang={lang}
        onClose={() => setSelectedProperty(null)}
        onInquire={(prop) => handleOpenRequirement(prop)}
      />

      {/* Client Requirement Submission Modal */}
      <RequirementModal
        isOpen={requirementModalOpen}
        lang={lang}
        preselectedProperty={requirementProperty}
        onClose={() => setRequirementModalOpen(false)}
      />

      {/* Legal & UAE Regulatory Policy Modal */}
      <PolicyModal
        policy={activePolicy}
        lang={lang}
        onClose={() => setActivePolicy(null)}
      />
    </div>
  );
}
