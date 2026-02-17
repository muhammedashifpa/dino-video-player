import { useRef, useEffect, useState } from 'react';
import { usePlayerStore } from '../store/usePlayerStore';
import type { Video } from '../types';
import { cn } from '../utils';

interface VideoPlayerProps {
  video: Video;
  isMinimized: boolean;
}

export function VideoPlayer({ video, isMinimized }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { isPlaying, togglePlay, playNext } = usePlayerStore();
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isControlsVisible, setIsControlsVisible] = useState(true);

  // Sync play state
  useEffect(() => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.play().catch(e => console.log("Autoplay prevented", e));
      } else {
        videoRef.current.pause();
      }
    }
  }, [isPlaying, video]);

  // Update progress
  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const curr = videoRef.current.currentTime;
      const dur = videoRef.current.duration || 1;
      setCurrentTime(curr);
      setDuration(dur);
      setProgress((curr / dur) * 100);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (videoRef.current) {
      const val = parseFloat(e.target.value);
      const time = (val / 100) * videoRef.current.duration;
      videoRef.current.currentTime = time;
      setProgress(val);
    }
  };

  const skip = (amount: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime += amount;
    }
  };

  const formatTime = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
  };
  
  // Try to use a real MP4 if possible for demo purposes, else use the embed as a fallback?
  // Since requirements asked for custom controls, I frames won't work well. 
  // I will use a sample stock video URL for the 'media source' to demonstrate the functionality 
  // while keeping the metadata from the dataset.
  const demoVideoUrl = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";

  return (
    <div 
      className="relative w-full h-full group bg-black"
      onMouseEnter={() => setIsControlsVisible(true)}
      onMouseLeave={() => setIsControlsVisible(false)}
      onClick={() => setIsControlsVisible(!isControlsVisible)} // Mobile toggle
    >
      <video
        ref={videoRef}
        src={demoVideoUrl} // Using demo URL for functionality as per plan
        className="w-full h-full object-contain"
        onTimeUpdate={handleTimeUpdate}
        onEnded={playNext}
        playsInline
        autoPlay // We rely on store isPlaying, but this helps init
      />

      {/* Custom Controls Overlay (Only if not minimized) */}
      {!isMinimized && (
        <div className={cn(
          "absolute inset-0 flex flex-col justify-between bg-black/30 p-4 transition-opacity duration-300",
          isControlsVisible || !isPlaying ? "opacity-100" : "opacity-0"
        )}>
           {/* Top Controls */}
           <div className="flex items-center justify-between">
              <button 
                className="flex items-center justify-center rounded-full bg-black/40 p-1.5 text-white"
                onClick={(e) => { e.stopPropagation(); usePlayerStore.getState().minimize(); }}
              >
                 <span className="material-symbols-outlined text-xl">expand_more</span>
              </button>
              <div className="flex gap-4">
                 <span className="material-symbols-outlined text-white cursor-pointer">cast</span>
                 <span className="material-symbols-outlined text-white cursor-pointer">settings</span>
              </div>
           </div>

           {/* Center Controls */}
           <div className="flex items-center justify-center gap-12 text-white" onClick={e => e.stopPropagation()}>
              <button onClick={() => skip(-10)} className="flex items-center justify-center transition-transform active:scale-90 hover:text-primary">
                 <span className="material-symbols-outlined text-4xl">replay_10</span>
              </button>
              
              <button 
                onClick={togglePlay} 
                className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 backdrop-blur-md transition-transform active:scale-95 hover:bg-white/30"
              >
                 <span className="material-symbols-outlined text-5xl fill-1">
                    {isPlaying ? 'pause' : 'play_arrow'}
                 </span>
              </button>

              <button onClick={() => skip(10)} className="flex items-center justify-center transition-transform active:scale-90 hover:text-primary">
                 <span className="material-symbols-outlined text-4xl">forward_10</span>
              </button>
           </div>

           {/* Bottom Progress Bar & Time */}
           <div className="flex flex-col gap-2" onClick={e => e.stopPropagation()}>
              <div className="relative h-1 w-full rounded-full bg-white/30 group/progress cursor-pointer">
                 {/* Progress Fill with Glow */}
                 <div 
                   className="absolute top-0 left-0 h-full rounded-full bg-primary shadow-[0_0_10px_rgba(173,43,238,0.8)]"
                   style={{ width: `${progress}%` }}
                 ></div>
                 {/* Thumb (only visible on hover/active? Stitch shows it always, let's keep it simple) */}
                 <div 
                   className="absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-primary border-2 border-white"
                   style={{ left: `${progress}%` }}
                 ></div>
                 
                 {/* Input Overlay */}
                 <input 
                   type="range"
                   min="0"
                   max="100"
                   value={progress}
                   onChange={handleSeek}
                   className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                 />
              </div>
              
              <div className="flex items-center justify-between px-1 text-[10px] font-medium text-white/90">
                 <span>{formatTime(currentTime)}</span>
                 <span>{formatTime(duration)}</span>
              </div>
           </div>
        </div>
      )}
    </div>
  );
}
