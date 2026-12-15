import { jsonLd, type SchemaGraph } from "@/lib/schema";

/** Server-rendered JSON-LD. Pass one object or an array of schema graphs. */
export function JsonLd({ data }: { data: SchemaGraph | Array<SchemaGraph | null | undefined> }) {
  const cleaned = Array.isArray(data) ? data.filter((item): item is SchemaGraph => Boolean(item)) : data;
  if (Array.isArray(cleaned) && cleaned.length === 0) return null;
  return (
    <script
      type="application/ld+json"
      // JSON-LD is generated from our own typed content, never from user gift messages.
      dangerouslySetInnerHTML={{ __html: jsonLd(cleaned) }}
    />
  );
}
