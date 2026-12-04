import { menu } from "../data/menu";
import type { MenuItem } from "../types";
export type MenuResult = { items: MenuItem[]; warning: string | null };
// Native platforms use SQLite; the web companion reads the identical bundled catalog.
export async function loadMenu(): Promise<MenuResult> {
  return { items: menu, warning: null };
}
