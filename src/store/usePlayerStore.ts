import { create } from 'zustand';
import type { Video } from '../types';
import { allVideos } from '../data';

interface PlayerState {
  currentVideo: Video | null;
  isPlaying: boolean;
  isMinimized: boolean;
  queue: Video[];
  
  // Actions
  play: (video: Video) => void;
  togglePlay: () => void;
  minimize: () => void;
  maximize: () => void;
  close: () => void;
  playNext: () => void;
  playPrevious: () => void;
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  currentVideo: null,
  isPlaying: false,
  isMinimized: false,
  queue: allVideos, // Simple queue for now, just all videos

  play: (video: Video) => {
    const { currentVideo, isMinimized } = get();
    // If clicking the same video while minimized, just maximize it
    if (currentVideo?.slug === video.slug && isMinimized) {
      set({ isMinimized: false });
    } else {
      set({ currentVideo: video, isPlaying: true, isMinimized: false });
    }
  },

  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),

  minimize: () => set({ isMinimized: true }),

  maximize: () => set({ isMinimized: false }),

  close: () => set({ currentVideo: null, isPlaying: false, isMinimized: false }),

  playNext: () => {
    const { currentVideo, queue } = get();
    if (!currentVideo) return;
    
    const currentIndex = queue.findIndex(v => v.slug === currentVideo.slug);
    if (currentIndex < queue.length - 1) {
      set({ currentVideo: queue[currentIndex + 1], isPlaying: true });
    }
  },
  
  playPrevious: () => {
    const { currentVideo, queue } = get();
    if (!currentVideo) return;
    
    const currentIndex = queue.findIndex(v => v.slug === currentVideo.slug);
    if (currentIndex > 0) {
      set({ currentVideo: queue[currentIndex - 1], isPlaying: true });
    }
  }
}));
