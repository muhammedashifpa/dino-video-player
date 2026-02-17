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
          "absolute inset-0 bg-black/40 flex flex-col justify-end p-4 transition-opacity duration-300",
          isControlsVisible || !isPlaying ? "opacity-100" : "opacity-0"
        )}>
           {/* Center Play Button if paused */}
           {!isPlaying && (
             <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-16 h-16 bg-black/50 rounded-full flex items-center justify-center backdrop-blur-sm">
                   <span className="material-symbols-outlined text-white text-4xl filled-icon">
                     play_arrow
                   </span>
                </div>
             </div>
           )}

           {/* Controls Bar */}
           <div className="flex flex-col gap-2" onClick={e => e.stopPropagation()}>
              {/* Progress Bar */}
              <input 
                type="range"
                min="0"
                max="100"
                value={progress}
                onChange={handleSeek}
                className="w-full h-1 bg-white/30 rounded-lg appearance-none cursor-pointer accent-primary hover:bg-white/50 transition-all"
              />
              
              <div className="flex items-center justify-between mt-1">
                 <div className="flex items-center gap-4">
                    <button onClick={() => skip(-10)} className="text-white hover:text-primary">
                       <span className="material-symbols-outlined text-2xl">replay_10</span>
                    </button>
                    
                    <button onClick={togglePlay} className="text-white hover:text-primary">
                       <span className="material-symbols-outlined text-4xl filled-icon">
                          {isPlaying ? 'pause' : 'play_arrow'}
                       </span>
                    </button>

                    <button onClick={() => skip(10)} className="text-white hover:text-primary">
                       <span className="material-symbols-outlined text-2xl">forward_10</span>
                    </button>

                    <span className="text-xs text-white font-medium ml-2">
                       {formatTime(currentTime)} / {formatTime(duration)}
                    </span>
                 </div>
                 
                 <div className="flex items-center gap-2">
                    <button className="text-white/80 hover:text-white">
                       <span className="material-symbols-outlined">fullscreen</span>
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
}
