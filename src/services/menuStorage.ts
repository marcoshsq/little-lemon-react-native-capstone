import * as SQLite from "expo-sqlite";
import { menu } from "../data/menu";
import type { MenuItem } from "../types";
export type MenuResult = { items: MenuItem[]; warning: string | null };
export async function loadMenu(): Promise<MenuResult> {
  const db = await SQLite.openDatabaseAsync("little-lemon-menu.db");
  try {
    await db.execAsync(
      "PRAGMA journal_mode = WAL; CREATE TABLE IF NOT EXISTS menu (id INTEGER PRIMARY KEY, name TEXT NOT NULL, description TEXT NOT NULL, price REAL NOT NULL, category TEXT NOT NULL, image TEXT NOT NULL);",
    );
    await db.withTransactionAsync(async () => {
      for (const item of menu)
        await db.runAsync(
          "INSERT OR REPLACE INTO menu (id, name, description, price, category, image) VALUES (?, ?, ?, ?, ?, ?)",
          item.id,
          item.name,
          item.description,
          item.price,
          item.category,
          item.image,
        );
    });
    const items = await db.getAllAsync<MenuItem>(
      "SELECT * FROM menu ORDER BY id",
    );
    if (!items.length) throw new Error("The menu cache is empty.");
    return { items, warning: null };
  } finally {
    await db.closeAsync();
  }
}
