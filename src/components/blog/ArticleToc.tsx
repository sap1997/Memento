export function ArticleToc({ items }: { items: ReadonlyArray<{ id: string; label: string }> }) {
  if (items.length < 3) return null;
  return (
    <nav aria-label="Table of contents" className="rounded-panel bg-white p-5 ring-1 ring-line sm:p-6">
      <p className="eyebrow text-coral-700">In this guide</p>
      <ol className="mt-4 space-y-2.5">
        {items.map((item, index) => (
          <li key={item.id}>
            <a href={`#${item.id}`} className="text-sm font-bold text-plum-900 hover:text-coral-700">
              <span className="mr-2 text-ink-subtle">{index + 1}.</span>
              {item.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
