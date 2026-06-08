export interface StoryItem {
  url: string;
  type: 'image' | 'video';
  duration?: number; // ms, default 5000
}

export interface StoryGroup {
  id: string;
  user: {
    name: string;
    avatar: string;
  };
  items: StoryItem[];
  seen?: boolean;
}
