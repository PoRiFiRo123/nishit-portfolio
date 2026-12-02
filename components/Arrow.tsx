export default function Arrow({ dir = 'right' }: { dir?: 'right' | 'left' }) {
  return (
    <svg className="arrow" viewBox="0 0 20 20" aria-hidden="true" style={dir === 'left' ? { transform: 'scaleX(-1)' } : undefined}>
      <path d="M4 10h11M11 5l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
