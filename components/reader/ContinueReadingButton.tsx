import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

interface Props {
  storySlug: string;
  partNum: number;
  pageNo: number;
  totalPages: number;
  nextPartLocked: boolean;
  nextPartTitle: string;
  nextPartCost: number;
  isLastPublishedPart: boolean;
}

export function ContinueReadingButton({
  storySlug, partNum, pageNo, totalPages,
  nextPartLocked, nextPartTitle, nextPartCost, isLastPublishedPart,
}: Props) {

  // More pages in this Part
  if (pageNo < totalPages) {
    return (
      <Link
        href={`/story/${storySlug}/${partNum}/${pageNo + 1}`}
        className="block w-full text-center bg-[var(--wp-accent)] text-[var(--wp-text-inverse)]
                   py-3.5 px-6 rounded-[var(--wp-radius-md)] font-bold text-base
                   hover:bg-[var(--wp-accent-hover)] transition-colors duration-[var(--wp-motion-quick)]"
      >
        Continue reading <ArrowRight size={16} className="inline ml-1" />
      </Link>
    );
  }

  // Last page — next part free
  if (!isLastPublishedPart && !nextPartLocked) {
    return (
      <Link
        href={`/story/${storySlug}/${partNum + 1}/1`}
        className="block w-full text-center bg-[var(--wp-accent)] text-[var(--wp-text-inverse)]
                   py-3.5 px-6 rounded-[var(--wp-radius-md)] font-bold text-base
                   hover:bg-[var(--wp-accent-hover)] transition-colors duration-[var(--wp-motion-quick)]"
      >
        Next chapter: {nextPartTitle} <ArrowRight size={16} className="inline ml-1" />
      </Link>
    );
  }

  // Last page — next part locked
  if (!isLastPublishedPart && nextPartLocked) {
    return (
      <a
        href={`/wallet?unlock=next&return=/story/${storySlug}/${partNum + 1}`}
        className="block w-full text-center bg-[var(--wp-coin-subtle)] text-[var(--wp-coin)]
                   border border-[var(--wp-coin)]/30 py-3.5 px-6 rounded-[var(--wp-radius-md)]
                   font-bold text-base hover:bg-[var(--wp-coin)]/20 transition-colors"
      >
        Unlock next chapter · ⟡ {nextPartCost}
      </a>
    );
  }

  // All caught up
  return (
    <div className="text-center py-3 text-[var(--wp-text-muted)] text-sm">
      You&apos;re all caught up! Follow the author for new chapters.
    </div>
  );
}
