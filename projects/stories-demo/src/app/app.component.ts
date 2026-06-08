import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoriesBarComponent, StoryViewerComponent, StoryGroup } from 'ng-stories';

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
        { url: 'assets/stories/alice-1.svg', type: 'image' },
        { url: 'assets/stories/alice-video.webm', type: 'video' },
        { url: 'assets/stories/alice-2.svg', type: 'image' },
      ],
    },
    {
      id: '2',
      user: { name: 'bob', avatar: 'assets/avatars/bob.svg' },
      items: [
        { url: 'assets/stories/bob-1.svg', type: 'image', duration: 6000 },
        { url: 'assets/stories/bob-video.webm', type: 'video' },
        { url: 'assets/stories/bob-2.svg', type: 'image' },
        { url: 'assets/stories/bob-3.svg', type: 'image' },
      ],
    },
    {
      id: '3',
      user: { name: 'carol', avatar: 'assets/avatars/carol.svg' },
      items: [{ url: 'assets/stories/carol-1.svg', type: 'image' }],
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

  openStory(index: number): void {
    this.activeStoryIndex = index;
  }

  closeStory(): void {
    this.activeStoryIndex = null;
  }
}
