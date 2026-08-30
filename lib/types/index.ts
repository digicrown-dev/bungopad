// ─── Primitives ───────────────────────────────────────────────────────────────
export type ID = string;
export type ISODateTime = string;
export type Kobo = number; // integer — ₦50.00 = 5000
export type Coins = number; // integer
export type ParagraphID = string; // 'p-a8f3c1k9'

export type ContentType = 'story' | 'article' | 'gist';
export type ReactionType = 'snap' | 'fire' | 'eyes';
export type StoryStatus = 'draft' | 'ongoing' | 'completed' | 'hiatus';
export type PartStatus = 'draft' | 'scheduled' | 'published';
export type StoryType = 'fiction' | 'nonfiction' | 'fanfic' | 'poetry';
export type Audience = 'everyone' | 'teen' | 'mature';
export type Copyright = 'all_rights' | 'cc_by' | 'cc_by_nc' | 'cc_by_nd' | 'cc0';

export type AppTheme = 'dark' | 'light';
export type AccentTheme = 'emerald' | 'ocean' | 'ember' | 'orchid' | 'rose' | 'sand';
export type ReadTheme = 'dark' | 'light' | 'sepia' | 'black';

// ─── Users ────────────────────────────────────────────────────────────────────
export interface AuthorSummary {
  id: ID;
  handle: string;
  displayName: string;
  avatarUrl: string | null;
  verified: boolean;
  isFollowing?: boolean;
}

export interface Author extends AuthorSummary {
  bio: string | null;
  joinedAt: ISODateTime;
  followerCount: number;
  followingCount: number;
  storyCount: number;
  totalReads: number;
}

export interface UserPreferences {
  appTheme: AppTheme;
  accent: AccentTheme;
  readTheme: ReadTheme;
  readFont: 'serif' | 'sans';
  readSize: 1 | 2 | 3 | 4 | 5;
  readSpacing: 1 | 2 | 3;
  ttsVoice: string | null;
  ttsRate: number;
  dataSaver: boolean;
  trackHistory: boolean;
  showMature: boolean;
}

export interface CurrentUser extends AuthorSummary {
  email: string | null;
  phone: string | null;
  isAuthor: boolean;
  isPremium: boolean;
  coinBalance: Coins;
  preferences: UserPreferences;
  unreadNotifications: number;
}

// ─── Story ────────────────────────────────────────────────────────────────────
export interface Season {
  id: ID;
  number: number;
  title: string | null;
  partCount: number;
}

export interface StorySummary {
  id: ID;
  slug: string;
  title: string;
  coverUrl: string | null;
  coverPlaceholderTint: string;
  author: AuthorSummary;
  views: number;
  snaps: number;
  partCount: number;
  seasonCount: number;
  status: StoryStatus;
  type: StoryType;
  genres: string[];
  estimatedMinutes: number;
  isLocked: boolean;
  progress?: number | null; // 0-1
}

export interface Story extends StorySummary {
  description: string;
  language: string;
  tags: string[];
  copyright: Copyright;
  audience: Audience;
  publishedAt: ISODateTime;
  updatedAt: ISODateTime;
  commentCount: number;
  seasons: Season[];
  // NO mainCharacters — author-private
}

// ─── Part / Page / Paragraph ──────────────────────────────────────────────────
export interface PartSummary {
  id: ID;
  number: number;
  title: string;
  seasonNumber: number | null;
  wordCount: number;
  estimatedMinutes: number;
  pageCount: number;
  publishedAt: ISODateTime | null;
  status: PartStatus;
  isLocked: boolean;
  unlockCost: Coins | null;
  isUnlocked: boolean;
  views: number;
  snaps: number;
  commentCount: number;
  progress?: number | null;
}

export interface Part extends PartSummary {
  storyId: ID;
  storySlug: string;
  storyTitle: string;
  insight: string | null;
  pages: PageSummary[];
  next: { partNumber: number; title: string; isLocked: boolean } | null;
  previous: { partNumber: number; title: string } | null;
}

export interface PageSummary {
  number: number;
  wordCount: number;
  firstWords: string;
}

export interface Paragraph {
  id: ParagraphID; // stable across edits
  kind: 'text' | 'quote' | 'heading2' | 'heading3' | 'list' | 'scene_break' | 'image' | 'poll';
  html?: string; // sanitised: <strong> <em> <a>
  items?: string[]; // list
  imageUrl?: string;
  imageAlt?: string;
  pollId?: ID;
  commentCount: number;
  hasUserComment: boolean;
}

export interface PageStats {
  views: number;
  snaps: number;
  commentCount: number;
  userSnapped: boolean;
}

export interface Page {
  partId: ID;
  number: number;
  total: number;
  paragraphs: Paragraph[];
  stats: PageStats;
  isPreviewTruncated: boolean; // true = PaywallGate follows
}

// ─── Feed ─────────────────────────────────────────────────────────────────────
export interface ReactionCounts { snap: number; fire: number; eyes: number; }

interface FeedItemBase {
  id: ID;
  author: AuthorSummary;
  publishedAt: ISODateTime;
  reactions: ReactionCounts;
  userReaction: ReactionType | null;
  commentCount: number;
  isBookmarked: boolean;
}

export interface ChapterFeedItem extends FeedItemBase {
  type: 'chapter';
  story: StorySummary;
  part: {
    id: ID; number: number; title: string; seasonNumber: number | null;
    insight: string | null; estimatedMinutes: number; isLocked: boolean;
    unlockCost: Coins | null;
  };
  href: string;
}

export interface ArticleFeedItem extends FeedItemBase {
  type: 'article';
  slug: string; title: string; excerpt: string;
  headerImageUrl: string | null; estimatedMinutes: number; tags: string[];
  href: string;
}

