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
  private isVideo = false;
  private videoEl: HTMLVideoElement | null = null;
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
    this.isVideo = this.currentItemType === 'video';
    if (!this.isVideo) this.startTimer();
  }

  ngOnDestroy(): void {
    this.stopTimer();
    this.clearHoldTimeout();
  }

  onVideoLoaded(el: HTMLVideoElement): void {
    this.videoEl = el;
    this.isVideo = true;
    // Use actual video duration for the progress bar
    const duration = (el.duration || 5) * 1000;
    this.startTimerWithDuration(duration);
  }

  next(): void {
    const group = this.currentGroup;
    if (this.itemIndex < group.items.length - 1) {
      this.itemIndex++;
      this.videoEl = null;
      this.isVideo = this.currentItemType === 'video';
      if (!this.isVideo) this.startTimer();
      else this.progress = 0;
    } else if (this.groupIndex < this.stories.length - 1) {
      group.seen = true;
      this.groupIndex++;
      this.itemIndex = 0;
      this.videoEl = null;
      this.isVideo = this.currentItemType === 'video';
      if (!this.isVideo) this.startTimer();
      else this.progress = 0;
    } else {
      group.seen = true;
      this.close();
    }
    this.cdr.markForCheck();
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
      if (this.videoEl) this.videoEl.pause();
      this.cdr.markForCheck();
    }, 200);
  }

  onPointerUp(side: 'left' | 'right'): void {
    this.clearHoldTimeout();
    if (this.isHolding) {
      this.isHolding = false;
      this.paused = false;
      if (this.videoEl) this.videoEl.play();
      this.cdr.markForCheck();
    } else {
      side === 'left' ? this.prev() : this.next();
    }
  }

  close(): void {
    this.stopTimer();
    if (this.videoEl) {
      this.videoEl.pause();
      this.videoEl = null;
    }
    this.closed.emit();
  }

  private prev(): void {
    if (this.itemIndex > 0) {
      this.itemIndex--;
    } else if (this.groupIndex > 0) {
      this.groupIndex--;
      this.itemIndex = this.currentGroup.items.length - 1;
    }
    this.videoEl = null;
    this.isVideo = this.currentItemType === 'video';
    if (!this.isVideo) this.startTimer();
    else this.progress = 0;
    this.cdr.markForCheck();
  }

  private startTimer(): void {
    this.startTimerWithDuration(this.itemDuration);
  }

  private startTimerWithDuration(duration: number): void {
    this.progress = 0;
    this.paused = false;
    this.stopTimer();
    this.timer = setInterval(() => {
      if (!this.paused) {
        this.progress += (this.TICK / duration) * 100;
        if (this.progress >= 100) {
          this.progress = 100;
          if (!this.isVideo) this.next();
          // for video, (ended) event drives next()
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
