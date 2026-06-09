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
import { StoryBadge, StoryGroup, StoryPoll, StoryPollOption, StoryShape } from '../../models/story.model';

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
  @Input() showLike = false;
  @Input() showShare = false;
  @Input() showBadges = true;
  /** Global fallback badges shown on every slide that has no per-item badges defined. */
  @Input() badges: StoryBadge[] = [];
  @Output() closed = new EventEmitter<void>();
  @Output() liked = new EventEmitter<{ group: StoryGroup; itemIndex: number; liked: boolean }>();
  @Output() shared = new EventEmitter<{ group: StoryGroup; itemIndex: number }>();
  @Output() badgeClicked = new EventEmitter<{ badge: StoryBadge; group: StoryGroup; itemIndex: number }>();
  @Output() shapeClicked = new EventEmitter<{ shape: StoryShape; group: StoryGroup; itemIndex: number }>();
  @Output() pollVoted = new EventEmitter<{ poll: StoryPoll; optionId: string; group: StoryGroup; itemIndex: number }>();

  groupIndex = 0;
  itemIndex = 0;
  progress = 0;

  likedSet = new Set<string>();
  /** key: `${groupIndex}-${itemIndex}` → voted option id */
  private pollVotes = new Map<string, string>();

  private paused = false;
  private isVideo = false;
  private videoEl: HTMLVideoElement | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private holdTimeout: ReturnType<typeof setTimeout> | null = null;
  private isHolding = false;
  private isPointerDown = false;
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

  /** Badges for the current slide: per-item badges take priority over global badges. */
  get activeBadges(): StoryBadge[] {
    if (!this.showBadges) return [];
    const itemBadges = this.currentGroup.items[this.itemIndex].badges;
    return itemBadges ?? this.badges;
  }

  get currentItem() {
    return this.currentGroup.items[this.itemIndex];
  }

  get pollKey(): string {
    return `${this.groupIndex}-${this.itemIndex}`;
  }

  get currentVotedId(): string | null {
    return this.pollVotes.get(this.pollKey) ?? null;
  }

  /** True when the current slide has a poll the user hasn't answered yet — blocks progress */
  get isPollBlocking(): boolean {
    return !!this.currentItem.poll && !this.currentVotedId;
  }

  pollTotal(poll: StoryPoll): number {
    const base = poll.options.reduce((sum, o) => sum + (o.votes ?? 0), 0);
    return base + (this.currentVotedId ? 1 : 0);
  }

  pollPercent(poll: StoryPoll, option: StoryPollOption): number {
    const total = this.pollTotal(poll);
    if (!total) return 0;
    const v = (option.votes ?? 0) + (this.currentVotedId === option.id ? 1 : 0);
    return Math.round((v / total) * 100);
  }

  votePoll(event: Event, optionId: string): void {
    event.stopPropagation();
    if (this.currentVotedId) return;
    this.pollVotes.set(this.pollKey, optionId);
    this.pollVoted.emit({ poll: this.currentItem.poll!, optionId, group: this.currentGroup, itemIndex: this.itemIndex });
    this.cdr.markForCheck();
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
    this.isPointerDown = true;
    this.isHolding = false;
    this.holdTimeout = setTimeout(() => {
      this.isHolding = true;
      this.paused = true;
      if (this.videoEl) this.videoEl.pause();
      this.cdr.markForCheck();
    }, 200);
  }

  onPointerUp(side: 'left' | 'right'): void {
    if (!this.isPointerDown) return; // ignore pointerleave from hover with no press
    this.isPointerDown = false;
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

  get likeKey(): string {
    return `${this.groupIndex}-${this.itemIndex}`;
  }

  get isLiked(): boolean {
    return this.likedSet.has(this.likeKey);
  }

  toggleLike(event: Event): void {
    event.stopPropagation();
    const key = this.likeKey;
    if (this.likedSet.has(key)) {
      this.likedSet.delete(key);
    } else {
      this.likedSet.add(key);
    }
    this.liked.emit({ group: this.currentGroup, itemIndex: this.itemIndex, liked: this.likedSet.has(key) });
    this.cdr.markForCheck();
  }

  share(event: Event): void {
    event.stopPropagation();
    this.paused = true;
    if (this.videoEl) this.videoEl.pause();
    this.cdr.markForCheck();
    this.shared.emit({ group: this.currentGroup, itemIndex: this.itemIndex });
    setTimeout(() => {
      this.paused = false;
      if (this.videoEl) this.videoEl.play();
      this.cdr.markForCheck();
    }, 3000);
  }

  onBadgeClick(event: Event, badge: StoryBadge): void {
    event.stopPropagation();
    this.badgeClicked.emit({ badge, group: this.currentGroup, itemIndex: this.itemIndex });
  }

  onShapeClick(event: Event, shape: StoryShape): void {
    event.stopPropagation();
    this.paused = true;
    if (this.videoEl) this.videoEl.pause();
    this.shapeClicked.emit({ shape, group: this.currentGroup, itemIndex: this.itemIndex });
    if (shape.action?.type === 'url') {
      window.open(shape.action.payload, '_blank', 'noopener,noreferrer');
    }
    setTimeout(() => {
      this.paused = false;
      if (this.videoEl) this.videoEl.play();
      this.cdr.markForCheck();
    }, 1500);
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
      if (!this.paused && !this.isPollBlocking) {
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