export interface GistFeedItem extends FeedItemBase {
  type: 'gist';
  body: string; // ≤ 2000 chars
  imageUrl: string | null;
  href: string;
}

export type FeedItem = ChapterFeedItem | ArticleFeedItem | GistFeedItem;

// ─── Engagement ───────────────────────────────────────────────────────────────
export interface Comment {
  id: ID;
  target: { type: 'page'; pageId: ID } | { type: 'paragraph'; paragraphId: ParagraphID };
  quotedText: string | null;
  author: AuthorSummary;
  body: string;
  createdAt: ISODateTime;
  editedAt: ISODateTime | null;
  snaps: number;
  userSnapped: boolean;
  replies: Comment[];
  replyCount: number;
  isAuthorReply: boolean;
  status: 'visible' | 'hidden_by_author' | 'orphaned' | 'deleted';
  isPinned: boolean;
}

export interface Poll {
  id: ID; question: string;
  options: { id: ID; text: string; votes: number }[];
  totalVotes: number;
  multipleChoice: boolean;
  closesAt: ISODateTime | null;
  isClosed: boolean;
}

export interface Bookmark {
  id: ID;
  kind: 'story' | 'part' | 'paragraph';
  story: StorySummary;
  part?: PartSummary;
  paragraphId?: ParagraphID;
  quotedText?: string;
  createdAt: ISODateTime;
}

// ─── Money ────────────────────────────────────────────────────────────────────
export interface WalletBalance { coins: Coins; nairaEquivalent: Kobo; }

export interface CoinTransaction {
  id: ID;
  kind: 'purchase' | 'unlock' | 'refund' | 'bonus';
  coinDelta: number; // signed
  balanceAfter: Coins;
  nairaAmount: Kobo | null;
  description: string;
  relatedPart?: { storyTitle: string; partNumber: number; partTitle: string };
  createdAt: ISODateTime;
}

export interface CoinPack { id: ID; coins: Coins; priceKobo: Kobo; bestValue: boolean; bonusCoins: Coins; }

export interface Entitlements {
  isPremium: boolean;
  premiumUntil: ISODateTime | null;
  unlockedPartIds: ID[];
  canDownloadOffline: boolean;
  availableAccents: string[];
}

export interface AuthorEarnings {
  available: Kobo; pending: Kobo; processing: Kobo; lifetime: Kobo;
  pendingClearsAt: ISODateTime | null;
  period: { from: ISODateTime; to: ISODateTime };
  channels: {
    ads: { amount: Kobo; impressions: number; rpmKobo: Kobo; deltaPercent: number };
    unlocks: { amount: Kobo; count: number; deltaPercent: number };
    readTime: { amount: Kobo; authorMinutes: number; poolMinutes: number; poolSizeKobo: Kobo; deltaPercent: number };
  };
  canWithdraw: boolean;
  withdrawBlockedReason: 'kyc_required' | 'below_minimum' | 'limit_reached' | 'compliance_hold' | null;
  minimumWithdrawal: Kobo;
}

export interface PayoutRequest {
  id: ID; reference: string; amount: Kobo; feeKobo: Kobo; netKobo: Kobo;
  destination: { bankName: string; accountNumberMasked: string; accountName: string };
  status: 'pending' | 'processing' | 'paid' | 'failed' | 'reversed';
  failureReason: string | null;
  requestedAt: ISODateTime; completedAt: ISODateTime | null;
  expectedArrival: ISODateTime | null;
}

// ─── Reading Progress ─────────────────────────────────────────────────────────
export interface ReadingProgress {
  storyId: ID; partId: ID;
  paragraphId: ParagraphID;
  pageNumber: number;
  percentIntoPart: number; // 0-1
  updatedAt: ISODateTime;
  deviceId: string;
}

export interface ReadingProgressItem extends ReadingProgress {
  story: StorySummary;
  part: PartSummary;
}

export interface ReadTimeBatch {
  entries: { partId: ID; pageNumber: number; seconds: number; occurredAt: ISODateTime; viaTTS: boolean }[];
  deviceId: string;
}

// ─── Publication Records ──────────────────────────────────────────────────────
export interface PublicationRecord {
  id: ID; version: number;
  digest: string; // 64 hex chars
  contentHash: string;
  story: { id: ID; slug: string; title: string };
  part: { id: ID; number: number; title: string };
  author: { id: ID; handle: string; displayName: string };
  wordCount: number;
  publishedAt: ISODateTime; recordedAt: ISODateTime;
  supersededBy: ID | null;
  pdfUrl: string; verifyUrl: string;
}

// ─── Notifications ────────────────────────────────────────────────────────────
export interface Notification {
  id: ID;
  type: 'new_part' | 'reply' | 'reaction' | 'follow' | 'author_milestone' | 'earning' | 'payout' | 'unlock' | 'system';
  title: string; body: string;
  href: string;
  actor: AuthorSummary | null;
  groupedCount: number; // 1 = ungrouped
  isRead: boolean;
  createdAt: ISODateTime;
}

// ─── Pagination ───────────────────────────────────────────────────────────────
export interface Paginated<T> {
  items: T[];
  nextCursor: string | null;
  hasMore: boolean;
}

// ─── API Error ────────────────────────────────────────────────────────────────
export interface ApiError {
  error: {
    code: string; message: string; field?: string;
    retryable: boolean; retryAfterSeconds?: number;
    details?: Record<string, unknown>;
  };
}

// ─── Ad Slots ─────────────────────────────────────────────────────────────────
export type AdPlacement = 'feed-inline' | 'chapter-end' | 'story-detail' | 'dashboard-rail';
