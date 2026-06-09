import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoriesBarComponent, StoryViewerComponent, StoryGroup, StoryBadge, StoryShape, StoryPoll } from 'ng-stories';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, StoriesBarComponent, StoryViewerComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  activeStoryIndex: number | null = null;

  stories: StoryGroup[] = [
    {
      id: '1',
      user: { name: 'alice', avatar: 'assets/avatars/alice.svg' },
      items: [
        // each slide has its own badge set — overrides global badges
        {
          url: 'assets/stories/alice-1.svg', type: 'image',
          badges: [{ id: 'shop', label: 'Shop Now', icon: '🛍️' }],
          shapes: [
            {
              id: 'link-1',
              type: 'pill',
              x: 20, y: 72, width: 60, height: 8,
              icon: '🔗', label: 'Visit our store',
              color: 'rgba(255,60,100,0.85)',
              action: { type: 'url', payload: 'https://example.com/store' },
            },
          ],
        },
        {
          url: 'assets/stories/alice-video.webm', type: 'video',
          badges: [], // explicitly no badges on this slide
        },
        {
          url: 'assets/stories/alice-2.svg', type: 'image',
          badges: [
            { id: 'dm', label: 'DM Me', icon: '💬' },
            { id: 'follow', label: 'Follow', icon: '✨' },
          ],
        },
      ],
    },
    {
      id: '2',
      user: { name: 'bob', avatar: 'assets/avatars/bob.svg' },
      items: [
        // no per-item badges → falls back to global badges
        {
          url: 'assets/stories/bob-1.svg', type: 'image', duration: 6000,
          shapes: [
            {
              id: 'poll',
              type: 'rect',
              x: 25, y: 55, width: 50, height: 12,
              icon: '📊', label: 'Vote now',
              color: 'rgba(80,120,255,0.85)',
              action: { type: 'event', payload: 'poll' },
            },
            {
              id: 'sticker',
              type: 'circle',
              x: 75, y: 20, width: 14, height: 8,
              icon: '❤️',
              color: 'rgba(255,255,255,0.15)',
              action: { type: 'event', payload: 'react' },
            },
          ],
        },
        { url: 'assets/stories/bob-video.webm', type: 'video' },
        {
          url: 'assets/stories/bob-2.svg', type: 'image',
          poll: {
            id: 'poll-bob-2',
            question: 'Which is better? 🔥',
            options: [
              { id: 'x', label: '🌅 Sunrise', votes: 61 },
              { id: 'y', label: '🌇 Sunset',  votes: 89 },
            ],
          },
        },
        { url: 'assets/stories/bob-3.svg', type: 'image' },
      ],
    },
    {
      id: '3',
      user: { name: 'carol', avatar: 'assets/avatars/carol.svg' },
      items: [{
        url: 'assets/stories/carol-1.svg', type: 'image',
        poll: {
          id: 'poll-carol-1',
          question: 'What content do you want more of? 🎨',
          options: [
            { id: 'a', label: '🖼️ Art & Design', votes: 42 },
            { id: 'b', label: '📸 Photography',  votes: 28 },
            { id: 'c', label: '✍️ Writing tips',  votes: 15 },
          ],
        },
      }],
    },
    {
      id: '4',
      user: { name: 'dave', avatar: 'assets/avatars/dave.svg' },
      items: [
        { url: 'assets/stories/dave-1.svg', type: 'image' },
        { url: 'assets/stories/dave-2.svg', type: 'image' },
      ],
    },
    {
      id: '5',
      user: { name: 'eva', avatar: 'assets/avatars/eva.svg' },
      items: [{ url: 'assets/stories/eva-1.svg', type: 'image' }],
    },
    {
      id: '6',
      user: { name: 'frank', avatar: 'assets/avatars/frank.svg' },
      items: [
        { url: 'assets/stories/frank-1.svg', type: 'image' },
        { url: 'assets/stories/frank-video.webm', type: 'video' },
        { url: 'assets/stories/frank-2.svg', type: 'image' },
        { url: 'assets/stories/frank-3.svg', type: 'image' },
      ],
    },
  ];

  badges: StoryBadge[] = [
    { id: 'shop', label: 'Shop Now', icon: '🛍️' },
    { id: 'link', label: 'Learn More', icon: '🔗' },
  ];

  openStory(index: number): void {
    this.activeStoryIndex = index;
  }

  closeStory(): void {
    this.activeStoryIndex = null;
  }

  onLiked(e: { group: StoryGroup; itemIndex: number; liked: boolean }): void {
    console.log('liked', e);
  }

  shareToast = '';
  private shareToastTimer: ReturnType<typeof setTimeout> | null = null;

  async onShared(e: { group: StoryGroup; itemIndex: number }): Promise<void> {
    const text = `Check out ${e.group.user.name}'s story!`;
    if (navigator.share) {
      try {
        await navigator.share({ title: `${e.group.user.name}'s story`, text });
        this.showToast('Shared!');
      } catch {
        // user cancelled
      }
    } else {
      try {
        await navigator.clipboard.writeText(text);
        this.showToast('Link copied!');
      } catch {
        this.showToast('Share is not supported');
      }
    }
  }

  private showToast(message: string): void {
    this.shareToast = message;
    if (this.shareToastTimer) clearTimeout(this.shareToastTimer);
    this.shareToastTimer = setTimeout(() => (this.shareToast = ''), 2500);
  }

  onBadgeClicked(e: { badge: StoryBadge; group: StoryGroup; itemIndex: number }): void {
    console.log('badge clicked', e.badge.id, e.group.user.name);
  }

  onShapeClicked(e: { shape: StoryShape; group: StoryGroup; itemIndex: number }): void {
    console.log('shape clicked', e.shape.id, e.shape.action);
  }

  onPollVoted(e: { poll: StoryPoll; optionId: string; group: StoryGroup; itemIndex: number }): void {
    console.log('poll voted', e.poll.id, e.optionId, e.group.user.name);
  }
}
