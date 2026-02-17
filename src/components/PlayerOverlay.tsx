import { motion, useMotionValue, AnimatePresence, type PanInfo } from 'framer-motion';
import { usePlayerStore } from '../store/usePlayerStore';
import { cn } from '../utils';
import { VideoPlayer } from './VideoPlayer';
import type { Video } from '../types';
import { allVideos } from '../data';

export function PlayerOverlay() {
  const { currentVideo, isMinimized, minimize, maximize, close } = usePlayerStore();
  
  // Drag constraints
  const dragY = useMotionValue(0);

  // If no video, don't render anything (or animate out)
  if (!currentVideo) return null;

  const handleDragEnd = (_: any, info: PanInfo) => {
    if (info.offset.y > 100 || info.velocity.y > 500) {
      minimize();
    } else {
      maximize();
    }
    dragY.set(0); 
  };
  
  // Variants for the container
  const variants = {
    full: { 
      y: 0, 
      scale: 1, 
      borderRadius: 0,
      height: "100%",
      bottom: 0,
    },
    mini: { 
      y: 0, 
      scale: 1, 
      borderRadius: 12, // rounded-xl
      height: "64px", // h-16
      bottom: "85px", // Above bottom nav + margin
      left: "8px",
      right: "8px",
      width: "auto", // constrained by left/right
      // @ts-ignore - Framer motion type issue with spring
      transition: { type: "spring", stiffness: 300, damping: 30 }
    }
  };

  return (
    <AnimatePresence>
      {currentVideo && (
        <motion.div
           layout
           initial="full"
           animate={isMinimized ? "mini" : "full"}
           variants={variants}
           drag={isMinimized ? "y" : "y"} // Allow drag in both, but only minimize on drag down from full
           dragConstraints={{ top: 0, bottom: 0 }} // We handle movement via layout animations mostly, but drag needs constraints
           dragElastic={isMinimized ? 0.05 : 0.2} 
           onDragEnd={handleDragEnd}
           className={cn(
             "fixed z-50 bg-background-dark overflow-hidden shadow-2xl origin-bottom",
             isMinimized ? "mx-2 border border-border-dark/50" : "inset-0 w-full h-full"
           )}
           style={{ touchAction: "none" }} // Prevent browser scrolling while dragging
        >
          {/* 
            Content Layout:
            - Minimized: Row layout (Video | Title | Controls)
            - Maximized: Column layout (Video | Info | Related)
           */}
           
           <div className={cn("flex w-full h-full", isMinimized ? "flex-row items-center" : "flex-col")}>
              
              {/* Video Area */}
              <motion.div 
                layout="position"
                className={cn(
                  "relative flex-shrink-0 bg-black overflow-hidden",
                  isMinimized ? "w-20 h-full" : "w-full aspect-video"
                )}
              >
                  {/* We pass isMinimized to VideoPlayer to adjust controls visibility */}
                  <VideoPlayer video={currentVideo} isMinimized={isMinimized} />
                  
                  {/* Overlay play button for mini (optional, if VideoPlayer interaction is blocked) */}
                  {isMinimized && (
                     <div className="absolute inset-0 bg-transparent" onClick={maximize} />
                  )}
              </motion.div>

              {/* Minimized Info & Controls */}
              {isMinimized && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-1 items-center min-w-0 pr-2 ml-3"
                  onClick={maximize}
                >
                  <div className="flex-1 min-w-0 mr-2">
                     <p className="text-xs font-bold text-white truncate">{currentVideo.title}</p>
                     <p className="text-[10px] text-slate-400 truncate">{currentVideo.category.name}</p>
                  </div>
                  <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                    <PlayPauseButton iconSize="text-2xl" />
                    <button onClick={close} className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-white">
                      <span className="material-symbols-outlined text-xl">close</span>
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Full Screen Stats & Related */}
              {!isMinimized && (
                 <motion.div 
                   initial={{ opacity: 0 }}
                   animate={{ opacity: 1 }}
                   transition={{ delay: 0.2 }}
                   className="flex-1 overflow-y-auto bg-background-dark p-4 pb-32"
                 >
                    {/* Minimize Handle */}
                     <div className="w-full flex justify-center pb-4 pt-1" onClick={minimize}>
                        <div className="w-12 h-1 bg-slate-700 rounded-full" />
                     </div>
                     
                    {/* Title & Desc */}
                    <div className="mb-6">
                       <h1 className="text-lg font-bold text-white leading-tight mb-2">{currentVideo.title}</h1>
                       <div className="flex items-center justify-between">
                          <p className="text-xs text-slate-400">1.2M views • 2 days ago</p>
                          <div className="flex gap-3">
                             <button className="flex flex-col items-center gap-1 text-slate-300">
                                <span className="material-symbols-outlined text-xl">thumb_up</span>
                                <span className="text-[10px]">12K</span>
                             </button>
                             <button className="flex flex-col items-center gap-1 text-slate-300">
                                <span className="material-symbols-outlined text-xl">share</span>
                                <span className="text-[10px]">Share</span>
                             </button>
                          </div>
                       </div>
                    </div>

                    {/* Channel */}
                    <div className="flex items-center gap-3 p-3 bg-surface-dark rounded-xl mb-6">
                       <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                          <img src={currentVideo.category.iconUrl} className="w-6 h-6" alt="" />
                       </div>
                       <div className="flex-1">
                          <p className="font-bold text-sm text-white">Dino Creator</p>
                          <p className="text-xs text-slate-400">250K subscribers</p>
                       </div>
                       <button className="px-3 py-1.5 bg-white text-black text-xs font-bold rounded-full">Subscribe</button>
                    </div>

                    {/* Related Videos */}
                    <h3 className="text-sm font-bold text-slate-300 mb-3 uppercase tracking-wider">Up Next</h3>
                    <div className="space-y-4">
                        {allVideos.filter(v => v.slug !== currentVideo.slug).map(video => (
                           <RelatedVideoRow key={video.slug} video={video} />
                        ))}
                    </div>
                 </motion.div>
              )}
           </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// Helpers

function PlayPauseButton({ iconSize = "text-5xl" }: { iconSize?: string }) {
  const { isPlaying, togglePlay } = usePlayerStore();
  return (
    <button onClick={(e) => { e.stopPropagation(); togglePlay(); }} className="text-white hover:text-primary transition-colors">
      <span className={`material-symbols-outlined filled-icon ${iconSize}`}>
        {isPlaying ? 'pause' : 'play_arrow'}
      </span>
    </button>
  );
}

function RelatedVideoRow({ video }: { video: Video }) {
   const play = usePlayerStore(s => s.play);
   return (
     <div className="flex gap-3 cursor-pointer" onClick={() => play(video)}>
        <div className="relative w-32 aspect-video bg-gray-800 rounded-lg overflow-hidden flex-shrink-0">
           <img src={video.thumbnailUrl} className="w-full h-full object-cover" alt="" />
           <span className="absolute bottom-1 right-1 bg-black/80 text-[10px] text-white px-1 rounded">5:00</span>
        </div>
        <div className="flex-1 min-w-0">
           <h4 className="text-sm font-medium text-white line-clamp-2 leading-snug">{video.title}</h4>
           <p className="text-xs text-slate-400 mt-1">{video.category.name}</p>
        </div>
     </div>
   )
}
