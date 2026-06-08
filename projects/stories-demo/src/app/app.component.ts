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
      user: { name: 'alice', avatar: 'https://i.pravatar.cc/150?img=1' },
      items: [
        { url: 'https://picsum.photos/seed/alice1/400/720', type: 'image' },
        { url: 'https://picsum.photos/seed/alice2/400/720', type: 'image' },
      ],
    },
    {
      id: '2',
      user: { name: 'bob', avatar: 'https://i.pravatar.cc/150?img=3' },
      items: [
        { url: 'https://picsum.photos/seed/bob1/400/720', type: 'image', duration: 7000 },
        { url: 'https://picsum.photos/seed/bob2/400/720', type: 'image' },
        { url: 'https://picsum.photos/seed/bob3/400/720', type: 'image' },
      ],
    },
    {
      id: '3',
      user: { name: 'carol', avatar: 'https://i.pravatar.cc/150?img=5' },
      items: [{ url: 'https://picsum.photos/seed/carol1/400/720', type: 'image' }],
    },
    {
      id: '4',
      user: { name: 'dave', avatar: 'https://i.pravatar.cc/150?img=7' },
      items: [
        { url: 'https://picsum.photos/seed/dave1/400/720', type: 'image' },
        { url: 'https://picsum.photos/seed/dave2/400/720', type: 'image' },
      ],
    },
    {
      id: '5',
      user: { name: 'eva', avatar: 'https://i.pravatar.cc/150?img=9' },
      items: [{ url: 'https://picsum.photos/seed/eva1/400/720', type: 'image' }],
    },
    {
      id: '6',
      user: { name: 'frank', avatar: 'https://i.pravatar.cc/150?img=11' },
      items: [
        { url: 'https://picsum.photos/seed/frank1/400/720', type: 'image' },
        { url: 'https://picsum.photos/seed/frank2/400/720', type: 'image' },
        { url: 'https://picsum.photos/seed/frank3/400/720', type: 'image' },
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
