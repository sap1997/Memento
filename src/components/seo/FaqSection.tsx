export interface FaqItem {
  question: string;
  answer: string;
}

/** Visible FAQ accordion-free list. Pair with FAQPage schema only when answers are on-page. */
export function FaqSection({
  id = "faqs",
  title = "Frequently asked questions",
  items,
}: {
  id?: string;
  title?: string;
  items: readonly FaqItem[];
}) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby={id} className="mt-16">
      <h2 id={id} className="font-display text-display-md text-plum-900">
        {title}
      </h2>
      <dl className="mt-8 divide-y divide-line rounded-panel bg-white ring-1 ring-line">
        {items.map((item) => (
          <div key={item.question} className="px-5 py-5 sm:px-7">
            <dt className="font-display text-xl text-plum-900">{item.question}</dt>
            <dd className="mt-2 text-[1.0625rem] leading-relaxed text-ink-muted">{item.answer}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
