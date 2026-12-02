/*
 * Hands a search from the top bar to the Discover page: the top bar sets
 * it just before going to /discover, and Discover takes it once as its
 * starting search.
 */
let pending = "";

export function setPendingSearch(q: string) {
  pending = q;
}

export function takePendingSearch() {
  const q = pending;
  pending = "";
  return q;
}
