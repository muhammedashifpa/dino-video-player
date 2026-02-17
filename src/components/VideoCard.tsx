import type { Video } from '../types';
import { usePlayerStore } from '../store/usePlayerStore';

interface VideoCardProps {
  video: Video;
}

export function VideoCard({ video }: VideoCardProps) {
  const play = usePlayerStore((state) => state.play);

  return (
    <div 
      className="mb-6 group cursor-pointer"
      onClick={() => play(video)}
    >
      {/* Thumbnail Container */}
      <div className="relative w-full aspect-video bg-surface-dark overflow-hidden">
        <img 
          src={video.thumbnailUrl} 
          alt={video.title} 
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
        {/* Category Badge */}
        <span className="absolute top-2 left-2 bg-primary/90 text-white text-[10px] font-bold px-2 py-1 rounded-full backdrop-blur-sm z-10">
          {video.category.name}
        </span>
        <span className="absolute bottom-2 right-2 bg-black/80 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
          14:22
        </span>
      </div>

      {/* Info */}
      <div className="flex gap-3 p-3">
        <div className="w-10 h-10 rounded-full bg-primary/20 flex-shrink-0 border border-primary/30 overflow-hidden">
           {/* Placeholder Avatar or Category Icon */}
           <img 
             src={video.category.iconUrl} 
             alt={video.category.name}
             className="w-full h-full object-cover p-1"
           />
        </div>
        
        <div className="flex flex-col flex-1">
          <h3 className="text-sm font-bold leading-tight text-slate-900 dark:text-white line-clamp-2">
            {video.title}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {video.category.name} • 1.2M views • 2 days ago
          </p>
        </div>

        <button className="ml-auto text-slate-400 hover:text-primary transition-colors">
          <span className="material-symbols-outlined text-xl">more_vert</span>
        </button>
      </div>
    </div>
  );
}
