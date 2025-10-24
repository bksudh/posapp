import { Clock } from 'lucide-react';

interface TodayStatsProps {
  totalMinutes: number;
}

export const TodayStats = ({ totalMinutes }: TodayStatsProps) => {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = Math.floor(totalMinutes % 60);

  return (
    <div className="bg-gradient-to-br from-blue-900/40 to-purple-900/40 backdrop-blur-lg rounded-2xl p-6 shadow-2xl border border-blue-500/20">
      <div className="flex items-center gap-3 mb-4">
        <Clock className="w-6 h-6 text-blue-400" />
        <h2 className="text-2xl font-bold text-white">Today's Total</h2>
      </div>

      <div className="text-center">
        <div className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
          {hours > 0 && `${hours}h `}
          {minutes}m
        </div>
        <p className="text-purple-300 text-sm mt-2">Collective meditation time</p>
      </div>
    </div>
  );
};
