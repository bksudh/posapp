import { useEffect, useRef } from 'react';

interface UseSessionCleanupProps {
  sessionId: string | null;
  startTime: Date | null;
  isActive: boolean;
  onStop: () => Promise<void>;
}

export const useSessionCleanup = ({
  sessionId,
  startTime,
  isActive,
  onStop,
}: UseSessionCleanupProps) => {
  const lastHeartbeatRef = useRef<Date>(new Date());

  useEffect(() => {
    if (!isActive || !sessionId || !startTime) return;

    const sendStopBeacon = () => {
      const endTime = new Date();
      const duration = Math.floor((endTime.getTime() - startTime.getTime()) / 1000);

      const blob = new Blob(
        [
          JSON.stringify({
            sessionId,
            duration,
            endTime: endTime.toISOString(),
          }),
        ],
        { type: 'application/json' }
      );

      navigator.sendBeacon(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/stop-meditation`,
        blob
      );
    };

    const handleBeforeUnload = () => {
      sendStopBeacon();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        sendStopBeacon();
      } else if (document.visibilityState === 'visible') {
        lastHeartbeatRef.current = new Date();
      }
    };

    const handlePageHide = () => {
      sendStopBeacon();
    };

    const heartbeatInterval = setInterval(() => {
      lastHeartbeatRef.current = new Date();
    }, 30000);

    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('pagehide', handlePageHide);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(heartbeatInterval);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('pagehide', handlePageHide);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isActive, sessionId, startTime]);
};
