import { useEffect, useState } from 'react';
import { supabase, QueueState } from '../lib/supabase';
import { ArrowLeft } from 'lucide-react';
import TokenDisplay from './TokenDisplay';

interface AdminScreenProps {
  onBackClick: () => void;
}

export default function AdminScreen({ onBackClick }: AdminScreenProps) {
  const [queueState, setQueueState] = useState<QueueState | null>(null);
  const [isAdvancing, setIsAdvancing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchQueueState();

    const channel = supabase
      .channel('admin_token_changes')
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

  const advanceNextToken = async () => {
    if (!queueState) return;
setIsAdvancing(true);

try {
  console.log('Advancing token — queueState:', queueState);

  // basic guards
  if (!queueState || (queueState.id === undefined || queueState.id === null)) {
    console.error('queueState.id is missing:', queueState);
    setError('Internal: missing queue id');
    setIsAdvancing(false);
    return;
  }

  console.log('queueState.id type:', typeof queueState.id, 'value:', queueState.id);

  // Perform update and return the updated row so we can inspect it
  const { data, error } = await supabase
    .from('token')             // confirm this is the right table name
    .update({
      current_token: newCurrentToken,
      next_token: newNextToken,
      // updated_at: new Date().toISOString()
    })
    .eq('id', queueState.id)
    .select()
    .single(); // uses .single() to get a single object back (helpful for debugging)

  console.log('Supabase update result:', { data, error });

  if (error) {
    // Show full error for debugging (not just truthy)
    console.error('Error advancing token (full):', error);
    setError(`Failed to advance token: ${error.message || JSON.stringify(error)}`);
  } else {
    // Success — data should be the updated row
    console.log('Token advanced, returned row:', data);
    await fetchQueueState();
  }
} catch (err) {
  console.error('Unexpected exception while advancing token:', err);
  setError('Unexpected error while advancing token');
} finally {
  setIsAdvancing(false);
};

  const updateCurrentToken = async (value: number) => {
    if (!queueState) return;

    const { error: updateError } = await supabase
      .from('token')
      .update({
        current_token: value,
        next_token: value + 1,
        updated_at: new Date().toISOString()
      })
      .eq('id', queueState.id);

    if (updateError) {
      console.error('Error updating current token:', updateError);
      throw new Error('Failed to update current token');
    } else {
      await fetchQueueState();
    }
  };

  const updateNextToken = async (value: number) => {
    if (!queueState) return;

    const { error: updateError } = await supabase
      .from('token')
      .update({
        next_token: value,
        //updated_at: new Date().toISOString()
      })
      .eq('id', queueState.id);

    if (updateError) {
      console.error('Error updating next token:', updateError);
      throw new Error('Failed to update next token');
    } else {
      await fetchQueueState();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="bg-white/70 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-blue-100">
          <div className="flex items-center justify-between mb-8">
            <button
              onClick={onBackClick}
              className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 transition-colors duration-200"
            >
              <ArrowLeft size={18} />
              <span className="font-light">Back</span>
            </button>
            <h1 className="text-2xl font-light tracking-wider text-slate-700">MEDIQUEUE</h1>
            <div className="text-sm text-slate-700 font-light">Admin</div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-8 border border-slate-100 space-y-8">
            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm font-light">
                {error}
              </div>
            )}

            <div>
              <div className="mb-4">
                <p className="text-lg font-light text-slate-600 mb-4">Current token</p>
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div className="text-5xl font-light text-slate-700">{queueState?.current_token || '—'}</div>
                  <button
                    onClick={advanceNextToken}
                    disabled={isAdvancing || !queueState}
                    className="px-8 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-light text-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg active:scale-95"
                  >
                    {isAdvancing ? 'Advancing...' : 'Next Token'}
                  </button>
                </div>
              </div>
              <TokenDisplay
                label="Set custom current token"
                value={queueState?.current_token || 0}
                onCustomValueSubmit={updateCurrentToken}
                isLoading={isAdvancing}
              />
            </div>

            <div className="pt-6 border-t border-slate-100">
              <TokenDisplay
                label="Next token (auto-calculated)"
                value={queueState?.next_token || 0}
                onCustomValueSubmit={updateNextToken}
                isLoading={isAdvancing}
              />
              <p className="text-xs font-light text-slate-400 mt-3">
                Automatically set to current token + 1
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
