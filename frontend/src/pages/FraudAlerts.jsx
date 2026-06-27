import { useEffect, useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { ShieldAlert, ShieldCheck, AlertTriangle } from 'lucide-react';

export default function FraudAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/fraud-alerts');
      setAlerts(res.data);
    } catch (e) {
      toast.error('Failed to load alerts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAlerts(); }, []);

  const handleResolve = async (id) => {
    try {
      await api.put(`/fraud-alerts/${id}/resolve`);
      toast.success('Alert resolved');
      fetchAlerts();
    } catch (e) {
      toast.error('Failed to resolve');
    }
  };

  const unresolved = alerts.filter(a => !a.isResolved);
  const resolved = alerts.filter(a => a.isResolved);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Fraud Alerts</h1>
        <p className="text-gray-400 mt-1">Suspicious transaction monitoring</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-red-600/20 flex items-center justify-center">
            <ShieldAlert size={22} className="text-red-400" />
          </div>
          <div>
            <p className="text-gray-400 text-sm">Unresolved</p>
            <p className="text-white text-2xl font-bold">{unresolved.length}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-600/20 flex items-center justify-center">
            <ShieldCheck size={22} className="text-emerald-400" />
          </div>
          <div>
            <p className="text-gray-400 text-sm">Resolved</p>
            <p className="text-white text-2xl font-bold">{resolved.length}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-600/20 flex items-center justify-center">
            <AlertTriangle size={22} className="text-blue-400" />
          </div>
          <div>
            <p className="text-gray-400 text-sm">Total Alerts</p>
            <p className="text-white text-2xl font-bold">{alerts.length}</p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full" />
        </div>
      ) : alerts.length === 0 ? (
        <div className="card text-center py-16">
          <ShieldCheck size={48} className="text-emerald-400 mx-auto mb-4" />
          <p className="text-gray-300 text-lg font-medium">No fraud alerts!</p>
          <p className="text-gray-500 text-sm mt-1">All transactions look normal. Stay safe!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {alerts.map(alert => (
            <div key={alert.id}
              className={`card border-l-4 transition-all ${alert.isResolved ? 'border-l-emerald-500 opacity-60' : 'border-l-red-500'}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 ${alert.isResolved ? 'bg-emerald-900/30' : 'bg-red-900/30'}`}>
                    {alert.isResolved
                      ? <ShieldCheck size={18} className="text-emerald-400" />
                      : <ShieldAlert size={18} className="text-red-400" />}
                  </div>
                  <div className="flex-1">
                    <p className="text-white font-medium">{alert.alertMessage}</p>
                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-red-400 font-bold">₹{Number(alert.amount).toLocaleString('en-IN')}</span>
                      <span className="text-gray-500 text-sm">
                        {new Date(alert.createdAt).toLocaleString('en-IN')}
                      </span>
                      {alert.isResolved && (
                        <span className="bg-emerald-900/30 text-emerald-400 text-xs px-2 py-0.5 rounded-full">Resolved</span>
                      )}
                    </div>
                  </div>
                </div>
                {!alert.isResolved && (
                  <button onClick={() => handleResolve(alert.id)}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium transition-colors flex-shrink-0">
                    Mark Resolved
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
