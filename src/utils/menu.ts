import type { Category, MenuItem } from "../types";
export function filterMenu(
  items: MenuItem[],
  query: string,
  selected: Category[],
) {
  const term = query.trim().toLocaleLowerCase();
  return items.filter(
    (item) =>
      (!selected.length || selected.includes(item.category)) &&
      `${item.name} ${item.description}`.toLocaleLowerCase().includes(term),
  );
}
