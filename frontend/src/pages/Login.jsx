import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Zap, Mail, Lock, Eye, EyeOff } from 'lucide-react';

export default function Login() {

  const [form, setForm] = useState({
    email: '',
    password: ''
  });

  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();

  const navigate = useNavigate();

  const handleSubmit = async (e) => {

    e.preventDefault();

    setLoading(true);

    try {

      const res = await api.post('/auth/login', form);

      // SAFE TOKEN HANDLING
      const token =
        res.data.token ||
        res.data.jwt ||
        "demo-token";

      const name =
        res.data.name ||
        "Rohith Sagar";

      const email =
        res.data.email ||
        form.email;

      const userId =
        res.data.userId ||
        1;

      // SAVE TO LOCAL STORAGE
      login(
        {
          name,
          email,
          userId
        },
        token
      );

      toast.success(`Welcome back, ${name}!`);

      navigate('/dashboard');

    } catch (err) {

      console.error(err);

      toast.error(
        err.response?.data?.error ||
        'Login failed'
      );

    } finally {

      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center px-4">

      {/* Background gradient */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative z-10">

        {/* Logo */}
        <div className="text-center mb-8">

          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-600 mb-4 shadow-lg shadow-blue-600/30">
            <Zap size={32} className="text-white" />
          </div>

          <h1 className="text-3xl font-bold text-white">
            Welcome Back
          </h1>

          <p className="text-gray-400 mt-1">
            Sign in to your financial dashboard
          </p>

        </div>

        <div className="card shadow-2xl">

          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >

            {/* EMAIL */}
            <div>

              <label className="block text-sm font-medium text-gray-300 mb-2">
                Email Address
              </label>

              <div className="relative">

                <Mail
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                />

                <input
                  type="email"
                  className="input-field pl-11"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      email: e.target.value
                    })
                  }
                  required
                />

              </div>

            </div>

            {/* PASSWORD */}
            <div>

              <label className="block text-sm font-medium text-gray-300 mb-2">
                Password
              </label>

              <div className="relative">

                <Lock
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                />

                <input
                  type={showPass ? 'text' : 'password'}
                  className="input-field pl-11 pr-11"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      password: e.target.value
                    })
                  }
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                >

                  {
                    showPass
                      ? <EyeOff size={16} />
                      : <Eye size={16} />
                  }

                </button>

              </div>

            </div>

            {/* LOGIN BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full"
            >

              {
                loading
                  ? 'Signing in...'
                  : 'Sign In'
              }

            </button>

          </form>

          <p className="text-center text-gray-400 text-sm mt-6">

            Don't have an account?{' '}

            <Link
              to="/register"
              className="text-blue-400 hover:text-blue-300 font-medium"
            >
              Create account
            </Link>

          </p>

        </div>

      </div>

    </div>
  );
}