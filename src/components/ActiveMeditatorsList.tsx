import { useEffect, useState } from 'react';
import { Users } from 'lucide-react';

interface Meditator {
  id: string;
  name: string;
  location: string;
  start_time: string;
}

interface ActiveMeditatorsListProps {
  meditators: Meditator[];
}

const LiveTimer = ({ startTime }: { startTime: string }) => {
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const updateDuration = () => {
      const start = new Date(startTime);
      const now = new Date();
      const diff = Math.floor((now.getTime() - start.getTime()) / 1000);
      setDuration(diff);
    };

    updateDuration();
    const interval = setInterval(updateDuration, 1000);
    return () => clearInterval(interval);
  }, [startTime]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <span className="text-green-400 font-mono font-semibold">
      {formatTime(duration)}
    </span>
  );
};

export const ActiveMeditatorsList = ({ meditators }: ActiveMeditatorsListProps) => {
  return (
    <div className="bg-gradient-to-br from-purple-900/40 to-blue-900/40 backdrop-blur-lg rounded-2xl p-6 shadow-2xl border border-purple-500/20">
      <div className="flex items-center gap-2 mb-4">
        <div className="relative">
          <Users className="w-6 h-6 text-green-400" />
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-ping" />
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full" />
        </div>
        <h2 className="text-2xl font-bold text-white">Active Meditators</h2>
      </div>

      {meditators.length === 0 ? (
        <p className="text-purple-300 text-center py-8 italic">
          Be the first to start meditating...
        </p>
      ) : (
        <div className="space-y-3 max-h-96 overflow-y-auto custom-scrollbar">
          {meditators.map((meditator) => (
            <div
              key={meditator.id}
              className="bg-white/5 backdrop-blur-sm rounded-lg p-4 border border-purple-400/20 hover:border-purple-400/40 transition-all duration-300 hover:scale-102"
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold text-white text-lg">
                    {meditator.name || 'Anonymous'}
                  </p>
                  <p className="text-purple-300 text-sm">{meditator.location}</p>
                </div>
                <LiveTimer startTime={meditator.start_time} />
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 pt-4 border-t border-purple-500/20">
        <p className="text-sm text-purple-300 text-center">
          {meditators.length} {meditators.length === 1 ? 'person' : 'people'} meditating right now
        </p>
      </div>
    </div>
  );
};
