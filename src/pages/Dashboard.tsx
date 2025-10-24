import { useState, useEffect } from 'react';
import { Globe2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useGeolocation } from '../hooks/useGeolocation';
import { useSessionCleanup } from '../hooks/useSessionCleanup';
import { YouTubeEmbed } from '../components/YouTubeEmbed';
import { MeditationControls } from '../components/MeditationControls';
import { MeditationGlobe } from '../components/MeditationGlobe';
import { ActiveMeditatorsList } from '../components/ActiveMeditatorsList';
import { TodayStats } from '../components/TodayStats';
import { InspirationalQuotes } from '../components/InspirationalQuotes';

interface MeditationSession {
  id: string;
  name: string | null;
  location: string | null;
  latitude: number | null;
  longitude: number | null;
  start_time: string | null;
  duration_seconds: number | null;
}

export const Dashboard = () => {
  const [meditators, setMeditators] = useState<MeditationSession[]>([]);
  const [isActive, setIsActive] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [userName, setUserName] = useState('');
  const [showNamePrompt, setShowNamePrompt] = useState(false);
  const [todayTotal, setTodayTotal] = useState(0);

  const { location, loading: locationLoading } = useGeolocation();

  useEffect(() => {
    fetchActiveMeditators();
    fetchTodayTotal();

    const channel = supabase
      .channel('meditation-sessions-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'meditation_sessions' },
        () => {
          fetchActiveMeditators();
          fetchTodayTotal();
        }
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, []);

  const fetchActiveMeditators = async () => {
    const { data, error } = await supabase
      .from('meditation_sessions')
      .select('*')
      .eq('is_active', true)
      .order('start_time', { ascending: false });

    if (!error && data) {
      setMeditators(data);
    }
  };

  const fetchTodayTotal = async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const { data, error } = await supabase
      .from('meditation_sessions')
      .select('duration_seconds')
      .gte('start_time', today.toISOString());

    if (!error && data) {
      const totalSeconds = data.reduce((sum, session) => sum + (session.duration_seconds || 0), 0);
      setTodayTotal(totalSeconds / 60);
    }
  };

  const handleStartMeditation = () => {
    if (!location) return;
    setShowNamePrompt(true);
  };

  const startMeditationSession = async () => {
    if (!location) return;

    const { data, error } = await supabase
      .from('meditation_sessions')
      .insert({
        name: userName || 'Anonymous',
        location: `${location.city}, ${location.country}`,
        latitude: location.latitude,
        longitude: location.longitude,
        start_time: new Date().toISOString(),
        is_active: true,
      })
      .select()
      .single();

    if (!error && data) {
      setCurrentSessionId(data.id);
      setIsActive(true);
      setStartTime(new Date());
      setShowNamePrompt(false);
    }
  };

  const handleStopMeditation = async () => {
    if (!currentSessionId) return;

    const endTime = new Date();
    const duration = startTime
      ? Math.floor((endTime.getTime() - startTime.getTime()) / 1000)
      : 0;

    const { error } = await supabase
      .from('meditation_sessions')
      .update({
        end_time: endTime.toISOString(),
        duration_seconds: duration,
        is_active: false,
      })
      .eq('id', currentSessionId);

    if (!error) {
      setIsActive(false);
      setCurrentSessionId(null);
      setStartTime(null);
    }
  };

  useSessionCleanup({
    sessionId: currentSessionId,
    startTime: startTime,
    isActive: isActive,
    onStop: handleStopMeditation,
  });

  const activeMeditators = meditators.filter(m =>
    m.latitude !== null &&
    m.longitude !== null &&
    m.start_time !== null
  ).map(m => ({
    id: m.id,
    name: m.name || 'Anonymous',
    location: m.location || 'Unknown',
    latitude: m.latitude!,
    longitude: m.longitude!,
    start_time: m.start_time!,
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Globe2 className="w-12 h-12 text-purple-400 animate-pulse" />
            <h1 className="text-4xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400">
              Power of Sakash
            </h1>
          </div>
          <p className="text-xl md:text-2xl text-purple-300 font-light">
            Global Live Meditation
          </p>
          <div className="mt-4 inline-flex items-center gap-2 px-6 py-3 bg-green-500/20 rounded-full border border-green-500/30">
            <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" />
            <span className="text-green-300 font-semibold text-lg">
              {activeMeditators.length} Meditators Live Worldwide
            </span>
          </div>
        </header>

        <div className="max-w-6xl mx-auto mb-8">
          <YouTubeEmbed isPlaying={isActive} />
        </div>

        <div className="max-w-6xl mx-auto mb-8">
          <MeditationControls
            isActive={isActive}
            startTime={startTime}
            onStart={handleStartMeditation}
            onStop={handleStopMeditation}
            disabled={locationLoading || !location}
          />
        </div>

        {locationLoading && (
          <div className="text-center text-purple-300 mb-8">
            Detecting your location...
          </div>
        )}

        <div className="max-w-6xl mx-auto mb-8">
          <InspirationalQuotes />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-7xl mx-auto mb-8">
          <div className="lg:col-span-2">
            <div className="bg-gradient-to-br from-purple-900/40 to-blue-900/40 backdrop-blur-lg rounded-2xl p-6 shadow-2xl border border-purple-500/20">
              <h2 className="text-2xl font-bold mb-4 text-center">Global Meditation Map</h2>
              <MeditationGlobe meditators={activeMeditators} />
            </div>
          </div>

          <div className="space-y-6">
            <ActiveMeditatorsList meditators={activeMeditators} />
            <TodayStats totalMinutes={todayTotal} />
          </div>
        </div>

        <footer className="text-center text-purple-400 text-sm mt-12 pb-4">
          <p>Your location and duration are used only for live meditation tracking.</p>
          <a
            href="/admin"
            className="text-purple-300 hover:text-purple-200 transition-colors mt-2 inline-block"
          >
            Admin
          </a>
        </footer>
      </div>

      {showNamePrompt && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-gradient-to-br from-purple-900 to-blue-900 rounded-2xl p-8 max-w-md w-full shadow-2xl border border-purple-500/30">
            <h3 className="text-2xl font-bold mb-4">Join the Global Meditation</h3>
            <p className="text-purple-300 mb-6">
              Enter your name to appear on the map (optional)
            </p>
            <input
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="Your name (or leave blank for Anonymous)"
              className="w-full px-4 py-3 bg-white/10 border border-purple-500/30 rounded-lg text-white placeholder-purple-400 focus:outline-none focus:border-purple-500 transition-colors mb-6"
              onKeyPress={(e) => e.key === 'Enter' && startMeditationSession()}
            />
            <div className="flex gap-4">
              <button
                onClick={startMeditationSession}
                className="flex-1 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg font-semibold hover:shadow-lg hover:shadow-green-500/50 transition-all duration-300"
              >
                Start Meditating
              </button>
              <button
                onClick={() => setShowNamePrompt(false)}
                className="flex-1 py-3 bg-white/10 text-white rounded-lg font-semibold hover:bg-white/20 transition-all duration-300"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
