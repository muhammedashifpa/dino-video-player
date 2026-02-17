import { useEffect } from 'react';
import { VideoFeed } from './components/VideoFeed';
import { PlayerOverlay } from './components/PlayerOverlay';
// Import PlayerOverlay later when implemented

function App() {
  // Dark mode init (default to dark for "Dino" vibe)
  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  return (
    <div className="relative flex h-screen w-full flex-col max-w-[480px] mx-auto bg-background-light dark:bg-background-dark shadow-2xl overflow-hidden font-display text-slate-900 dark:text-slate-100 antialiased">
      
      {/* Top Navigation Header */}
      <header className="flex items-center justify-between px-4 py-3 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md sticky top-0 z-30 border-b border-border-dark/20 h-[60px]">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.location.reload()}>
          <div className="bg-primary p-1.5 rounded-lg flex items-center justify-center">
             <span className="material-symbols-outlined text-white text-xl">play_circle</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white uppercase">Dino Player</h1>
        </div>
        <div className="flex gap-4">
          <button className="text-slate-600 dark:text-slate-300 hover:text-primary transition-colors">
            <span className="material-symbols-outlined">cast</span>
          </button>
          <button className="text-slate-600 dark:text-slate-300 hover:text-primary transition-colors">
            <span className="material-symbols-outlined">notifications</span>
          </button>
          <button className="text-slate-600 dark:text-slate-300 hover:text-primary transition-colors">
             <span className="material-symbols-outlined">search</span>
          </button>
        </div>
      </header>

      <VideoFeed />

      <PlayerOverlay />

      {/* Bottom Nav */}
      <nav className="bg-background-light dark:bg-surface-dark/95 backdrop-blur-md border-t border-border-dark/40 px-6 pt-2 pb-6 flex justify-between items-center z-30">
        <a href="#" className="flex flex-col items-center gap-1 text-primary">
          <span className="material-symbols-outlined filled-icon">home</span>
          <span className="text-[10px] font-bold uppercase tracking-wider">Home</span>
        </a>
        <a href="#" className="flex flex-col items-center gap-1 text-slate-500 dark:text-slate-400">
          <span className="material-symbols-outlined">explore</span>
           <span className="text-[10px] font-medium uppercase tracking-wider">Explore</span>
        </a>
        <a href="#" className="flex flex-col items-center gap-1 text-slate-500 dark:text-slate-400">
           <span className="material-symbols-outlined">subscriptions</span>
           <span className="text-[10px] font-medium uppercase tracking-wider">Subs</span>
        </a>
         <a href="#" className="flex flex-col items-center gap-1 text-slate-500 dark:text-slate-400">
           <span className="material-symbols-outlined">video_library</span>
           <span className="text-[10px] font-medium uppercase tracking-wider">Library</span>
        </a>
      </nav>
    </div>
  );
}

export default App;
