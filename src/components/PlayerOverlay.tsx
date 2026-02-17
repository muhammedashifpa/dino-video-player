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
      left: 0,
      right: 0,
      width: "100%",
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
             "absolute z-50 bg-background-dark overflow-hidden shadow-2xl origin-bottom",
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
                   className="flex-1 overflow-y-auto bg-background-dark/50"
                 >
                    {/* Minimize Handle */}
                     <div className="w-full flex justify-center pb-2 pt-3 shrink-0" onClick={minimize}>
                        <div className="w-12 h-1.5 bg-white/20 rounded-full" />
                     </div>

                    {/* Metadata Section */}
                    <div className="flex flex-col gap-4 p-4 shrink-0 border-b border-white/5 bg-background-dark">
                       <div className="flex flex-col gap-1">
                          <h1 className="text-xl font-bold leading-tight tracking-tight text-white font-display">
                             {currentVideo.title}
                          </h1>
                          <p className="text-xs text-slate-400">1.2M views • 2 hours ago</p>
                       </div>

                       <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                             <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-primary to-purple-400 p-[2px]">
                                <div className="h-full w-full rounded-full bg-background-dark p-[1px]">
                                   <img 
                                     alt="Channel Profile" 
                                     className="h-full w-full rounded-full object-cover" 
                                     src="https://lh3.googleusercontent.com/aida-public/AB6AXuBWSIjSaSI732Dr6wmVgcWv9f2QhAmLQOOtL7xxMZBZxKomVtZAyrleQWv9Rxcq0BKPosBdy5f0l8T-lfwmlhMBMRqIu2wQ6XTC9HgsPyayyyP-EBwtpOF1IX9Hk1EtQxngVV5a6dWCEEFHD02Oj5r2pTILGbsy-KNIClho0DHhrhuihWt9PBbg1FEiEAKPjBu3xdvAR2h6_dIM4lV8i-L3R9DQ6PRsVuzzTGuwXwuw7_BcdvPauf60hIHMDyKN5IVU87VI7pGHiroC"
                                   />
                                </div>
                             </div>
                             <div className="flex flex-col">
                                <span className="text-sm font-semibold text-white">Dino Tech Labs</span>
                                <span className="text-[10px] text-slate-400">840K Subscribers</span>
                             </div>
                          </div>
                          <button className="rounded-full bg-primary px-5 py-2 text-sm font-bold text-white shadow-lg shadow-primary/20 transition-transform active:scale-95">
                             Subscribe
                          </button>
                       </div>

                       {/* Category & Interaction Buttons */}
                       <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
                          <span className="inline-flex shrink-0 items-center rounded-lg bg-primary/20 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-primary border border-primary/30">
                             {currentVideo.category.name}
                          </span>
                          <div className="flex h-8 shrink-0 items-center gap-3 rounded-full bg-white/5 px-4 border border-white/10">
                             <button className="flex items-center gap-1.5 hover:text-white transition-colors">
                                <span className="material-symbols-outlined text-lg">thumb_up</span>
                                <span className="text-xs">42K</span>
                             </button>
                             <div className="h-4 w-[1px] bg-white/10"></div>
                             <button className="flex items-center hover:text-white transition-colors">
                                <span className="material-symbols-outlined text-lg">thumb_down</span>
                             </button>
                          </div>
                          <div className="flex h-8 shrink-0 items-center gap-2 rounded-full bg-white/5 px-4 border border-white/10 hover:bg-white/10 transition-colors cursor-pointer">
                             <span className="material-symbols-outlined text-lg">share</span>
                             <span className="text-xs">Share</span>
                          </div>
                          <div className="flex h-8 shrink-0 items-center gap-2 rounded-full bg-white/5 px-4 border border-white/10 hover:bg-white/10 transition-colors cursor-pointer">
                             <span className="material-symbols-outlined text-lg">playlist_add</span>
                             <span className="text-xs">Save</span>
                          </div>
                       </div>
                    </div>

                    {/* Related Videos */}
                    <div className="px-4 pt-4 pb-32">
                       <h3 className="mb-4 text-sm font-bold uppercase tracking-widest text-slate-500">Up Next</h3>
                       <div className="space-y-4">
                           {allVideos.filter(v => v.slug !== currentVideo.slug).map(video => (
                              <RelatedVideoRow key={video.slug} video={video} />
                           ))}
                       </div>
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
