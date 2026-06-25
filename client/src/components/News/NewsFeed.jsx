import { Newspaper, Globe } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const SIGNAL_LABELS = {
  WATERBORNE_SIGNAL:  { label: 'Waterborne', emoji: '💧' },
  DENGUE_SIGNAL:      { label: 'Dengue',     emoji: '🦟' },
  RESPIRATORY_SIGNAL: { label: 'Respiratory',emoji: '🫁' },
  GENERAL_HEALTH:     { label: 'Health',     emoji: '🏥' },
  NO_SIGNAL:          { label: 'General',    emoji: '📰' },
};

const LANG_LABELS = { bn: 'বাংলা', en: 'EN', mixed: 'BN/EN' };

export default function NewsFeed({ articles = [], limit }) {
  const items = limit ? articles.slice(0, limit) : articles;

  if (!items.length) {
    return (
      <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)' }}>
        <Newspaper size={28} style={{ margin: '0 auto 8px' }} />
        <div>No news articles</div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {items.map((article, i) => {
        const sig = SIGNAL_LABELS[article.nlpCategory] || SIGNAL_LABELS.NO_SIGNAL;
        return (
          <div
            key={article._id || i}
            className="card fade-in"
            style={{ padding: 14, animationDelay: `${i * 0.04}s`, cursor: 'default' }}
          >
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <div style={{
                width: 36, height: 36, flexShrink: 0, borderRadius: 8,
                background: 'var(--bg-elevated)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 18
              }}>
                {sig.emoji}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', lineHeight: 1.5, marginBottom: 6 }}>
                  {article.headline}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span className={`signal-tag ${article.nlpCategory}`}>{sig.label}</span>
                  {article.confidence > 0 && (
                    <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                      {(article.confidence * 100).toFixed(0)}% confidence
                    </span>
                  )}
                  <span style={{ fontSize: 10, color: 'var(--text-muted)', marginLeft: 'auto' }}>
                    {article.districtTag && <span style={{ color: 'var(--brand-primary)' }}>{article.districtTag} · </span>}
                    {article.sourceName}
                  </span>
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>
                  {LANG_LABELS[article.language] || article.language} ·{' '}
                  {article.publishedAt
                    ? formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true })
                    : '—'}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
