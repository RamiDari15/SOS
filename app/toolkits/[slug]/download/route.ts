import { findTemplate, templateMarkdown } from "../../toolkit-data";

/** Download of a toolkit template as an editable Markdown file, built from the words in /admin. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const t = findTemplate((await params).slug);
  if (!t) return new Response("Template not found", { status: 404 });
  return new Response(templateMarkdown(t), {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "content-disposition": `attachment; filename="${t.slug}.md"`,
      "cache-control": "public, max-age=300",
    },
  });
}
