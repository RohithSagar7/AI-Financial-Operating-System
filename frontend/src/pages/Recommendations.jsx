import { useEffect, useState } from 'react';
import api from '../api/axios';
import { Brain, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Recommendations() {

  const [aiResponse, setAiResponse] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchAIRecommendations = async () => {

    setLoading(true);

    try {

      const res = await api.get('/ai/recommendations');

      const content =
        res.data?.choices?.[0]?.message?.content ||
        'No AI recommendations available';

      setAiResponse(content);

    } catch (e) {

      toast.error('Failed to load AI recommendations');

      setAiResponse(
        'Unable to fetch AI insights at the moment.'
      );

    } finally {

      setLoading(false);
    }
  };

  useEffect(() => {

    fetchAIRecommendations();

  }, []);

  return (

    <div className="p-8">

      <div className="flex items-center justify-between mb-8">

        <div>

          <h1 className="text-2xl font-bold text-white">
            AI Insights
          </h1>

          <p className="text-gray-400 mt-1">
            Smart recommendations powered by Groq AI
          </p>

        </div>

        <button
          onClick={fetchAIRecommendations}
          className="btn-primary flex items-center gap-2"
        >

          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />

          Refresh

        </button>

      </div>

      {/* Header Card */}

      <div className="card mb-6 bg-gradient-to-r from-blue-900/30 to-purple-900/30 border-blue-800/30">

        <div className="flex items-center gap-4">

          <div className="w-14 h-14 rounded-2xl bg-blue-600/30 flex items-center justify-center">

            <Brain size={28} className="text-blue-400" />

          </div>

          <div>

            <h2 className="text-white font-semibold text-lg">
              AI Financial Advisor
            </h2>

            <p className="text-gray-400 text-sm">
              Personalized AI-generated financial insights
            </p>

          </div>

        </div>

      </div>

      {/* AI Response */}

      <div className="card border-l-4 border-l-blue-500 bg-blue-900/10">

        {loading ? (

          <div className="flex justify-center py-16">

            <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full" />

          </div>

        ) : (

          <div className="text-gray-200 whitespace-pre-wrap leading-8 text-base">

            {aiResponse}

          </div>

        )}

      </div>

      {/* Static Financial Tips */}

      <div className="card mt-8 bg-dark-700/50 border-dashed">

        <h3 className="text-gray-300 font-medium mb-3">
          💡 General Financial Tips
        </h3>

        <ul className="space-y-2 text-gray-400 text-sm">

          <li>
            • Follow the <strong className="text-white">50/30/20 rule</strong>:
            50% needs, 30% wants, 20% savings
          </li>

          <li>
            • Build an emergency fund of
            <strong className="text-white"> 3–6 months </strong>
            of expenses
          </li>

          <li>
            • Track every expense — small ones add up!
          </li>

          <li>
            • Review subscriptions monthly and cut unused ones
          </li>

          <li>
            • Invest early — compounding works best over time
          </li>

        </ul>

      </div>

    </div>
  );
}