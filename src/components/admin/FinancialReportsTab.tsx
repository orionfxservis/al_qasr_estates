import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download } from 'lucide-react';
import type { FinancialTransaction, Language, Property, RentalContract } from '../../types';
import { formatAed, formatCompactAed, translations } from '../../i18n';

interface FinancialReportsTabProps {
  transactions: FinancialTransaction[];
  properties: Property[];
  contracts: RentalContract[];
  lang: Language;
}

const PIE_COLORS = ['#C5A059', '#4E7A69', '#64748B', '#B45309', '#94A3B8', '#D97706'];

export const FinancialReportsTab: React.FC<FinancialReportsTabProps> = ({
  transactions,
  properties,
  contracts,
  lang,
}) => {
  const isAr = lang === 'ar';

  const metrics = useMemo(() => {
    const totalIncome = transactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amountAed, 0);
    const totalExpenses = transactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amountAed, 0);
    const netProfit = totalIncome - totalExpenses;
    const profitMargin = totalIncome > 0 ? (netProfit / totalIncome) * 100 : 0;
    const portfolioValue = properties
      .filter((p) => p.listingType === 'sale')
      .reduce((sum, p) => sum + p.priceAed, 0);
    const activeRentRoll = contracts
      .filter((c) => c.status !== 'terminated')
      .reduce((sum, c) => sum + c.annualRentAed, 0);
    const renewalsDue = contracts.filter(
      (c) => c.status === 'expiring_soon' || c.status === 'renewal_pending',
    ).length;

    return {
      totalIncome,
      totalExpenses,
      netProfit,
      profitMargin,
      portfolioValue,
      activeRentRoll,
      renewalsDue,
    };
  }, [transactions, properties, contracts]);

  const monthlySeries = useMemo(() => {
    const buckets: Record<string, { month: string; income: number; expense: number; net: number }> = {};
    transactions.forEach((tx) => {
      const m = (tx.date || '2026-01').slice(0, 7);
      if (!buckets[m]) {
        buckets[m] = { month: m, income: 0, expense: 0, net: 0 };
      }
      if (tx.type === 'income') buckets[m].income += tx.amountAed;
      else buckets[m].expense += tx.amountAed;
      buckets[m].net = buckets[m].income - buckets[m].expense;
    });
    return Object.values(buckets).sort((a, b) => a.month.localeCompare(b.month));
  }, [transactions]);

  const expenseBreakdown = useMemo(() => {
    const cats: Record<string, number> = {};
    transactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        cats[t.category] = (cats[t.category] || 0) + t.amountAed;
      });
    return Object.entries(cats)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [transactions]);

  const handleExportCsv = () => {
    const headers = [
      'Date',
      'Type',
      'Category',
      'Amount_AED',
      'Payment_Method',
      'Property',
      'Reference',
      'Description',
    ];
    const rows = transactions.map((t) => [
      t.date,
      t.type,
      `"${(t.category || '').replace(/"/g, '""')}"`,
      t.amountAed,
      t.paymentMethod,
      `"${(t.propertyTitle || '').replace(/"/g, '""')}"`,
      t.referenceNo || '',
      `"${(t.description || '').replace(/"/g, '""')}"`,
    ]);
    const summaryRows = [
      [],
      ['SUMMARY METRICS', '', '', '', '', '', '', ''],
      ['Total Income (AED)', metrics.totalIncome],
      ['Total Expenses (AED)', metrics.totalExpenses],
      ['Net Profit (AED)', metrics.netProfit],
      ['Net Margin (%)', metrics.profitMargin.toFixed(2)],
      ['Active Annual Rent Roll (AED)', metrics.activeRentRoll],
      ['For-Sale Portfolio Value (AED)', metrics.portfolioValue],
    ];

    const csv = [
      headers.join(','),
      ...rows.map((r) => r.join(',')),
      ...summaryRows.map((r) => r.join(',')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `alqasr-financial-performance-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F9F7F3]">
            {isAr ? 'تقارير الأداء المالي التنفيذي' : 'Financial Performance Reports'}
          </h2>
          <p className="text-sm text-[#9C978E] mt-0.5">
            {isAr
              ? 'ملخص الإيرادات والمصروفات وصافي الأرباح وعوائد الإيجارات السنوية بالدرهم الإماراتي.'
              : 'Consolidated UAE agency income, operating expenses, net profit margins, and active lease roll.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#C5A059] text-[#0F1115] text-xs sm:text-sm font-semibold hover:bg-[#D4B06A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>{translations[lang].admin.exportCsv}</span>
        </button>
      </div>

      {/* Executive KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-[#161920] border border-[#272B36] rounded-xl p-5">
          <p className="text-xs text-[#9C978E]">
            {isAr ? 'إجمالي الإيرادات' : 'Total Revenue'}
          </p>
          <p className="text-2xl font-mono-num font-semibold text-[#F9F7F3] mt-2">
            {formatAed(metrics.totalIncome, lang)}
          </p>
          <p className="text-xs text-[#4ADE80] mt-1.5 font-mono-num">
            {transactions.filter((t) => t.type === 'income').length}{' '}
            {isAr ? 'معاملة إيراد' : 'income entries'}
          </p>
        </div>

        <div className="bg-[#161920] border border-[#272B36] rounded-xl p-5">
          <p className="text-xs text-[#9C978E]">
            {isAr ? 'إجمالي المصروفات' : 'Total Operating Expenses'}
          </p>
          <p className="text-2xl font-mono-num font-semibold text-[#F9F7F3] mt-2">
            {formatAed(metrics.totalExpenses, lang)}
          </p>
          <p className="text-xs text-[#F59E0B] mt-1.5 font-mono-num">
            {transactions.filter((t) => t.type === 'expense').length}{' '}
            {isAr ? 'معاملة مصروف' : 'expense entries'}
          </p>
        </div>

        <div className="bg-[#161920] border border-[#272B36] rounded-xl p-5">
          <p className="text-xs text-[#9C978E]">
            {isAr ? 'صافي الربح التشغيلي' : 'Net Operating Profit'}
          </p>
          <p className="text-2xl font-mono-num font-semibold text-[#C5A059] mt-2">
            {formatAed(metrics.netProfit, lang)}
          </p>
          <p className="text-xs text-[#B8B4AC] mt-1.5 font-mono-num">
            {isAr ? 'هامش الربح:' : 'Net Margin:'} {metrics.profitMargin.toFixed(1)}%
          </p>
        </div>

        <div className="bg-[#161920] border border-[#272B36] rounded-xl p-5">
          <p className="text-xs text-[#9C978E]">
            {isAr ? 'إجمالي عقود الإيجار النشطة' : 'Active Annual Rent Roll'}
          </p>
          <p className="text-2xl font-mono-num font-semibold text-[#F9F7F3] mt-2">
            {formatAed(metrics.activeRentRoll, lang)}
          </p>
          <p className="text-xs text-[#C5A059] mt-1.5 font-mono-num">
            {metrics.renewalsDue} {isAr ? 'عقود قريبة التجديد' : 'contracts due for renewal'}
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-[#161920] border border-[#272B36] rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-xl font-semibold text-[#F9F7F3]">
              {isAr ? 'الإيرادات مقابل المصروفات الشهرية' : 'Monthly Income vs. Expenses (AED)'}
            </h3>
            <span className="text-xs text-[#9C978E] font-mono-num">
              {isAr ? 'قيمة محفظة البيع:' : 'For-Sale Portfolio:'}{' '}
              {formatCompactAed(metrics.portfolioValue, lang)}
            </span>
          </div>

          {monthlySeries.length === 0 ? (
            <div className="h-72 flex items-center justify-center text-sm text-[#9C978E]">
              {isAr ? 'لا توجد بيانات مالية لعرضها بعد.' : 'No financial transactions recorded yet.'}
            </div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlySeries} margin={{ top: 10, right: 12, left: 4, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#252934" />
                  <XAxis dataKey="month" stroke="#9C978E" fontSize={12} />
                  <YAxis
                    stroke="#9C978E"
                    fontSize={11}
                    tickFormatter={(v) => `${Math.round(Number(v) / 1000)}K`}
                  />
                  <Tooltip
                    formatter={(val: unknown) => formatAed(Number(val), lang)}
                    contentStyle={{
                      backgroundColor: '#0F1115',
                      border: '1px solid #2D313C',
                      borderRadius: '8px',
                      color: '#F9F7F3',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', color: '#D8D3C8' }} />
                  <Bar
                    dataKey="income"
                    name={isAr ? 'الإيرادات' : 'Income'}
                    fill="#C5A059"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="expense"
                    name={isAr ? 'المصروفات' : 'Expenses'}
                    fill="#475569"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 bg-[#161920] border border-[#272B36] rounded-xl p-5 flex flex-col">
          <h3 className="font-display text-xl font-semibold text-[#F9F7F3] mb-4">
            {isAr ? 'توزيع المصروفات حسب الفئة' : 'Expense Breakdown by Category'}
          </h3>

          {expenseBreakdown.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-sm text-[#9C978E]">
              {isAr ? 'لا توجد مصروفات مسجلة.' : 'No expense entries yet.'}
            </div>
          ) : (
            <>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseBreakdown}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={44}
                      outerRadius={72}
                      paddingAngle={2}
                    >
                      {expenseBreakdown.map((entry, idx) => (
                        <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val: unknown) => formatAed(Number(val), lang)}
                      contentStyle={{
                        backgroundColor: '#0F1115',
                        border: '1px solid #2D313C',
                        borderRadius: '8px',
                        color: '#F9F7F3',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-3 space-y-2 border-t border-[#272B36] pt-3">
                {expenseBreakdown.slice(0, 5).map((item, idx) => (
                  <div key={item.name} className="flex items-center justify-between text-xs gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                      />
                      <span className="text-[#D8D3C8] truncate">{item.name}</span>
                    </div>
                    <span className="font-mono-num text-[#F9F7F3] shrink-0">
                      {formatAed(item.value, lang)}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Monthly P&L Summary Table */}
      <div className="bg-[#161920] border border-[#272B36] rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#272B36]">
          <h3 className="font-display text-lg font-semibold text-[#F9F7F3]">
            {isAr ? 'بيان الأرباح والخسائر الشهري' : 'Monthly Profit & Loss Statement'}
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#272B36] text-xs text-[#9C978E]">
                <th className="text-start py-3 px-5 font-medium">{isAr ? 'الشهر' : 'Month'}</th>
                <th className="text-end py-3 px-5 font-medium">{isAr ? 'الإيرادات' : 'Income'}</th>
                <th className="text-end py-3 px-5 font-medium">{isAr ? 'المصروفات' : 'Expenses'}</th>
                <th className="text-end py-3 px-5 font-medium">{isAr ? 'صافي الربح' : 'Net Profit'}</th>
                <th className="text-end py-3 px-5 font-medium">{isAr ? 'الهامش' : 'Margin'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#222630]">
              {monthlySeries.map((row) => {
                const margin = row.income > 0 ? (row.net / row.income) * 100 : 0;
                return (
                  <tr key={row.month} className="hover:bg-[#1B1F28] transition-colors">
                    <td className="py-3 px-5 font-mono-num text-[#F9F7F3]">{row.month}</td>
                    <td className="py-3 px-5 text-end font-mono-num text-[#4ADE80]">
                      {formatAed(row.income, lang)}
                    </td>
                    <td className="py-3 px-5 text-end font-mono-num text-[#F59E0B]">
                      {formatAed(row.expense, lang)}
                    </td>
                    <td className="py-3 px-5 text-end font-mono-num font-semibold text-[#C5A059]">
                      {formatAed(row.net, lang)}
                    </td>
                    <td className="py-3 px-5 text-end font-mono-num text-[#B8B4AC]">
                      {margin.toFixed(1)}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
