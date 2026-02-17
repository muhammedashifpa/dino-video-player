export interface Category {
  slug: string;
  name: string;
  iconUrl: string;
}

export interface Video {
  title: string;
  mediaUrl: string;
  mediaType: 'YOUTUBE' | 'MP4';
  thumbnailUrl: string;
  slug: string;
  category: Category;
}

export interface VideoData {
  categories: {
    category: Category;
    contents: Omit<Video, 'category'>[];
  }[];
}
