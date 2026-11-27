import React, { useMemo, useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { Language } from '../types';
import { formatAed, translations } from '../i18n';

type FinanceType = 'conventional' | 'islamic';
type ResidencyType = 'uae_national' | 'expat' | 'non_resident';

const MIN_DOWN_PCT: Record<ResidencyType, number> = {
  uae_national: 15,
  expat: 20,
  non_resident: 40,
};

interface MortgageCalculatorProps {
  initialPriceAed: number;
  lang: Language;
}

export const MortgageCalculator: React.FC<MortgageCalculatorProps> = ({
  initialPriceAed,
  lang,
}) => {
  const t = translations[lang].mortgage;

  const [financeType, setFinanceType] = useState<FinanceType>('islamic');
  const [residency, setResidency] = useState<ResidencyType>('expat');
  const [priceAed, setPriceAed] = useState<number>(Math.max(500000, initialPriceAed));
  const [downPaymentPct, setDownPaymentPct] = useState<number>(20);
  const [ratePct, setRatePct] = useState<number>(4.49);
  const [tenureYears, setTenureYears] = useState<number>(25);

  const minDown = MIN_DOWN_PCT[residency];
  const effectiveDownPct = Math.max(downPaymentPct, minDown);

  const handleResidencyChange = (next: ResidencyType) => {
    setResidency(next);
    if (downPaymentPct < MIN_DOWN_PCT[next]) {
      setDownPaymentPct(MIN_DOWN_PCT[next]);
    }
  };

  const calc = useMemo(() => {
    const downPaymentAed = Math.round((priceAed * effectiveDownPct) / 100);
    const loanAmount = Math.max(0, priceAed - downPaymentAed);
    const monthlyRate = ratePct / 100 / 12;
    const n = tenureYears * 12;

    let monthlyPayment = 0;
    if (loanAmount > 0 && n > 0) {
      if (monthlyRate === 0) {
        monthlyPayment = loanAmount / n;
      } else {
        const factor = Math.pow(1 + monthlyRate, n);
        monthlyPayment = (loanAmount * (monthlyRate * factor)) / (factor - 1);
      }
    }

    const totalRepayment = monthlyPayment * n;
    const totalInterest = Math.max(0, totalRepayment - loanAmount);

    // UAE DLD & Closing Costs
    const dldFee = Math.round(priceAed * 0.04);
    const trusteeFee = priceAed >= 500000 ? 4200 : 2100;
    const mortgageRegFee = Math.round(loanAmount * 0.0025 + 290);
    const totalUpfront = downPaymentAed + dldFee + trusteeFee + mortgageRegFee;
    const monthlyUsd = Math.round(monthlyPayment / 3.6725);

    return {
      downPaymentAed,
      loanAmount,
      monthlyPayment,
      monthlyUsd,
      totalInterest,
      totalRepayment,
      dldFee,
      trusteeFee,
      mortgageRegFee,
      totalUpfront,
    };
  }, [priceAed, effectiveDownPct, ratePct, tenureYears]);

  const chartData = [
    { name: t.loanAmount, value: calc.loanAmount, color: '#0F1115' },
    { name: t.totalInterest, value: Math.round(calc.totalInterest), color: '#B88E3E' },
  ];

  return (
    <div className="bg-white border border-[#E6E0D5] rounded-xl p-5 sm:p-7">
      <div className="mb-6">
        <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#141413]">
          {t.title}
        </h3>
        <p className="text-sm text-[#615C53] mt-1">{t.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Controls Column */}
        <div className="lg:col-span-7 space-y-5">
          {/* Financing Structure */}
          <div>
            <label className="block text-xs font-medium text-[#615C53] mb-2">
              {t.financeType}
            </label>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F4F0E8] rounded-lg">
              <button
                type="button"
                onClick={() => setFinanceType('islamic')}
                className={`py-2.5 px-3 text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  financeType === 'islamic'
                    ? 'bg-[#0F1115] text-[#C5A059] shadow-xs'
                    : 'text-[#524D45] hover:text-[#141413]'
                }`}
              >
                {t.islamic}
              </button>
              <button
                type="button"
                onClick={() => setFinanceType('conventional')}
                className={`py-2.5 px-3 text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  financeType === 'conventional'
                    ? 'bg-[#0F1115] text-[#C5A059] shadow-xs'
                    : 'text-[#524D45] hover:text-[#141413]'
                }`}
              >
                {t.conventional}
              </button>
            </div>
          </div>

          {/* Buyer Residency Profile */}
          <div>
            <label className="block text-xs font-medium text-[#615C53] mb-2">
              {t.residency}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 p-1 bg-[#F4F0E8] rounded-lg">
              {(
                [
                  ['uae_national', t.uaeNational],
                  ['expat', t.expatResident],
                  ['non_resident', t.nonResident],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleResidencyChange(key)}
                  className={`py-2 px-2.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    residency === key
                      ? 'bg-white text-[#141413] shadow-xs border border-[#E2DBD0]'
                      : 'text-[#5C574E] hover:text-[#141413]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Property Price Input */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="calc-price" className="text-xs font-medium text-[#615C53]">
                {t.propertyPrice}
              </label>
              <span className="text-sm font-mono-num font-semibold text-[#141413]">
                {formatAed(priceAed, lang)}
              </span>
            </div>
            <input
              id="calc-price"
              type="number"
              min={500000}
              max={250000000}
              step={100000}
              value={priceAed}
              onChange={(e) => setPriceAed(Math.max(0, Number(e.target.value) || 0))}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCD5C9] bg-[#FCFBF8] text-sm font-mono-num text-[#141413] focus:outline-none focus:border-[#B88E3E]"
            />
          </div>

          {/* Down Payment Slider */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="calc-down" className="text-xs font-medium text-[#615C53]">
                {t.downPayment} ({effectiveDownPct}%)
              </label>
              <span className="text-sm font-mono-num font-semibold text-[#141413]">
                {formatAed(calc.downPaymentAed, lang)}
              </span>
            </div>
            <input
              id="calc-down"
              type="range"
              min={minDown}
              max={80}
              step={1}
              value={effectiveDownPct}
              onChange={(e) => setDownPaymentPct(Number(e.target.value))}
              className="w-full gold-slider"
            />
          </div>

          {/* Rate & Tenure Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="calc-rate" className="text-xs font-medium text-[#615C53]">
                  {financeType === 'islamic' ? t.profitRate : t.interestRate}
                </label>
                <span className="text-sm font-mono-num font-semibold text-[#141413]">
                  {ratePct.toFixed(2)}%
                </span>
              </div>
              <input
                id="calc-rate"
                type="range"
                min={2.5}
                max={8.5}
                step={0.05}
                value={ratePct}
                onChange={(e) => setRatePct(Number(e.target.value))}
                className="w-full gold-slider"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="calc-tenure" className="text-xs font-medium text-[#615C53]">
                  {t.tenure}
                </label>
                <span className="text-sm font-mono-num font-semibold text-[#141413]">
                  {tenureYears} {lang === 'ar' ? 'سنة' : 'yrs'}
                </span>
              </div>
              <input
                id="calc-tenure"
                type="range"
                min={5}
                max={25}
                step={1}
                value={tenureYears}
                onChange={(e) => setTenureYears(Number(e.target.value))}
                className="w-full gold-slider"
              />
            </div>
          </div>
        </div>

        {/* Results & Breakdown Column */}
        <div className="lg:col-span-5 bg-[#FAF8F4] border border-[#E6E0D5] rounded-xl p-5">
          <p className="text-xs text-[#6B655B] font-medium">{t.monthlyPayment}</p>
          <div className="mt-1 flex items-baseline gap-2.5 flex-wrap">
            <span className="text-3xl font-mono-num font-semibold text-[#141413]">
              {formatAed(calc.monthlyPayment, lang)}
            </span>
            <span className="text-xs font-mono-num text-[#7A6A4F]">
              ({t.usdApprox} ${calc.monthlyUsd.toLocaleString()})
            </span>
          </div>

          {/* Donut Breakdown */}
          <div className="h-44 w-full my-3">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={68}
                  paddingAngle={2}
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: unknown) => formatAed(Number(value), lang)}
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #E2DBD0',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2 text-xs border-t border-[#E6E0D5] pt-3.5">
            <div className="flex justify-between">
              <span className="text-[#615C53]">{t.loanAmount}</span>
              <span className="font-mono-num font-medium text-[#141413]">
                {formatAed(calc.loanAmount, lang)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#615C53]">{t.totalInterest}</span>
              <span className="font-mono-num font-medium text-[#8C6823]">
                {formatAed(calc.totalInterest, lang)}
              </span>
            </div>
            <div className="flex justify-between font-semibold text-[#141413] pt-1">
              <span>{t.totalRepayment}</span>
              <span className="font-mono-num">{formatAed(calc.totalRepayment, lang)}</span>
            </div>
          </div>

          {/* UAE Closing Cost Breakdown */}
          <div className="mt-4 pt-3.5 border-t border-[#E6E0D5] space-y-1.5 text-xs">
            <p className="font-semibold text-[#141413] mb-1.5">{t.upfrontCosts}</p>
            <div className="flex justify-between text-[#615C53]">
              <span>{t.dldFee}</span>
              <span className="font-mono-num">{formatAed(calc.dldFee, lang)}</span>
            </div>
            <div className="flex justify-between text-[#615C53]">
              <span>{t.trusteeFee}</span>
              <span className="font-mono-num">{formatAed(calc.trusteeFee, lang)}</span>
            </div>
            <div className="flex justify-between text-[#615C53]">
              <span>{t.mortgageReg}</span>
              <span className="font-mono-num">{formatAed(calc.mortgageRegFee, lang)}</span>
            </div>
            <div className="flex justify-between font-semibold text-[#141413] pt-2 border-t border-[#EAE4DA]">
              <span>{t.totalUpfront}</span>
              <span className="font-mono-num text-[#8C6823]">
                {formatAed(calc.totalUpfront, lang)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
