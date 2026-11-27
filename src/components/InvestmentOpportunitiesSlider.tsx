import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Box,
  Calculator,
  Home,
} from 'lucide-react';
import type { Language, Property } from '../types';
import { EMIRATE_LABELS, formatAed, translations } from '../i18n';
import type { DetailTab } from './PropertyDetailModal';

interface InvestmentOpportunitiesSliderProps {
  properties: Property[];
  lang: Language;
  onOpenProperty: (property: Property, tab?: DetailTab) => void;
  onRequestDossier: (property: Property) => void;
}

const DWELL_MS = 4200;

export const InvestmentOpportunitiesSlider: React.FC<InvestmentOpportunitiesSliderProps> = ({
  properties,
  lang,
  onOpenProperty,
  onRequestDossier,
}) => {
  const t = translations[lang].investments;
  const isAr = lang === 'ar';
  const count = properties.length;

  // Unbounded integer step so cards maintain persistent DOM keys across wrap-around.
  // Decrementing `step` moves the front card (rel 0) to the right (+1) while
  // the incoming card glides forward from the left (-1 -> 0) and zooms in.
  const [step, setStep] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const isHoveredRef = useRef(false);
  const elapsedMsRef = useRef(0);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const activeIndex = count > 0 ? ((step % count) + count) % count : 0;

  const advanceToRight = useCallback(() => {
    elapsedMsRef.current = 0;
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = 'scaleX(0)';
    }
    setStep((prev) => prev - 1);
  }, []);

  const advanceToLeft = useCallback(() => {
    elapsedMsRef.current = 0;
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = 'scaleX(0)';
    }
    setStep((prev) => prev + 1);
  }, []);

  const jumpToIndex = useCallback(
    (targetIdx: number) => {
      if (count <= 1) return;
      const currentIdx = ((step % count) + count) % count;
      if (targetIdx === currentIdx) return;

      // Shortest signed delta around the circular ring
      let delta = targetIdx - currentIdx;
      if (delta > count / 2) delta -= count;
      if (delta < -count / 2) delta += count;

      elapsedMsRef.current = 0;
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = 'scaleX(0)';
      }
      setStep((prev) => prev + delta);
    },
    [count, step],
  );

  // Dwell & auto-advance loop: holds the front card zoomed in, pauses instantly on hover,
  // then slides it to the right side while bringing the next card forward.
  useEffect(() => {
    if (count <= 1) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) return;

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(now - lastTs, 100);
      lastTs = now;

      if (!isHoveredRef.current) {
        elapsedMsRef.current += dt;
        const pct = Math.min(elapsedMsRef.current / DWELL_MS, 1);

        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${pct})`;
        }

        if (elapsedMsRef.current >= DWELL_MS) {
          elapsedMsRef.current = 0;
          if (progressBarRef.current) {
            progressBarRef.current.style.transform = 'scaleX(0)';
          }
          setStep((prev) => prev - 1);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [count]);

  const handlePauseStart = () => {
    isHoveredRef.current = true;
  };

  const handlePauseEnd = () => {
    isHoveredRef.current = false;
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    isHoveredRef.current = true;
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    isHoveredRef.current = false;
    if (touchStartXRef.current === null || e.changedTouches.length === 0) return;
    const dx = e.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;

    if (Math.abs(dx) > 44) {
      if (dx > 0) {
        advanceToRight();
      } else {
        advanceToLeft();
      }
    }
  };

  const handleTouchCancel = () => {
    isHoveredRef.current = false;
    touchStartXRef.current = null;
  };

  if (count === 0) return null;

  const visibleOffsets = count === 1 ? [0] : [-2, -1, 0, 1, 2];

  const getSlotStyle = (rel: number): React.CSSProperties => {
    if (rel === 0) {
      return {
        transform: 'translate3d(-50%, -50%, 0) scale(1.04)',
        opacity: 1,
        zIndex: 30,
      };
    }
    if (rel === -1) {
      return {
        transform: 'translate3d(calc(-50% - 92%), -50%, 0) scale(0.8)',
        opacity: 0.48,
        zIndex: 15,
      };
    }
    if (rel === 1) {
      return {
        transform: 'translate3d(calc(-50% + 92%), -50%, 0) scale(0.8)',
        opacity: 0.48,
        zIndex: 15,
      };
    }
    if (rel <= -2) {
      return {
        transform: 'translate3d(calc(-50% - 175%), -50%, 0) scale(0.68)',
        opacity: 0,
        zIndex: 5,
      };
    }
    return {
      transform: 'translate3d(calc(-50% + 175%), -50%, 0) scale(0.68)',
      opacity: 0,
      zIndex: 5,
    };
  };

  return (
    <section
      id="investments"
      className="bg-[#0F1115] text-[#F9F7F3] py-16 sm:py-24 overflow-hidden"
    >
      {/* Editorial Section Header + Directional Controls */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 sm:pb-10 border-b border-[#242833] flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F9F7F3]">
            {t.heading}
          </h2>
          <p className="text-sm sm:text-base text-[#B8B4AC] mt-3 leading-relaxed">
            {t.subheading}
          </p>
        </div>

        {count > 1 && (
          <div
            className="flex items-center gap-4 shrink-0"
            onMouseEnter={handlePauseStart}
            onMouseLeave={handlePauseEnd}
          >
            <span className="font-mono-num text-xs sm:text-sm text-[#9C978E]">
              <span className="text-[#E8C984] font-semibold">
                {String(activeIndex + 1).padStart(2, '0')}
              </span>
              <span className="mx-1.5 text-[#4B505E]">/</span>
              <span>{String(count).padStart(2, '0')}</span>
            </span>

            <div className="inline-flex items-center gap-2" dir="ltr">
              <button
                type="button"
                onClick={advanceToLeft}
                aria-label={isAr ? 'السابق' : 'Previous investment opportunity'}
                className="w-11 h-11 rounded-full border border-[#2F3442] text-[#F9F7F3] hover:border-[#C5A059] hover:text-[#C5A059] inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={advanceToRight}
                aria-label={isAr ? 'التالي' : 'Next investment opportunity'}
                className="w-11 h-11 rounded-full border border-[#2F3442] text-[#F9F7F3] hover:border-[#C5A059] hover:text-[#C5A059] inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Sobha-Style Center-Zoom & Hold Spotlight Stage */}
      <div
        className="relative mt-4 sm:mt-8 w-full h-[520px] sm:h-[600px] lg:h-[640px] select-none"
        dir="ltr"
        onMouseEnter={handlePauseStart}
        onMouseLeave={handlePauseEnd}
        onFocusCapture={handlePauseStart}
        onBlurCapture={handlePauseEnd}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchCancel}
      >
        {/* Edge Gradient Scrims */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-28 bg-gradient-to-r from-[#0F1115] via-[#0F1115]/60 to-transparent z-40" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-28 bg-gradient-to-l from-[#0F1115] via-[#0F1115]/60 to-transparent z-40" />

        {visibleOffsets.map((rel) => {
          const slotIndex = step + rel;
          const propIdx = ((slotIndex % count) + count) % count;
          const prop = properties[propIdx];
          const isCenter = rel === 0;
          const isFlank = Math.abs(rel) === 1;
          const title = isAr ? prop.titleAr : prop.titleEn;
          const community = isAr ? prop.communityAr : prop.communityEn;
          const plan = isAr ? prop.paymentPlanAr : prop.paymentPlanEn;
          const desc = isAr ? prop.descriptionAr : prop.descriptionEn;
          const imgFailed = Boolean(failedImages[prop.id]);

          return (
            <div
              key={slotIndex}
              style={{
                ...getSlotStyle(rel),
                transition:
                  'transform 850ms cubic-bezier(0.22, 1, 0.36, 1), opacity 750ms ease',
              }}
              aria-hidden={!isCenter}
              className={`absolute top-1/2 left-1/2 w-[84vw] max-w-[540px] sm:max-w-[560px] lg:max-w-[580px] will-change-transform ${
                Math.abs(rel) >= 2 ? 'pointer-events-none' : ''
              }`}
            >
              <article
                dir={isAr ? 'rtl' : 'ltr'}
                onClick={
                  isFlank
                    ? () => (rel === -1 ? advanceToRight() : advanceToLeft())
                    : undefined
                }
                className={`bg-[#15181F] border overflow-hidden flex flex-col transition-colors duration-500 ${
                  isCenter
                    ? 'border-[#C5A059]/75 shadow-[0_28px_70px_-18px_rgba(0,0,0,0.85)]'
                    : 'border-[#262A35] cursor-pointer hover:border-[#C5A059]/45'
                }`}
              >
                {/* Architectural Media Frame with Smooth Active Zoom */}
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#1D212B]">
                  {prop.imageUrl && !imgFailed ? (
                    <img
                      src={prop.imageUrl}
                      alt={title}
                      referrerPolicy="no-referrer"
                      draggable={false}
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [prop.id]: true }))
                      }
                      onClick={
                        isCenter ? () => onOpenProperty(prop, 'overview') : undefined
                      }
                      className={`w-full h-full object-cover will-change-transform ${
                        isCenter
                          ? 'scale-[1.09] transition-transform duration-[4200ms] ease-out cursor-pointer'
                          : 'scale-100 transition-transform duration-700 ease-out brightness-75'
                      }`}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#1C2029] to-[#2B251B]">
                      <Home className="w-8 h-8 text-[#C5A059]" />
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F1115]/90 via-[#0F1115]/20 to-transparent pointer-events-none" />

                  {/* Quantified UAE Yield & Appreciation Overlay */}
                  <div className="absolute bottom-3.5 start-5 end-5 flex items-end justify-between gap-3 pointer-events-none">
                    <div>
                      <p className="text-[11px] text-[#CFC9BE] tracking-wide">
                        {t.netYield}
                      </p>
                      <p className="text-xl sm:text-2xl font-mono-num font-semibold text-[#E8C984] leading-tight">
                        {prop.expectedRoiPct ? `${prop.expectedRoiPct}%` : '7.5%'}
                      </p>
                    </div>
                    <div className="text-end">
                      <p className="text-[11px] text-[#CFC9BE] tracking-wide">
                        {t.appreciation}
                      </p>
                      <p className="text-base sm:text-lg font-mono-num font-semibold text-[#F9F7F3] leading-tight">
                        +{prop.appreciation5YrPct || 30}%
                      </p>
                    </div>
                  </div>

                  {/* Subtle Gold Dwell Progress Rule on Active Center Card */}
                  {isCenter && count > 1 && (
                    <div className="absolute bottom-0 inset-x-0 h-[2px] bg-[#262A35] overflow-hidden pointer-events-none">
                      <div
                        ref={progressBarRef}
                        style={{ transform: 'scaleX(0)' }}
                        className="h-full w-full bg-[#C5A059] origin-left will-change-transform"
                      />
                    </div>
                  )}
                </div>

                {/* Editorial Property Details */}
                <div className="p-5 sm:p-6 flex flex-col">
                  <div className="flex items-center gap-1.5 text-xs text-[#C5A059] truncate">
                    <span>{community}</span>
                    <span aria-hidden="true">·</span>
                    <span>{EMIRATE_LABELS[prop.emirate][lang]}</span>
                    {prop.goldenVisaEligible && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{isAr ? 'الإقامة الذهبية' : 'Golden Visa'}</span>
                      </>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1.5 mt-2">
                    <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#F9F7F3] leading-snug line-clamp-1">
                      {isCenter ? (
                        <button
                          type="button"
                          onClick={() => onOpenProperty(prop, 'overview')}
                          className="text-start hover:text-[#E8C984] transition-colors cursor-pointer"
                        >
                          {title}
                        </button>
                      ) : (
                        <span>{title}</span>
                      )}
                    </h3>
                    <p className="text-base sm:text-lg font-mono-num font-semibold text-[#E8C984] whitespace-nowrap shrink-0">
                      {formatAed(prop.priceAed, lang)}
                    </p>
                  </div>

                  {desc && (
                    <p className="text-xs sm:text-[13px] text-[#A8A39A] mt-2 leading-relaxed line-clamp-2">
                      {desc}
                    </p>
                  )}

                  {plan && (
                    <p className="text-xs text-[#9C978E] mt-2.5 truncate">
                      {t.paymentPlan}: <span className="text-[#DED9CF]">{plan}</span>
                    </p>
                  )}

                  {/* Actions (Active on Center Card) */}
                  <div
                    className={`mt-4 pt-4 border-t border-[#252934] flex items-center justify-between gap-2 ${
                      !isCenter ? 'pointer-events-none opacity-60' : ''
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        tabIndex={isCenter ? 0 : -1}
                        onClick={() => onOpenProperty(prop, '3d')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-md bg-[#C5A059] text-[#0F1115] text-xs font-semibold hover:bg-[#D5B26E] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Box className="w-3.5 h-3.5" />
                        <span>{t.tour3d}</span>
                      </button>
                      <button
                        type="button"
                        tabIndex={isCenter ? 0 : -1}
                        onClick={() => onOpenProperty(prop, 'mortgage')}
                        title={t.calcRoi}
                        aria-label={t.calcRoi}
                        className="p-2.5 rounded-md border border-[#2F3441] text-[#D8D3C8] hover:border-[#C5A059]/70 hover:text-[#C5A059] transition-colors cursor-pointer"
                      >
                        <Calculator className="w-4 h-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      tabIndex={isCenter ? 0 : -1}
                      onClick={() => onRequestDossier(prop)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#C5A059] hover:text-[#EED296] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>{t.requestDossier}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            </div>
          );
        })}
      </div>

      {/* Minimal Gold Slide Step Indicators */}
      {count > 1 && (
        <div
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4 flex items-center justify-center gap-2"
          onMouseEnter={handlePauseStart}
          onMouseLeave={handlePauseEnd}
        >
          {properties.map((prop, idx) => {
            const isActive = idx === activeIndex;
            const title = isAr ? prop.titleAr : prop.titleEn;
            return (
              <button
                key={prop.id}
                type="button"
                onClick={() => jumpToIndex(idx)}
                aria-label={title}
                aria-current={isActive ? 'true' : undefined}
                className="py-3 px-1 cursor-pointer group"
              >
                <span className="relative block w-10 h-[2px] bg-[#313644] overflow-hidden">
                  <span
                    className={`block h-full w-full bg-[#C5A059] origin-center transition-transform duration-500 ${
                      isActive
                        ? 'scale-x-100'
                        : 'scale-x-0 group-hover:scale-x-50'
                    }`}
                  />
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
};
