export interface StoryShape {
  id: string;
  /** Visual style of the shape container */
  type: 'rect' | 'circle' | 'pill';
  /** Position & size as percentage of the story container (0–100) */
  x: number;
  y: number;
  width: number;
  height: number;
  label?: string;
  icon?: string;
  /** CSS color string for the shape background */
  color?: string;
  /** CSS color string for label/icon text */
  textColor?: string;
  action?: {
    /** 'url' → opens payload as a link; 'event' → only emits shapeClicked */
    type: 'url' | 'event';
    payload: string;
  };
}

export interface StoryPollOption {
  id: string;
  label: string;
  /** Seed vote count shown in results (before the viewer's own vote is added) */
  votes?: number;
}

export interface StoryPoll {
  id: string;
  question: string;
  /** 2–4 options */
  options: StoryPollOption[];
}

export interface StoryItem {
  url: string;
  type: 'image' | 'video';
  duration?: number; // ms, default 5000
  badges?: StoryBadge[]; // per-slide badges; override global badges for this slide
  shapes?: StoryShape[]; // interactive overlays positioned on this slide
  poll?: StoryPoll;      // optional inline poll; pauses progress until answered
}

export interface StoryBadge {
  id: string;
  label: string;
  icon?: string; // emoji or text icon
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
