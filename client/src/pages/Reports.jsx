import React, { useState, useRef } from 'react';
import GlassCard from '../components/ui/GlassCard';
import {
  BarChart3, TrendingUp, DollarSign, ShoppingBag,
  ArrowUpRight, ArrowDownRight, Calendar, Loader2,
  FileDown, RefreshCw
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { fetchReportsData } from '../services/apiService';
import jsPDF from 'jspdf';

/* ── Main Reports Page ───────────────────────────────────────────── */
const Reports = () => {
  const [range, setRange] = useState('weekly');
  const { token, user } = useSelector(state => state.auth);
  const [isGenerating, setIsGenerating] = useState(false);

  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ['reports', range],
    queryFn: () => fetchReportsData(token, range),
    enabled: !!token,
  });

  /* ── PDF Generation (pure jsPDF — no html2canvas) ── */
  const downloadPDF = () => {
    if (!data) return;
    setIsGenerating(true);
    try {
      const { metrics, salesData } = data;
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const W = doc.internal.pageSize.getWidth();
      const shopName = user?.shopName || 'Grocory AI';
      const dateStr = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
      const timeStr = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

      /* Header bar */
      doc.setFillColor(30, 58, 138);
      doc.rect(0, 0, W, 28, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text(shopName, 14, 12);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.text(`${range.charAt(0).toUpperCase() + range.slice(1)} Analytics Report`, 14, 20);
      doc.text(`Generated: ${dateStr} ${timeStr}`, W - 14, 20, { align: 'right' });

      /* Sub-header */
      doc.setTextColor(100, 116, 139);
      doc.setFontSize(8);
      doc.text('Powered by Grocory AI · Confidential', 14, 34);

      /* KPI Boxes */
      const kpis = [
        { label: 'Total Revenue (All Time)', value: `Rs. ${(metrics.totalRevenue || 0).toLocaleString()}` },
        { label: 'Total Orders (All Time)', value: (metrics.totalOrders || 0).toLocaleString() },
        { label: 'Avg Order Value', value: `Rs. ${(metrics.averageOrderValue || 0).toLocaleString()}` },
      ];
      const boxW = (W - 28 - 8) / 3;
      let bx = 14;
      kpis.forEach(k => {
        doc.setDrawColor(226, 232, 240);
        doc.setFillColor(248, 250, 252);
        doc.roundedRect(bx, 40, boxW, 22, 2, 2, 'FD');
        doc.setTextColor(100, 116, 139);
        doc.setFontSize(7);
        doc.setFont('helvetica', 'normal');
        doc.text(k.label.toUpperCase(), bx + 4, 48);
        doc.setTextColor(15, 23, 42);
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text(k.value, bx + 4, 57);
        bx += boxW + 4;
      });

      /* Section Title */
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(30, 58, 138);
      doc.text(`${range.toUpperCase()} SALES BREAKDOWN`, 14, 74);
      doc.setDrawColor(30, 58, 138);
      doc.setLineWidth(0.5);
      doc.line(14, 76, W - 14, 76);

      /* Table header */
      const colPeriod = 14, colSales = 110, colShare = 155;
      doc.setFillColor(241, 245, 249);
      doc.rect(14, 78, W - 28, 8, 'F');
      doc.setTextColor(71, 85, 105);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'bold');
      doc.text('PERIOD', colPeriod + 2, 83.5);
      doc.text('SALES (RS.)', colSales, 83.5, { align: 'right' });
      doc.text('SHARE', colShare + 28, 83.5, { align: 'right' });

      /* Table rows */
      const totalPeriod = salesData.reduce((s, d) => s + d.sales, 0);
      let rowY = 89;
      salesData.forEach((d, i) => {
        if (i % 2 === 0) {
          doc.setFillColor(250, 252, 255);
          doc.rect(14, rowY - 5, W - 28, 8, 'F');
        }
        const share = totalPeriod > 0 ? ((d.sales / totalPeriod) * 100).toFixed(1) + '%' : '0%';
        doc.setTextColor(30, 41, 59);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.text(d.day || d.date || '', colPeriod + 2, rowY);
        doc.setFont('helvetica', 'bold');
        doc.text(`Rs. ${d.sales.toLocaleString()}`, colSales, rowY, { align: 'right' });
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 116, 139);
        doc.text(share, colShare + 28, rowY, { align: 'right' });
        rowY += 8;
      });

      /* Total row */
      doc.setFillColor(30, 58, 138);
      doc.rect(14, rowY - 4, W - 28, 9, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text('TOTAL', colPeriod + 2, rowY + 2);
      doc.text(`Rs. ${totalPeriod.toLocaleString()}`, colSales, rowY + 2, { align: 'right' });
      doc.text('100%', colShare + 28, rowY + 2, { align: 'right' });

      /* Footer */
      const footerY = doc.internal.pageSize.getHeight() - 12;
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.3);
      doc.line(14, footerY - 2, W - 14, footerY - 2);
      doc.setTextColor(148, 163, 184);
      doc.setFontSize(7);
      doc.setFont('helvetica', 'normal');
      doc.text(`${shopName} · ${range} report · ${dateStr}`, 14, footerY + 3);
      doc.text('Confidential — Generated by Grocory AI', W - 14, footerY + 3, { align: 'right' });

      /* Save */
      const fileName = `report_${range}_${new Date().toISOString().split('T')[0]}.pdf`;
      doc.save(fileName);
    } catch (err) {
      console.error('PDF generation failed:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  if (isLoading) return (
    <div className="flex items-center justify-center h-[60vh]">
      <Loader2 className="animate-spin text-blue-500" size={48} />
    </div>
  );

  const { metrics, salesData } = data || { metrics: {}, salesData: [] };
  const maxSales = Math.max(...(salesData || []).map(d => d.sales), 1);
  const totalPeriodSales = (salesData || []).reduce((a, b) => a + b.sales, 0);

  const STATS = [
    {
      title: 'Total Revenue',
      value: `Rs. ${(metrics.totalRevenue || 0).toLocaleString()}`,
      change: metrics.revenueGrowth || '+0%',
      isPositive: (metrics.revenueGrowth || '+').startsWith('+'),
      icon: <DollarSign size={20} />,
      color: 'text-emerald-400', bg: 'bg-emerald-400/10',
    },
    {
      title: 'Total Orders',
      value: (metrics.totalOrders || 0).toLocaleString(),
      change: metrics.ordersGrowth || '+0%',
      isPositive: (metrics.ordersGrowth || '+').startsWith('+'),
      icon: <ShoppingBag size={20} />,
      color: 'text-blue-400', bg: 'bg-blue-400/10',
    },
    {
      title: 'Avg Order Value',
      value: `Rs. ${(metrics.averageOrderValue || 0).toLocaleString()}`,
      change: metrics.aovGrowth || '0%',
      isPositive: (metrics.aovGrowth || '+').startsWith('+'),
      icon: <TrendingUp size={20} />,
      color: 'text-purple-400', bg: 'bg-purple-400/10',
    },
    {
      title: `${range.charAt(0).toUpperCase() + range.slice(1)} Period Sales`,
      value: `Rs. ${totalPeriodSales.toLocaleString()}`,
      change: `${(salesData || []).filter(d => d.sales > 0).length} active periods`,
      isPositive: true,
      icon: <BarChart3 size={20} />,
      color: 'text-amber-400', bg: 'bg-amber-400/10',
    },
  ];

  return (
    <div className="space-y-8 h-full overflow-y-auto pr-4 custom-scrollbar pb-24">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent flex items-center gap-3">
            <BarChart3 className="text-blue-500 shrink-0" size={32} />
            Analytics & Reports
          </h1>
          <p className="text-slate-500 mt-1 text-sm">Track your store's performance and sales trends.</p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* Range Toggle */}
          <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-2xl p-1.5">
            {['weekly', 'monthly', 'yearly'].map(tr => (
              <button
                key={tr}
                onClick={() => setRange(tr)}
                className={`px-4 py-1.5 rounded-xl text-sm font-bold capitalize transition-all ${
                  range === tr
                    ? 'bg-blue-600/20 text-blue-400 border border-blue-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {tr}
              </button>
            ))}
          </div>

          {/* Refresh */}
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-700/50 text-slate-400 hover:text-white hover:bg-slate-800/50 transition-all text-sm font-medium disabled:opacity-50"
          >
            <RefreshCw size={14} className={isFetching ? 'animate-spin text-blue-400' : ''} />
            {isFetching ? 'Loading...' : 'Refresh'}
          </button>

          {/* Download PDF */}
          <button
            onClick={downloadPDF}
            disabled={isGenerating || !data}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold transition-all shadow-lg shadow-blue-500/20 text-sm"
          >
            {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <FileDown size={16} />}
            {isGenerating ? 'Generating...' : 'Download PDF'}
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {STATS.map((stat, idx) => (
          <GlassCard key={idx} className="flex flex-col justify-between relative overflow-hidden group min-h-[120px]">
            <div className="absolute -right-6 -top-6 w-24 h-24 bg-blue-500/5 rounded-full blur-2xl group-hover:bg-blue-500/10 transition-colors" />
            <div className="flex items-center gap-3 mb-3">
              <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center ${stat.color} border border-slate-700/30 shrink-0`}>
                {stat.icon}
              </div>
              <h3 className="text-slate-400 font-medium text-xs uppercase tracking-wider">{stat.title}</h3>
            </div>
            <div className="flex items-end justify-between">
              <h2 className="text-2xl font-black text-white">{stat.value}</h2>
              <div className={`flex items-center gap-1 text-xs font-bold ${stat.isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                {stat.isPositive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                {stat.change}
              </div>
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Chart */}
      <GlassCard className="flex flex-col">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-white flex items-center gap-2 capitalize">
            <Calendar className="text-blue-500" size={20} />
            {range} Sales Volume
          </h3>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500">Period Total:</span>
            <span className="text-sm font-bold text-blue-400">Rs. {totalPeriodSales.toLocaleString()}</span>
          </div>
        </div>

        {salesData?.length === 0 || maxSales === 1 ? (
          <div className="flex flex-col items-center justify-center h-48 text-slate-600">
            <BarChart3 size={40} className="mb-3 opacity-30" />
            <p className="text-sm">No sales data for this period yet.</p>
          </div>
        ) : (
          <div className="flex-1 flex items-end justify-between gap-3 pt-8 pb-4 border-b border-slate-800 relative min-h-[220px]">
            {[0, 1, 2, 3, 4].map(i => (
              <div key={i} className="absolute left-0 right-0 h-[1px] bg-slate-800/60 pointer-events-none"
                style={{ bottom: `${(i / 4) * 100}%`, top: 'auto' }} />
            ))}

            {salesData.map((d, idx) => {
              const heightPercent = Math.max((d.sales / maxSales) * 100, d.sales > 0 ? 3 : 0);
              const share = totalPeriodSales > 0 ? ((d.sales / totalPeriodSales) * 100).toFixed(0) : 0;
              return (
                <div key={idx} className="flex flex-col items-center flex-1 gap-2 group relative z-10">
                  <div className="w-full flex items-end justify-center h-44">
                    <div
                      className="w-full max-w-[3rem] bg-gradient-to-t from-blue-700 to-blue-400 rounded-t-xl transition-all duration-700 ease-out group-hover:from-blue-500 group-hover:to-purple-400 cursor-pointer relative"
                      style={{ height: `${heightPercent}%`, minHeight: d.sales > 0 ? '6px' : '0' }}
                    >
                      <div className="absolute -top-12 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800 border border-slate-700 text-white text-xs font-bold py-1.5 px-2.5 rounded-lg shadow-xl whitespace-nowrap z-20">
                        Rs. {d.sales.toLocaleString()}
                        <span className="text-slate-400 font-normal"> ({share}%)</span>
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{d.day || d.date}</span>
                </div>
              );
            })}
          </div>
        )}

        {salesData?.length > 0 && maxSales > 1 && (
          <div className="flex justify-between mt-2 px-1">
            <span className="text-[10px] text-slate-600">0</span>
            <span className="text-[10px] text-slate-600">Rs. {Math.round(maxSales / 2).toLocaleString()}</span>
            <span className="text-[10px] text-slate-600">Rs. {maxSales.toLocaleString()}</span>
          </div>
        )}
      </GlassCard>
    </div>
  );
};

export default Reports;
