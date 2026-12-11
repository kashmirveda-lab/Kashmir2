import { useRef, useState } from 'react';
import { Film, Play, Volume2, VolumeX } from 'lucide-react';

export function getVideoEmbedUrl(rawUrl: string): string | null {
  const url = (rawUrl || '').trim();
  if (!url) return null;

  try {
    const parsed = new URL(url, window.location.origin);
    const host = parsed.hostname.toLowerCase();

    if (host.includes('youtube.com')) {
      const v = parsed.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${v}?rel=0`;
      const parts = parsed.pathname.split('/').filter(Boolean);
      if (parts[0] === 'shorts' && parts[1]) {
        return `https://www.youtube.com/embed/${parts[1]}?rel=0`;
      }
      if (parts[0] === 'embed' && parts[1]) {
        return `https://www.youtube.com/embed/${parts[1]}?rel=0`;
      }
    }

    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      if (id) return `https://www.youtube.com/embed/${id}?rel=0`;
    }

    if (host.includes('vimeo.com')) {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      if (id && /^\d+$/.test(id)) {
        return `https://player.vimeo.com/video/${id}`;
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function VideoMediaPlayer({
  src,
  poster,
  title = 'Kashmir Ayurveda Video',
  className = '',
  compact = false,
}: {
  src: string;
  poster?: string;
  title?: string;
  className?: string;
  compact?: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hasError, setHasError] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const embedUrl = getVideoEmbedUrl(src);

  if (hasError || !src) {
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#8E0921] text-[#FAF6F0] ${className}`}
      >
        <Film className="w-6 h-6 text-[#E3A41B] mb-2" />
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-[#FAF6F0]/70 mt-1">Video stream unavailable</p>
      </div>
    );
  }

  if (embedUrl) {
    return (
      <iframe
        src={embedUrl}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className={`w-full h-full border-0 ${className}`}
      />
    );
  }

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      void el.play();
    } else {
      el.pause();
    }
  };

  const toggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setIsMuted(el.muted);
  };

  return (
    <div className={`relative w-full h-full bg-[#8E0921] ${className}`}>
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        controls
        playsInline
        preload="metadata"
        muted={isMuted}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
        onError={() => setHasError(true)}
        className="w-full h-full object-cover"
      />

      {!isPlaying && !compact && (
        <button
          type="button"
          onClick={togglePlay}
          aria-label={`Play ${title}`}
          className="absolute inset-0 flex items-center justify-center bg-[#222222]/25 hover:bg-[#222222]/15 transition-colors cursor-pointer group"
        >
          <span className="w-16 h-16 rounded-full bg-[#FAF6F0]/95 text-[#B90E2E] flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-105">
            <Play className="w-6 h-6 fill-[#B90E2E] ml-0.5" />
          </span>
        </button>
      )}

      {!compact && (
        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? 'Unmute video' : 'Mute video'}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-[#222222]/70 text-[#FAF6F0] hover:bg-[#B90E2E] flex items-center justify-center backdrop-blur-sm transition-colors cursor-pointer"
        >
          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      )}
    </div>
  );
}
