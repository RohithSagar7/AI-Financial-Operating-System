import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { TrendingUp, TrendingDown, Wallet, PiggyBank, ArrowUpRight, ArrowDownRight } from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, color, sub }) => (
  <div className="card flex items-center gap-4 hover:border-blue-500/30 transition-colors">
    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 ${color}`}>
      <Icon size={24} className="text-white" />
    </div>
    <div>
      <p className="text-gray-400 text-sm">{title}</p>
      <p className="text-white text-2xl font-bold">₹{Number(value || 0).toLocaleString('en-IN')}</p>
      {sub && <p className="text-xs text-gray-500 mt-0.5">{sub}</p>}
    </div>
  </div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-dark-700 border border-dark-600 rounded-xl p-3 text-sm shadow-xl">
        <p className="text-gray-400 mb-2 font-medium">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }}>
            {p.name}: ₹{Number(p.value).toLocaleString('en-IN')}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [recent, setRecent] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [s, r, c] = await Promise.all([
          api.get('/dashboard/summary'),
          api.get('/dashboard/recent-transactions'),
          api.get('/dashboard/monthly-chart'),
        ]);
        setSummary(s.data);
        setRecent(r.data);
        setChartData(c.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Good day, {user?.name?.split(' ')[0]} 👋</h1>
        <p className="text-gray-400 mt-1">Here's your financial overview</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        <StatCard title="Total Balance" value={summary?.totalBalance} icon={Wallet}
          color="bg-blue-600" sub="Income - Expenses" />
        <StatCard title="Total Income" value={summary?.totalIncome} icon={TrendingUp}
          color="bg-emerald-600" sub="All time" />
        <StatCard title="Total Expenses" value={summary?.totalExpenses} icon={TrendingDown}
          color="bg-red-600" sub="All time" />
        <StatCard title="Savings" value={summary?.totalSavings} icon={PiggyBank}
          color="bg-purple-600" sub="Accumulated" />
      </div>

      {/* Chart + Recent Transactions */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="card xl:col-span-2">
          <h2 className="text-white font-semibold text-lg mb-6">Monthly Overview</h2>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="month" stroke="#6b7280" tick={{ fontSize: 12 }} />
              <YAxis stroke="#6b7280" tick={{ fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Area type="monotone" dataKey="income" name="Income" stroke="#10b981"
                strokeWidth={2} fill="url(#incomeGrad)" />
              <Area type="monotone" dataKey="expense" name="Expense" stroke="#ef4444"
                strokeWidth={2} fill="url(#expenseGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Transactions */}
        <div className="card">
          <h2 className="text-white font-semibold text-lg mb-4">Recent Transactions</h2>
          {recent.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-8">No transactions yet</p>
          ) : (
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {recent.map(tx => (
                <div key={tx.id} className="flex items-center justify-between py-2 border-b border-dark-700 last:border-0">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${tx.type === 'INCOME' ? 'bg-emerald-900/40' : 'bg-red-900/40'}`}>
                      {tx.type === 'INCOME'
                        ? <ArrowUpRight size={16} className="text-emerald-400" />
                        : <ArrowDownRight size={16} className="text-red-400" />}
                    </div>
                    <div>
                      <p className="text-white text-sm font-medium truncate max-w-[110px]">{tx.title}</p>
                      <p className="text-gray-500 text-xs">{tx.category}</p>
                    </div>
                  </div>
                  <span className={`text-sm font-semibold ${tx.type === 'INCOME' ? 'text-emerald-400' : 'text-red-400'}`}>
                    {tx.type === 'INCOME' ? '+' : '-'}₹{Number(tx.amount).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
