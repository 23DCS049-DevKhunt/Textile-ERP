import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { IndianRupee, Clock, FileText, Users } from 'lucide-react';
import axios from 'axios';

export default function Dashboard() {
  const [data, setData] = useState({
    totalRevenue: 0,
    pendingPayments: 0,
    recentChallansCount: 0,
    totalParties: 0,
    monthlyRevenue: []
  });
  const [recentChallans, setRecentChallans] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const statsRes = await axios.get('http://localhost:5000/api/dashboard');
        setData(statsRes.data);
        
        const challansRes = await axios.get('http://localhost:5000/api/challans');
        setRecentChallans(challansRes.data.slice(0, 5));
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, []);

  const stats = [
    { title: 'Total Revenue', value: `₹ ${data.totalRevenue}`, icon: IndianRupee, color: 'bg-green-100 text-green-600' },
    { title: 'Pending Payments', value: `₹ ${data.pendingPayments}`, icon: Clock, color: 'bg-orange-100 text-orange-600' },
    { title: 'Recent Challans', value: data.recentChallansCount, icon: FileText, color: 'bg-blue-100 text-blue-600' },
    { title: 'Total Parties', value: data.totalParties, icon: Users, color: 'bg-purple-100 text-purple-600' },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Dashboard Overview</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            key={idx} 
            className="card-glass p-6 hover:shadow-2xl transition-all"
          >
            <div className="flex items-center space-x-4">
              <div className={`p-4 rounded-2xl ${stat.color}`}>
                <stat.icon className="w-8 h-8" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Monthly Revenue Chart */}
      <div className="mt-8">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Monthly Revenue Trend</h2>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          {data.monthlyRevenue.length > 0 ? (
            <div className="flex items-end space-x-4 h-64">
              {data.monthlyRevenue.map((month, idx) => {
                const maxRevenue = Math.max(...data.monthlyRevenue.map(m => m.revenue));
                const height = maxRevenue > 0 ? (month.revenue / maxRevenue) * 100 : 0;
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center">
                    <div className="w-full bg-gray-200 rounded-t h-48 relative mb-2">
                      <motion.div 
                        initial={{ height: 0 }}
                        animate={{ height: `${height}%` }}
                        transition={{ delay: idx * 0.1, duration: 0.5 }}
                        className="bg-gradient-to-t from-primary-600 to-primary-400 rounded-t w-full absolute bottom-0"
                      />
                    </div>
                    <div className="text-center">
                      <p className="text-xs font-medium text-gray-600">{month.month}</p>
                      <p className="text-sm font-bold text-gray-800">₹{month.revenue.toLocaleString()}</p>
                      <p className="text-xs text-gray-500">{month.count} challans</p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No revenue data available yet</p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-10">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Recent Challans</h2>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-sm font-semibold text-gray-600 uppercase tracking-wider">
                <th className="p-4">Challan No</th>
                <th className="p-4">Party Name</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentChallans.map((ch, idx) => (
                <tr key={idx} className="border-b border-gray-50 hover:bg-gray-50/50 transition">
                  <td className="p-4 font-medium text-primary-600">{ch.challanNumber}</td>
                  <td className="p-4 text-gray-800">{ch.party?.name || 'Unknown'}</td>
                  <td className="p-4 font-semibold text-gray-700">₹ {ch.total}</td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      ch.paymentStatus === 'Paid' ? 'bg-green-100 text-green-700' :
                      ch.paymentStatus === 'Pending' ? 'bg-orange-100 text-orange-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {ch.paymentStatus}
                    </span>
                  </td>
                </tr>
              ))}
              {recentChallans.length === 0 && (
                <tr>
                  <td colSpan="4" className="p-6 text-center text-gray-500">No recent challans found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
