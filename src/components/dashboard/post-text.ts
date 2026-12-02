/*
 * Helpers for post text written with the post editor (kept apart from the
 * editor itself, so pages can use them without loading the editor).
 */

/** The plain words of a post's HTML (for previews and "is it empty?"). */
export function plainText(html: string) {
  return html
    .replace(/<\/(p|li|blockquote)>/g, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}
