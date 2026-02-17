import { rawData } from '../data';
import { VideoCard } from './VideoCard';
import { cn } from '../utils';
import { useState } from 'react';

export function VideoFeed() {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const categories = rawData.categories;

  // Flatten videos for "All" view or filter by category
  const displayedVideos = activeCategory === 'All' 
    ? categories.flatMap(c => c.contents.map(v => ({ ...v, category: c.category })))
    : categories.find(c => c.category.name === activeCategory)?.contents.map(v => ({ 
        ...v, 
        category: categories.find(cat => cat.category.name === activeCategory)!.category 
      })) || [];

  return (
    <div className="flex-1 overflow-y-auto pb-32 bg-background-light dark:bg-background-dark min-h-screen">
       {/* Category Pills */}
       <div className="sticky top-0 z-20 flex gap-2 p-3 overflow-x-auto whitespace-nowrap bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-sm">
        <button 
          onClick={() => setActiveCategory('All')}
          className={cn(
            "px-4 py-1.5 rounded-full text-sm font-medium transition-colors",
            activeCategory === 'All' 
              ? "bg-primary text-white" 
              : "bg-surface-dark/10 dark:bg-surface-dark border border-border-dark/30 text-slate-600 dark:text-slate-400 hover:bg-primary/10"
          )}
        >
          All
        </button>
        {categories.map((cat) => (
          <button 
            key={cat.category.slug}
            onClick={() => setActiveCategory(cat.category.name)}
            className={cn(
              "px-4 py-1.5 rounded-full text-sm font-medium transition-colors",
              activeCategory === cat.category.name
                ? "bg-primary text-white"
                : "bg-surface-dark/10 dark:bg-surface-dark border border-border-dark/30 text-slate-600 dark:text-slate-400 hover:bg-primary/10"
            )}
          >
            {cat.category.name}
          </button>
        ))}
      </div>

      <main className="px-0">
        {displayedVideos.map((video) => (
           <VideoCard key={video.slug} video={video} />
        ))}
      </main>
    </div>
  );
}
