import { useEffect, useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, X } from 'lucide-react';

const CATEGORIES = [
  'Food',
  'Transport',
  'Shopping',
  'Health',
  'Utilities',
  'Entertainment',
  'Education',
  'Rent',
  'Salary',
  'Other'
];

const emptyForm = {
  title: '',
  amount: '',
  category: 'Food',
  description: '',
  expenseDate: new Date().toISOString().split('T')[0],
  type: 'EXPENSE'
};

export default function Expenses() {

  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [filterType, setFilterType] = useState('ALL');

  // FETCH EXPENSES
  const fetchExpenses = async () => {

    setLoading(true);

    try {

      const res = await api.get('/expenses');

      setExpenses(res.data);

    } catch (e) {

      console.error(e);

      toast.error('Failed to load expenses');

    } finally {

      setLoading(false);
    }
  };

  useEffect(() => {

    fetchExpenses();

  }, []);

  // SUBMIT FORM
  const handleSubmit = async (e) => {

    e.preventDefault();

    try {

      const payload = {
        ...form,
        amount: parseFloat(form.amount)
      };

      if (editId) {

        await api.put(`/expenses/${editId}`, payload);

        toast.success('Updated successfully');

      } else {

        await api.post('/expenses', payload);

        toast.success('Transaction added');
      }

      setShowModal(false);
      setForm(emptyForm);
      setEditId(null);

      fetchExpenses();

    } catch (e) {

      console.error(e);

      toast.error(
        e.response?.data?.message ||
        'Failed to save transaction'
      );
    }
  };

  // EDIT
  const handleEdit = (exp) => {

    setForm({
      title: exp.title,
      amount: exp.amount,
      category: exp.category,
      description: exp.description || '',
      expenseDate: exp.expenseDate,
      type: exp.type
    });

    setEditId(exp.id);

    setShowModal(true);
  };

  // DELETE
  const handleDelete = async (id) => {

    if (!window.confirm('Delete this transaction?')) return;

    try {

      await api.delete(`/expenses/${id}`);

      toast.success('Deleted successfully');

      fetchExpenses();

    } catch (e) {

      console.error(e);

      toast.error('Failed to delete');
    }
  };

  // FILTER
  const filteredExpenses =
    filterType === 'ALL'
      ? expenses
      : expenses.filter(exp => exp.type === filterType);

  return (

    <div className="p-8">

      {/* HEADER */}

      <div className="flex items-center justify-between mb-8">

        <div>

          <h1 className="text-2xl font-bold text-white">
            Transactions
          </h1>

          <p className="text-gray-400 mt-1">
            Manage your income and expenses
          </p>

        </div>

        <button
          onClick={() => {
            setForm(emptyForm);
            setEditId(null);
            setShowModal(true);
          }}
          className="btn-primary flex items-center gap-2"
        >

          <Plus size={18} />

          Add Transaction

        </button>

      </div>

      {/* FILTER BUTTONS */}

      <div className="flex gap-2 mb-6">

        {['ALL', 'INCOME', 'EXPENSE'].map(type => (

          <button
            key={type}
            onClick={() => setFilterType(type)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filterType === type
                ? 'bg-blue-600 text-white'
                : 'bg-dark-700 text-gray-400 hover:text-white'
              }`}
          >

            {type}

          </button>
        ))}

        <span className="ml-auto text-gray-500 text-sm self-center">

          {filteredExpenses.length} records

        </span>

      </div>

      {/* TABLE */}

      <div className="card overflow-x-auto">

        {loading ? (

          <div className="flex justify-center py-12">

            <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full" />

          </div>

        ) : filteredExpenses.length === 0 ? (

          <div className="text-center py-16">

            <p className="text-gray-500 text-lg">
              No transactions found
            </p>

            <p className="text-gray-600 text-sm mt-1">
              Click "Add Transaction" to get started
            </p>

          </div>

        ) : (

          <table className="w-full">

            <thead>

              <tr className="border-b border-dark-600">

                <th className="text-left text-gray-400 text-sm font-medium pb-4">
                  Title
                </th>

                <th className="text-left text-gray-400 text-sm font-medium pb-4">
                  Category
                </th>

                <th className="text-left text-gray-400 text-sm font-medium pb-4">
                  Date
                </th>

                <th className="text-left text-gray-400 text-sm font-medium pb-4">
                  Type
                </th>

                <th className="text-right text-gray-400 text-sm font-medium pb-4">
                  Amount
                </th>

                <th className="text-right text-gray-400 text-sm font-medium pb-4">
                  Actions
                </th>

              </tr>

            </thead>

            <tbody className="divide-y divide-dark-700">

              {filteredExpenses.map(exp => (

                <tr
                  key={exp.id}
                  className="hover:bg-dark-700/50 transition-colors"
                >

                  <td className="py-4 text-white font-medium">
                    {exp.title}
                  </td>

                  <td className="py-4">

                    <span className="bg-dark-700 text-gray-300 text-xs px-3 py-1 rounded-full">

                      {exp.category}

                    </span>

                  </td>

                  <td className="py-4 text-gray-400 text-sm">

                    {exp.expenseDate}

                  </td>

                  <td className="py-4">

                    <span
                      className={`text-xs px-3 py-1 rounded-full font-medium ${exp.type === 'INCOME'
                          ? 'bg-emerald-900/30 text-emerald-400'
                          : 'bg-red-900/30 text-red-400'
                        }`}
                    >

                      {exp.type}

                    </span>

                  </td>

                  <td
                    className={`py-4 text-right font-bold ${exp.type === 'INCOME'
                        ? 'text-emerald-400'
                        : 'text-red-400'
                      }`}
                  >

                    {exp.type === 'INCOME' ? '+' : '-'}₹
                    {Number(exp.amount).toLocaleString('en-IN')}

                  </td>

                  <td className="py-4 text-right">

                    <div className="flex items-center justify-end gap-2">

                      <button
                        onClick={() => handleEdit(exp)}
                        className="p-2 rounded-lg bg-dark-700 hover:bg-blue-600/20 text-gray-400 hover:text-blue-400 transition-colors"
                      >

                        <Pencil size={14} />

                      </button>

                      <button
                        onClick={() => handleDelete(exp.id)}
                        className="p-2 rounded-lg bg-dark-700 hover:bg-red-600/20 text-gray-400 hover:text-red-400 transition-colors"
                      >

                        <Trash2 size={14} />

                      </button>

                    </div>

                  </td>

                </tr>
              ))}

            </tbody>

          </table>
        )}

      </div>

      {/* MODAL */}

      {showModal && (

        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 px-4">

          <div className="bg-dark-800 border border-dark-600 rounded-2xl w-full max-w-md shadow-2xl">

            <div className="flex items-center justify-between p-6 border-b border-dark-700">

              <h2 className="text-white font-semibold text-lg">

                {editId ? 'Edit Transaction' : 'Add Transaction'}

              </h2>

              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-white"
              >

                <X size={20} />

              </button>

            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">

              <div className="grid grid-cols-2 gap-4">

                <div className="col-span-2">

                  <label className="block text-sm text-gray-400 mb-1.5">
                    Title
                  </label>

                  <input
                    className="input-field"
                    placeholder="e.g. Grocery shopping"
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                    required
                  />

                </div>

                <div>

                  <label className="block text-sm text-gray-400 mb-1.5">
                    Amount (₹)
                  </label>

                  <input
                    className="input-field"
                    type="number"
                    placeholder="0.00"
                    value={form.amount}
                    onChange={(e) =>
                      setForm({ ...form, amount: e.target.value })
                    }
                    required
                  />

                </div>

                <div>

                  <label className="block text-sm text-gray-400 mb-1.5">
                    Date
                  </label>

                  <input
                    className="input-field"
                    type="date"
                    value={form.expenseDate}
                    onChange={(e) =>
                      setForm({ ...form, expenseDate: e.target.value })
                    }
                    required
                  />

                </div>

                <div>

                  <label className="block text-sm text-gray-400 mb-1.5">
                    Category
                  </label>

                  <select
                    className="input-field"
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                  >

                    {CATEGORIES.map(c => (

                      <option key={c} value={c}>

                        {c}

                      </option>
                    ))}

                  </select>

                </div>

                <div>

                  <label className="block text-sm text-gray-400 mb-1.5">
                    Type
                  </label>

                  <select
                    className="input-field"
                    value={form.type}
                    onChange={(e) =>
                      setForm({ ...form, type: e.target.value })
                    }
                  >

                    <option value="EXPENSE">Expense</option>

                    <option value="INCOME">Income</option>

                  </select>

                </div>

                <div className="col-span-2">

                  <label className="block text-sm text-gray-400 mb-1.5">
                    Description
                  </label>

                  <input
                    className="input-field"
                    placeholder="Additional details"
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                  />

                </div>

              </div>

              <div className="flex gap-3 pt-2">

                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-dark-600 text-gray-400 hover:text-white"
                >

                  Cancel

                </button>

                <button type="submit" className="btn-primary flex-1">

                  {editId ? 'Update' : 'Add'} Transaction

                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  );
}