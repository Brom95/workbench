// The helper the checkout already holds: a title becomes an anchor id here.
export function toSlug(title) {
  return String(title).trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
