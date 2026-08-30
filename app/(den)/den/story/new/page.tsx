'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { generateSlug } from '@/lib/utils';
import { Upload } from 'lucide-react';

const GENRES = [
  'Romance', 'Urban Fantasy', 'Sci-Fi', 'Crime & Thriller',
  'Horror', 'Action & Adventure', 'Drama', 'Comedy',
  'Historical', 'Mystery', 'Young Adult', 'Spiritual & Religious',
  'Politics & Society', 'Tech & Business', 'Lifestyle', 'Poetry', 'Memoir', 'Fanfic',
];

const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'pcm', label: 'Nigerian Pidgin' },
  { value: 'yo', label: 'Yoruba' },
  { value: 'ig', label: 'Igbo' },
  { value: 'ha', label: 'Hausa' },
  { value: 'fr', label: 'French' },
  { value: 'sw', label: 'Swahili' },
  { value: 'other', label: 'Other' },
];

export default function NewStoryPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [language, setLanguage] = useState('en');
  const [storyType, setStoryType] = useState<'fiction' | 'nonfiction' | 'fanfic' | 'poetry'>('fiction');
  const [genres, setGenres] = useState<string[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [copyright, setCopyright] = useState('all_rights');
  const [audience, setAudience] = useState<'everyone' | 'teen' | 'mature'>('everyone');

  const slug = generateSlug(title);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase.from('stories').upsert({
      id: savedId ?? undefined,
      author_id: user.id,
      title,
      slug,
      description,
      language,
      story_type: storyType,
      genres,
      tags,
      copyright,
      audience,
      status: 'draft',
    }, { onConflict: 'id' }).select('id').single();

    setSaving(false);
    if (!error && data) {
      setSavedId(data.id);
      router.push(`/den/story/${data.id}/parts`);
    }
  }

  function toggleGenre(g: string) {
    setGenres(prev =>
      prev.includes(g)
        ? prev.filter(x => x !== g)
        : prev.length < 3 ? [...prev, g] : prev
    );
  }

  function addTag(e: React.KeyboardEvent) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const tag = tagInput.trim().slice(0, 30);
      if (tag && !tags.includes(tag) && tags.length < 15) {
        setTags(prev => [...prev, tag]);
        setTagInput('');
      }
    }
  }

  return (
    <form onSubmit={handleSave} className="max-w-[var(--wp-container-form)] mx-auto flex flex-col gap-6 pb-16">
      <div className="flex items-center justify-between">
        <h1 className="font-display font-black text-2xl text-[var(--wp-text)]">New story</h1>
        <div className="flex items-center gap-2">
          <span className="text-xs text-[var(--wp-text-muted)]">{saving ? 'Saving…' : savedId ? 'Saved ✓' : ''}</span>
          <button
            type="submit"
            className="bg-[var(--wp-accent)] text-[var(--wp-text-inverse)] px-4 py-2 rounded-[var(--wp-radius-md)]
                       text-sm font-bold hover:bg-[var(--wp-accent-hover)] transition-colors"
          >
            Save &amp; add chapters
          </button>
        </div>
      </div>

      {/* Cover upload */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-[var(--wp-text)]">Cover image</label>
        <div className="border-2 border-dashed border-[var(--wp-border)] rounded-[var(--wp-radius-lg)] p-8
                        flex flex-col items-center gap-2 cursor-pointer hover:border-[var(--wp-accent)]/50 transition-colors"
             style={{ aspectRatio: '1/1.414', maxWidth: 200 }}>
          <Upload size={24} className="text-[var(--wp-text-muted)]" />
          <span className="text-xs text-[var(--wp-text-muted)] text-center">Upload cover<br/>(A4 ratio)</span>
        </div>
        <p className="text-xs text-[var(--wp-text-muted)]">Min 1240×1754px, max 8MB. JPEG, PNG or WebP.</p>
      </div>

      {/* Title */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="title" className="text-sm font-medium text-[var(--wp-text)]">Title <span className="text-[var(--wp-danger)]">*</span></label>
        <input id="title" type="text" value={title} onChange={e => setTitle(e.target.value)} required maxLength={120}
               className="bg-[var(--wp-surface-sunken)] border border-[var(--wp-border)] rounded-[var(--wp-radius-md)]
                          px-3 py-2.5 text-sm text-[var(--wp-text)] focus:outline-none focus:ring-2 focus:ring-[var(--wp-focus)]"
               placeholder="Your story title" />
        {title && <p className="text-xs text-[var(--wp-text-muted)]">URL: bungopad.com/story/{slug}</p>}
      </div>

      {/* Description */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="description" className="text-sm font-medium text-[var(--wp-text)]">Description <span className="text-[var(--wp-danger)]">*</span></label>
        <textarea id="description" value={description} onChange={e => setDescription(e.target.value)} required
                  minLength={50} maxLength={2000} rows={5}
                  className="bg-[var(--wp-surface-sunken)] border border-[var(--wp-border)] rounded-[var(--wp-radius-md)]
                             px-3 py-2.5 text-sm text-[var(--wp-text)] focus:outline-none focus:ring-2 focus:ring-[var(--wp-focus)] resize-none"
                  placeholder="The blurb readers judge by. Make it count (50–2000 chars)." />
        <p className="text-xs text-[var(--wp-text-muted)] text-right">{description.length}/2000</p>
      </div>

      {/* Language */}
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-[var(--wp-text)]">Language <span className="text-[var(--wp-danger)]">*</span></label>
        <select value={language} onChange={e => setLanguage(e.target.value)}
                className="bg-[var(--wp-surface-sunken)] border border-[var(--wp-border)] rounded-[var(--wp-radius-md)]
                           px-3 py-2.5 text-sm text-[var(--wp-text)] focus:outline-none focus:ring-2 focus:ring-[var(--wp-focus)]">
          {LANGUAGES.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
        </select>
      </div>

      {/* Story type */}
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-[var(--wp-text)]">Story type <span className="text-[var(--wp-danger)]">*</span></label>
        <div className="flex flex-wrap gap-2">
          {(['fiction', 'nonfiction', 'fanfic', 'poetry'] as const).map(t => (
            <button key={t} type="button" onClick={() => setStoryType(t)}
                    className={`px-4 py-2 rounded-[var(--wp-radius-md)] text-sm font-medium capitalize transition-colors ${
                      storyType === t
                        ? 'bg-[var(--wp-accent)] text-[var(--wp-text-inverse)]'
                        : 'border border-[var(--wp-border)] text-[var(--wp-text-secondary)] hover:bg-[var(--wp-surface-raised)]'
                    }`}>
              {t === 'nonfiction' ? 'Non-fiction' : t}
            </button>
          ))}
        </div>
      </div>

      {/* Genres */}
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-[var(--wp-text)]">Genre <span className="text-[var(--wp-danger)]">*</span> <span className="text-[var(--wp-text-muted)] font-normal">(up to 3)</span></label>
        <div className="flex flex-wrap gap-2">
          {GENRES.map(g => (
            <button key={g} type="button" onClick={() => toggleGenre(g)}
                    className={`px-3 py-1.5 rounded-[var(--wp-radius-full)] text-xs font-medium transition-colors ${
                      genres.includes(g)
                        ? 'bg-[var(--wp-accent-subtle)] text-[var(--wp-accent)] border border-[var(--wp-accent)]/40'
                        : 'border border-[var(--wp-border)] text-[var(--wp-text-secondary)] hover:border-[var(--wp-accent)]/40'
                    }`}>
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Tags */}
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-[var(--wp-text)]">Tags <span className="text-[var(--wp-text-muted)] font-normal">(up to 15)</span></label>
        <div className="flex flex-wrap gap-2 p-2 bg-[var(--wp-surface-sunken)] border border-[var(--wp-border)] rounded-[var(--wp-radius-md)] min-h-[44px]">
          {tags.map(tag => (
            <span key={tag} className="flex items-center gap-1 px-2 py-0.5 bg-[var(--wp-surface-raised)] rounded-[var(--wp-radius-sm)] text-xs text-[var(--wp-text)]">
              {tag}
              <button type="button" onClick={() => setTags(prev => prev.filter(t => t !== tag))} className="text-[var(--wp-text-muted)] hover:text-[var(--wp-danger)]">×</button>
            </span>
          ))}
          <input value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={addTag}
                 placeholder={tags.length < 15 ? 'Add tag, press Enter' : ''}
                 className="flex-1 min-w-[120px] bg-transparent text-sm text-[var(--wp-text)] focus:outline-none placeholder:text-[var(--wp-text-muted)]" />
        </div>
      </div>

      {/* Copyright */}
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-[var(--wp-text)]">Copyright <span className="text-[var(--wp-danger)]">*</span></label>
        <select value={copyright} onChange={e => setCopyright(e.target.value)}
                className="bg-[var(--wp-surface-sunken)] border border-[var(--wp-border)] rounded-[var(--wp-radius-md)]
                           px-3 py-2.5 text-sm text-[var(--wp-text)] focus:outline-none focus:ring-2 focus:ring-[var(--wp-focus)]">
          <option value="all_rights">All rights reserved</option>
          <option value="cc_by">CC BY — Free to share and adapt with credit</option>
          <option value="cc_by_nc">CC BY-NC — Non-commercial use only</option>
          <option value="cc_by_nd">CC BY-ND — No derivatives</option>
          <option value="cc0">Public domain (CC0)</option>
        </select>
      </div>

      {/* Main characters — author private */}
      <div className="flex flex-col gap-2 p-4 bg-[var(--wp-surface-sunken)] rounded-[var(--wp-radius-lg)] border border-[var(--wp-border)]">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-[var(--wp-text)]">Main characters</label>
          <span className="text-xs text-[var(--wp-text-muted)] bg-[var(--wp-surface-raised)] px-2 py-0.5 rounded">Only you can see this</span>
        </div>
        <p className="text-xs text-[var(--wp-text-muted)]">Your private bible — keep continuity across chapters. Never shown to readers.</p>
        <button type="button"
                className="text-sm text-[var(--wp-accent)] text-left hover:underline">
          + Add character
        </button>
      </div>

      {/* Target audience */}
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-[var(--wp-text)]">Target audience <span className="text-[var(--wp-danger)]">*</span></label>
        <div className="flex gap-2">
          {(['everyone', 'teen', 'mature'] as const).map(a => (
            <button key={a} type="button" onClick={() => setAudience(a)}
                    className={`flex-1 py-2 rounded-[var(--wp-radius-md)] text-sm font-medium capitalize transition-colors ${
                      audience === a
                        ? 'bg-[var(--wp-accent)] text-[var(--wp-text-inverse)]'
                        : 'border border-[var(--wp-border)] text-[var(--wp-text-secondary)] hover:bg-[var(--wp-surface-raised)]'
                    }`}>
              {a === 'everyone' ? 'Everyone' : a === 'teen' ? 'Teen (13+)' : 'Mature (18+)'}
            </button>
          ))}
        </div>
        {audience === 'mature' && (
          <p className="text-xs text-[var(--wp-warning)]">Mature stories show an age-gate and are excluded from editorial picks.</p>
        )}
      </div>
    </form>
  );
}
