import Link from 'next/link';
import { Bell } from 'lucide-react';

export function NotificationBell({ count }: { count: number }) {
  return (
    <Link href="/notifications" className="relative p-1.5" aria-label={`Notifications${count > 0 ? `, ${count} unread` : ''}`}>
      <Bell size={20} strokeWidth={1.5} className="text-[var(--wp-text-secondary)]" />
      {count > 0 && (
        <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full
                         bg-[var(--wp-accent)] text-[var(--wp-text-inverse)] text-[10px] font-bold
                         flex items-center justify-center">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </Link>
  );
}
