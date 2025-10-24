import { Play, Square } from 'lucide-react';
import { useMeditationTimer } from '../hooks/useMeditationTimer';

interface MeditationControlsProps {
  isActive: boolean;
  startTime: Date | null;
  onStart: () => void;
  onStop: () => void;
  disabled: boolean;
}

export const MeditationControls = ({
  isActive,
  startTime,
  onStart,
  onStop,
  disabled,
}: MeditationControlsProps) => {
  const { duration, formatTime } = useMeditationTimer(isActive, startTime);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex gap-4">
        {!isActive ? (
          <button
            onClick={onStart}
            disabled={disabled}
            className="flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-full font-semibold shadow-lg hover:shadow-green-500/50 hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            <Play className="w-6 h-6" />
            Start Meditation
          </button>
        ) : (
          <button
            onClick={onStop}
            className="flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-full font-semibold shadow-lg hover:shadow-red-500/50 hover:scale-105 transition-all duration-300"
          >
            <Square className="w-6 h-6" />
            Stop Meditation
          </button>
        )}
      </div>

      {isActive && (
        <div className="text-center animate-fade-in">
          <div className="text-5xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 animate-glow">
            {formatTime(duration)}
          </div>
          <p className="text-purple-300 text-sm mt-2">Your meditation time</p>
        </div>
      )}
    </div>
  );
};
