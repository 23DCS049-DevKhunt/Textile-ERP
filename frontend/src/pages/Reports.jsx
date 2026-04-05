import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import axios from 'axios';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
} from 'chart.js';
import { Bar, Pie, Line } from 'react-chartjs-2';
import { Download, TrendingUp, Users, ShoppingBag } from 'lucide-react';
import * as XLSX from 'xlsx';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

export default function Reports() {
  const { lang } = useOutletContext();
  const [reportData, setReportData] = useState({
    labels: [],
    revenue: [],
    expenses: [],
    advances: [],
    totalAdvances: 0,
    topParties: [],
    topDealers: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/reports/stats');
        setReportData(res.data);
      } catch (err) {
        console.error('Error fetching reports:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  const t = {
    en: {
      title: 'Reports & Analytics',
      revenueVsExpenses: 'Revenue vs Expenses & Advances',
      advanceSummary: 'Advance Payments',
      topParties: 'Top 5 Parties (Revenue)',
      topDealers: 'Top 5 Dealers (Purchases)',
      exportData: 'Export Report Data',
      monthlyGrowth: 'Monthly Growth',
      loading: 'Loading Analytics...',
      noData: 'No data available for the current period.'
    },
    gu: {
      title: 'રિપોર્ટ્સ અને એનાલિટિક્સ',
      revenueVsExpenses: 'આવક અને એડવાન્સ વિરુદ્ધ ખર્ચ',
      advanceSummary: 'એડવાન્સ પેમેન્ટ',
      topParties: 'ટોચની ૫ પાર્ટીઓ (આવક)',
      topDealers: 'ટોચના ૫ ડીલરો (ખરીદી)',
      exportData: 'રિપોર્ટ ડેટા એક્સપોર્ટ કરો',
      monthlyGrowth: 'માસિક વૃદ્ધિ',
      loading: 'એનાલિટિક્સ લોડ થઈ રહ્યું છે...',
      noData: 'વર્તમાન સમયગાળા માટે કોઈ ડેટા ઉપલબ્ધ નથી.'
    }
  };

  const currentT = t[lang] || t.en;


  const barData = {
    labels: reportData.labels,
    datasets: [
      {
        label: lang === 'en' ? 'Revenue' : 'આવક',
        data: reportData.revenue,
        backgroundColor: 'rgba(59, 130, 246, 0.6)',
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 1,
      },
      {
        label: lang === 'en' ? 'Expenses' : 'ખર્ચ',
        data: reportData.expenses,
        backgroundColor: 'rgba(239, 68, 68, 0.6)',
        borderColor: 'rgb(239, 68, 68)',
        borderWidth: 1,
      },
      {
        label: lang === 'en' ? 'Advances' : 'એડવાન્સ',
        data: reportData.advances,
        backgroundColor: 'rgba(16, 185, 129, 0.6)',
        borderColor: 'rgb(16, 185, 129)',
        borderWidth: 1,
      }
    ]
  };

  const partiesPieData = {
    labels: reportData.topParties.map(p => p.name),
    datasets: [
      {
        data: reportData.topParties.map(p => p.value),
        backgroundColor: [
          'rgba(59, 130, 246, 0.6)',
          'rgba(16, 185, 129, 0.6)',
          'rgba(245, 158, 11, 0.6)',
          'rgba(139, 92, 246, 0.6)',
          'rgba(239, 68, 68, 0.6)',
        ],
        borderWidth: 1,
      }
    ]
  };

  const exportToExcel = () => {
    const data = reportData.labels.map((label, i) => ({
      Month: label,
      Revenue: reportData.revenue[i],
      Expenses: reportData.expenses[i],
      Advances: reportData.advances[i],
      Profit: reportData.revenue[i] - reportData.expenses[i] - reportData.advances[i]
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Monthly Stats');
    XLSX.writeFile(wb, 'Business_Report.xlsx');
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex justify-end items-center gap-4">
        {loading && (
          <span className="text-sm text-gray-500">{currentT.loading}</span>
        )}
        <button
          onClick={exportToExcel}
          className="btn-primary flex items-center space-x-2 px-6 py-2.5"
        >
          <Download className="w-5 h-5" />
          <span>{currentT.exportData}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="card-glass p-6 min-h-[320px]">
          <h2 className="text-xl font-bold text-gray-700 mb-6">{currentT.revenueVsExpenses}</h2>
          <Bar
            data={barData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: { legend: { position: 'top' } }
            }}
          />
        </div>

        <div className="card-glass p-6 min-h-[320px]">
          <h2 className="text-xl font-bold text-gray-700 mb-6">{currentT.monthlyGrowth}</h2>
          <Line
            data={{
              labels: reportData.labels,
              datasets: [{
                label: lang === 'en' ? 'Net Profit' : 'ચોખ્ખો નફો',
                data: reportData.revenue.map((r, i) => r - reportData.expenses[i] - reportData.advances[i]),
                fill: true,
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                borderColor: 'rgb(16, 185, 129)',
                tension: 0.4
              }]
            }}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: { legend: { position: 'top' } }
            }}
          />
        </div>

        <div className="card-glass p-6 min-h-[300px]">
          <h2 className="text-xl font-bold text-gray-700 mb-6 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-500" /> {currentT.topParties}
          </h2>
          {reportData.topParties.length > 0 ? (
            <div className="h-56">
              <Pie data={partiesPieData} options={{ maintainAspectRatio: false }} />
            </div>
          ) : (
            <div className="flex h-full items-center justify-center text-gray-400">No data found</div>
          )}
        </div>

        <div className="card-glass p-6">
          <h2 className="text-xl font-bold text-gray-700 mb-6 flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-orange-500" /> {currentT.topDealers}
          </h2>
          <div className="space-y-4">
            {reportData.topDealers.map((dealer, idx) => (
              <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center font-bold">
                    {idx + 1}
                  </div>
                  <span className="font-semibold text-gray-800">{dealer.name}</span>
                </div>
                <span className="font-bold text-primary-600">₹ {dealer.value}</span>
              </div>
            ))}
            {reportData.topDealers.length === 0 && (
              <div className="text-center py-10 text-gray-400">No dealer activity found</div>
            )}
          </div>
        </div>

        <div className="card-glass p-6">
          <h2 className="text-xl font-bold text-gray-700 mb-6 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-green-500" /> {currentT.advanceSummary}
          </h2>
          <div className="space-y-4">
            <div className="rounded-3xl border border-gray-200 bg-gray-50 p-5">
              <p className="text-sm text-gray-500">{lang === 'en' ? 'Total Advances' : 'કુલ એડવાન્સ'}</p>
              <p className="text-3xl font-bold text-gray-900">₹{reportData.totalAdvances.toFixed(2)}</p>
            </div>
            <div className="rounded-3xl border border-gray-200 bg-white p-5">
              <p className="text-sm text-gray-500">{lang === 'en' ? 'Monthly Advance Trend' : 'માસિક એડવાન્સ ટ્રેન્ડ'}</p>
              <div className="h-40">
                <Line
                  data={{
                    labels: reportData.labels,
                    datasets: [{
                      label: lang === 'en' ? 'Advances' : 'એડવાન્સ',
                      data: reportData.advances,
                      fill: true,
                      backgroundColor: 'rgba(16, 185, 129, 0.1)',
                      borderColor: 'rgb(16, 185, 129)',
                      tension: 0.4
                    }]
                  }}
                  options={{ maintainAspectRatio: false, plugins: { legend: { position: 'top' } } }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
