import { useEffect, useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Plus, Trash2, X } from 'lucide-react';

const CATEGORIES = [
  'Food',
  'Transport',
  'Shopping',
  'Health',
  'Utilities',
  'Entertainment',
  'Education',
  'Rent',
  'Other'
];

export default function Budget() {

  const now = new Date();

  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);

  const [selectedMonth, setSelectedMonth] =
    useState(now.getMonth() + 1);

  const [selectedYear, setSelectedYear] =
    useState(now.getFullYear());

  const initialForm = {
    category: 'Food',
    monthlyLimit: '',
    month: now.getMonth() + 1,
    year: now.getFullYear()
  };

  const [form, setForm] = useState(initialForm);

  const months = [
    'Jan', 'Feb', 'Mar', 'Apr',
    'May', 'Jun', 'Jul', 'Aug',
    'Sep', 'Oct', 'Nov', 'Dec'
  ];

  // FETCH BUDGETS
  const fetchBudgets = async () => {

    try {

      setLoading(true);

      const res = await api.get(
        `/budgets?month=${selectedMonth}&year=${selectedYear}`
      );

      setBudgets(res.data || []);

    } catch (err) {

      console.error(err);

      toast.error(
        err.response?.data?.error ||
        'Failed to load budgets'
      );

    } finally {

      setLoading(false);
    }
  };

  useEffect(() => {

    fetchBudgets();

  }, [selectedMonth, selectedYear]);

  // SAVE BUDGET
  const handleSubmit = async (e) => {

    e.preventDefault();

    try {

      const payload = {
        category: form.category,
        monthlyLimit: Number(form.monthlyLimit),
        month: Number(form.month),
        year: Number(form.year)
      };

      // SAVE BUDGET
      await api.post('/budgets', payload);

      // FETCH UPDATED BUDGETS IMMEDIATELY
      const updatedBudgets = await api.get(
        `/budgets?month=${selectedMonth}&year=${selectedYear}`
      );

      // UPDATE UI INSTANTLY
      setBudgets(updatedBudgets.data || []);

      toast.success('Budget saved successfully');

      // CLOSE MODAL
      setShowModal(false);

      // RESET FORM
      setForm(initialForm);

    } catch (err) {

      console.error(err);

      toast.error(
        err.response?.data?.error ||
        'Failed to save budget'
      );
    }
  };

  // DELETE BUDGET
  const handleDelete = async (id) => {

    if (!window.confirm('Delete this budget?')) return;

    try {

      await api.delete(`/budgets/${id}`);

      // REFRESH UI
      const updatedBudgets = await api.get(
        `/budgets?month=${selectedMonth}&year=${selectedYear}`
      );

      setBudgets(updatedBudgets.data || []);

      toast.success('Budget deleted');

    } catch (err) {

      console.error(err);

      toast.error(
        err.response?.data?.error ||
        'Failed to delete budget'
      );
    }
  };

  // PROGRESS BAR COLOR
  const getBarColor = (pct) => {

    if (pct >= 100) return 'bg-red-500';

    if (pct >= 80) return 'bg-yellow-500';

    return 'bg-emerald-500';
  };

  return (

    <div className="p-8">

      {/* HEADER */}
      <div className="flex items-center justify-between mb-8">

        <div>
          <h1 className="text-2xl font-bold text-white">
            Budget Planner
          </h1>

          <p className="text-gray-400 mt-1">
            Set and track your monthly budgets
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={18} />
          Set Budget
        </button>
      </div>

      {/* MONTH SELECTOR */}
      <div className="flex gap-3 mb-6 flex-wrap">

        {months.map((m, i) => (

          <button
            key={m}
            onClick={() => setSelectedMonth(i + 1)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all
            ${selectedMonth === i + 1
                ? 'bg-blue-600 text-white'
                : 'bg-dark-700 text-gray-400 hover:text-white'
              }`}
          >
            {m}
          </button>
        ))}
      </div>

      {/* LOADING */}
      {loading ? (

        <div className="flex justify-center py-16">

          <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full" />

        </div>

      ) : budgets.length === 0 ? (

        <div className="card text-center py-16">

          <p className="text-gray-500 text-lg">
            No budgets set for {months[selectedMonth - 1]} {selectedYear}
          </p>

          <p className="text-gray-600 text-sm mt-1">
            Click "Set Budget" to add one
          </p>

        </div>

      ) : (

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">

          {budgets.map((b) => {

            const pct =
              Math.min(Number(b.percentage || 0), 100);

            return (

              <div
                key={b.id}
                className="card hover:border-blue-500/20 transition-all"
              >

                <div className="flex items-center justify-between mb-4">

                  <div>

                    <h3 className="text-white font-semibold">
                      {b.category}
                    </h3>

                    <p className="text-gray-500 text-xs mt-0.5">
                      {months[selectedMonth - 1]} {selectedYear}
                    </p>

                  </div>

                  <button
                    onClick={() => handleDelete(b.id)}
                    className="p-2 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-900/20 transition-colors"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                <div className="space-y-2 mb-4">

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Spent</span>

                    <span className="text-white font-medium">
                      ₹{Number(b.spent || 0).toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Budget</span>

                    <span className="text-white font-medium">
                      ₹{Number(b.limit || 0).toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">

                    <span className="text-gray-400">
                      Remaining
                    </span>

                    <span
                      className={`font-bold ${b.remaining < 0
                          ? 'text-red-400'
                          : 'text-emerald-400'
                        }`}
                    >
                      ₹{Number(Math.abs(b.remaining || 0))
                        .toLocaleString('en-IN')}

                      {b.remaining < 0 ? ' over' : ' left'}
                    </span>
                  </div>
                </div>

                {/* PROGRESS BAR */}
                <div className="w-full bg-dark-700 rounded-full h-2.5 overflow-hidden">

                  <div
                    className={`h-2.5 rounded-full transition-all duration-700 ${getBarColor(pct)}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <p className="text-right text-xs text-gray-500 mt-1">
                  {pct.toFixed(0)}% used
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL */}
      {showModal && (

        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 px-4">

          <div className="bg-dark-800 border border-dark-600 rounded-2xl w-full max-w-md shadow-2xl">

            <div className="flex items-center justify-between p-6 border-b border-dark-700">

              <h2 className="text-white font-semibold text-lg">
                Set Monthly Budget
              </h2>

              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="p-6 space-y-4"
            >

              <div>

                <label className="block text-sm text-gray-400 mb-1.5">
                  Category
                </label>

                <select
                  className="input-field"
                  value={form.category}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      category: e.target.value
                    })
                  }
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>

                <label className="block text-sm text-gray-400 mb-1.5">
                  Monthly Limit (₹)
                </label>

                <input
                  className="input-field"
                  type="number"
                  placeholder="0.00"
                  value={form.monthlyLimit}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      monthlyLimit: e.target.value
                    })
                  }
                  required
                  min="1"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">

                <div>

                  <label className="block text-sm text-gray-400 mb-1.5">
                    Month
                  </label>

                  <select
                    className="input-field"
                    value={form.month}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        month: Number(e.target.value)
                      })
                    }
                  >
                    {months.map((m, i) => (
                      <option key={m} value={i + 1}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div>

                  <label className="block text-sm text-gray-400 mb-1.5">
                    Year
                  </label>

                  <input
                    className="input-field"
                    type="number"
                    value={form.year}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        year: Number(e.target.value)
                      })
                    }
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">

                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-dark-600 text-gray-400 hover:text-white transition-all text-sm font-medium"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="btn-primary flex-1"
                >
                  Save Budget
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}