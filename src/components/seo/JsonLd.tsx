/**
 * Structured data.
 *
 * Server component, so the JSON ships in the initial HTML where crawlers
 * actually read it. The content is our own serialised object, never user
 * input, so there is nothing here for an injection to ride in on — but the
 * `<` escape keeps it safe even if that ever changes.
 */
export default function JsonLd({ data }: { data: object | null }) {
  if (!data) return null;
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
