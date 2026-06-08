import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoryGroup } from '../../models/story.model';

@Component({
  selector: 'ng-stories-bar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './stories-bar.component.html',
  styleUrls: ['./stories-bar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StoriesBarComponent {
  @Input() stories: StoryGroup[] = [];
  @Output() storyOpen = new EventEmitter<number>();

  open(index: number): void {
    this.storyOpen.emit(index);
  }
}
