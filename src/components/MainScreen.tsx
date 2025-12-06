import { useEffect, useState } from 'react';
import { supabase, QueueState } from '../lib/supabase';

interface MainScreenProps {
  onAdminClick: () => void;
}

export default function MainScreen({ onAdminClick }: MainScreenProps) {
  const [queueState, setQueueState] = useState<QueueState | null>(null);

  useEffect(() => {
    fetchQueueState();

    const channel = supabase
      .channel('token_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'token' },
        () => {
          fetchQueueState();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchQueueState = async () => {
    const { data, error } = await supabase
      .from('token')
      .select('*')
      //.order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error('Error fetching queue state:', error);
    } else if (data) {
      setQueueState(data);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="bg-white/70 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-blue-100">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-300"></div>
              <div className="w-3 h-3 rounded-full bg-blue-400"></div>
              <div className="w-3 h-3 rounded-full bg-blue-500"></div>
            </div>
            <h1 className="text-2xl font-light tracking-wider text-slate-700">MEDIQUEUE</h1>
            <button
              onClick={onAdminClick}
              className="text-xs text-slate-400 hover:text-slate-600 transition-colors duration-200 font-light"
            >
              Admin
            </button>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-10 border border-slate-100">
            <div className="text-center mb-8">
              <h2 className="text-lg font-light text-slate-600 mb-4">Current token</h2>
              <div className="text-9xl font-light text-blue-500 tracking-tight">
                {queueState?.current_token || '—'}
              </div>
            </div>

            <div className="text-center pt-8 border-t border-slate-100">
              <h3 className="text-lg font-light text-slate-600 mb-4">Next token</h3>
              <div className="text-5xl font-light text-blue-300 tracking-tight">
                {queueState?.next_token || '—'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
