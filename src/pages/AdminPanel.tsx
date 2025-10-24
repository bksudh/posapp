import { useState, useEffect } from 'react';
import { Save, Lock } from 'lucide-react';
import { supabase } from '../lib/supabase';

export const AdminPanel = () => {
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const ADMIN_PASSWORD = 'sakash2024';

  useEffect(() => {
    if (isAuthenticated) {
      fetchCurrentUrl();
    }
  }, [isAuthenticated]);

  const fetchCurrentUrl = async () => {
    const { data } = await supabase
      .from('settings')
      .select('youtube_url')
      .limit(1)
      .maybeSingle();

    if (data) {
      setYoutubeUrl(data.youtube_url || '');
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
      setMessage('');
    } else {
      setMessage('Incorrect password');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const { data: existing } = await supabase
        .from('settings')
        .select('id')
        .limit(1)
        .maybeSingle();

      if (existing) {
        const { error } = await supabase
          .from('settings')
          .update({ youtube_url: youtubeUrl, updated_at: new Date().toISOString() })
          .eq('id', existing.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('settings')
          .insert({ youtube_url: youtubeUrl });

        if (error) throw error;
      }

      setMessage('YouTube URL updated successfully!');
    } catch (error) {
      setMessage('Error updating URL. Please try again.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-purple-500/20 max-w-md w-full">
          <div className="flex items-center gap-3 mb-6">
            <Lock className="w-8 h-8 text-purple-400" />
            <h1 className="text-3xl font-bold text-white">Admin Login</h1>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-purple-300 mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-white/5 border border-purple-500/30 rounded-lg text-white focus:outline-none focus:border-purple-500 transition-colors"
                placeholder="Enter admin password"
              />
            </div>

            {message && (
              <p className="text-red-400 text-sm">{message}</p>
            )}

            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg font-semibold hover:shadow-lg hover:shadow-purple-500/50 transition-all duration-300"
            >
              Login
            </button>
          </form>

          <a
            href="/"
            className="block text-center mt-4 text-purple-300 hover:text-purple-200 transition-colors"
          >
            Back to Dashboard
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-4 md:p-8">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-purple-500/20">
          <h1 className="text-4xl font-bold text-white mb-8">Admin Panel</h1>

          <form onSubmit={handleSave} className="space-y-6">
            <div>
              <label className="block text-purple-300 mb-2 text-lg font-semibold">
                YouTube Live Video URL
              </label>
              <input
                type="text"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                className="w-full px-4 py-3 bg-white/5 border border-purple-500/30 rounded-lg text-white focus:outline-none focus:border-purple-500 transition-colors"
                placeholder="https://www.youtube.com/embed/VIDEO_ID"
                required
              />
              <p className="text-purple-400 text-sm mt-2">
                Use the embed URL format: https://www.youtube.com/embed/VIDEO_ID
              </p>
            </div>

            {message && (
              <div className={`p-4 rounded-lg ${
                message.includes('success')
                  ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                  : 'bg-red-500/20 text-red-300 border border-red-500/30'
              }`}>
                {message}
              </div>
            )}

            <div className="flex gap-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg font-semibold hover:shadow-lg hover:shadow-green-500/50 transition-all duration-300 disabled:opacity-50"
              >
                <Save className="w-5 h-5" />
                {loading ? 'Saving...' : 'Save Changes'}
              </button>

              <a
                href="/"
                className="flex-1 flex items-center justify-center py-3 bg-white/10 text-white rounded-lg font-semibold hover:bg-white/20 transition-all duration-300 border border-purple-500/30"
              >
                Back to Dashboard
              </a>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
