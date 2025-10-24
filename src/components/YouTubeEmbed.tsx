import { useEffect, useState, useRef } from 'react';
import { supabase } from '../lib/supabase';

interface YouTubeEmbedProps {
  isPlaying: boolean;
}

export const YouTubeEmbed = ({ isPlaying }: YouTubeEmbedProps) => {
  const [videoUrl, setVideoUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    fetchVideoUrl();

    const subscription = supabase
      .channel('settings-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'settings' },
        () => {
          fetchVideoUrl();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const fetchVideoUrl = async () => {
    const { data, error } = await supabase
      .from('settings')
      .select('youtube_url')
      .limit(1)
      .maybeSingle();

    if (!error && data) {
      setVideoUrl(data.youtube_url || '');
    }
    setLoading(false);
  };

  const getEmbedUrl = () => {
    if (!videoUrl) return '';

    const autoplayParam = isPlaying ? '?autoplay=1&mute=0' : '';

    if (videoUrl.includes('?')) {
      return isPlaying ? videoUrl.replace('?', '?autoplay=1&') : videoUrl;
    }

    return videoUrl + autoplayParam;
  };

  if (loading) {
    return (
      <div className="w-full aspect-video bg-gradient-to-br from-purple-900/20 to-blue-900/20 rounded-lg animate-pulse" />
    );
  }

  return (
    <div className="w-full aspect-video rounded-lg overflow-hidden shadow-2xl">
      <iframe
        ref={iframeRef}
        key={getEmbedUrl()}
        src={getEmbedUrl()}
        title="Live Meditation"
        className="w-full h-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
};
