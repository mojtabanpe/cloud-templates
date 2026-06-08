import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoryGroup } from '../../models/story.model';

@Component({
  selector: 'ng-story-viewer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './story-viewer.component.html',
  styleUrls: ['./story-viewer.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StoryViewerComponent implements OnInit, OnDestroy {
  @Input() stories: StoryGroup[] = [];
  @Input() startIndex = 0;
  @Output() closed = new EventEmitter<void>();

  groupIndex = 0;
  itemIndex = 0;
  progress = 0;

  private paused = false;
  private timer: ReturnType<typeof setInterval> | null = null;
  private holdTimeout: ReturnType<typeof setTimeout> | null = null;
  private isHolding = false;
  private readonly TICK = 50;

  get currentGroup(): StoryGroup {
    return this.stories[this.groupIndex];
  }

  get currentItemUrl(): string {
    return this.currentGroup.items[this.itemIndex].url;
  }

  get currentItemType(): 'image' | 'video' {
    return this.currentGroup.items[this.itemIndex].type;
  }

  get itemDuration(): number {
    return this.currentGroup.items[this.itemIndex].duration ?? 5000;
  }

  constructor(private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.groupIndex = this.startIndex;
    this.startTimer();
  }

  ngOnDestroy(): void {
    this.stopTimer();
    this.clearHoldTimeout();
  }

  barWidth(i: number): number {
    if (i < this.itemIndex) return 100;
    if (i === this.itemIndex) return this.progress;
    return 0;
  }

  onPointerDown(event: Event): void {
    event.preventDefault();
    this.isHolding = false;
    this.holdTimeout = setTimeout(() => {
      this.isHolding = true;
      this.paused = true;
      this.cdr.markForCheck();
    }, 200);
  }

  onPointerUp(side: 'left' | 'right'): void {
    this.clearHoldTimeout();
    if (this.isHolding) {
      this.isHolding = false;
      this.paused = false;
      this.cdr.markForCheck();
    } else {
      side === 'left' ? this.prev() : this.next();
    }
  }

  close(): void {
    this.stopTimer();
    this.closed.emit();
  }

  private next(): void {
    const group = this.currentGroup;
    if (this.itemIndex < group.items.length - 1) {
      this.itemIndex++;
      this.startTimer();
    } else if (this.groupIndex < this.stories.length - 1) {
      group.seen = true;
      this.groupIndex++;
      this.itemIndex = 0;
      this.startTimer();
    } else {
      group.seen = true;
      this.close();
    }
  }

  private prev(): void {
    if (this.itemIndex > 0) {
      this.itemIndex--;
      this.startTimer();
    } else if (this.groupIndex > 0) {
      this.groupIndex--;
      this.itemIndex = this.currentGroup.items.length - 1;
      this.startTimer();
    }
  }

  private startTimer(): void {
    this.progress = 0;
    this.paused = false;
    this.stopTimer();
    this.timer = setInterval(() => {
      if (!this.paused) {
        this.progress += (this.TICK / this.itemDuration) * 100;
        if (this.progress >= 100) {
          this.progress = 100;
          this.next();
        }
        this.cdr.markForCheck();
      }
    }, this.TICK);
  }

  private stopTimer(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private clearHoldTimeout(): void {
    if (this.holdTimeout) {
      clearTimeout(this.holdTimeout);
      this.holdTimeout = null;
    }
  }
}
