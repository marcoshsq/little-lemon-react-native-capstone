import { loadMenu } from "../src/services/menuStorage";
import { menu } from "../src/data/menu";
import * as SQLite from "expo-sqlite";
// Run the production repository's SQL against a real SQLite engine on Node.
// The Expo bridge is adapted, so this does not claim to be a native-device test.
jest.mock("expo-sqlite", () => {
  const { DatabaseSync } = jest.requireActual("node:sqlite");
  return {
    openDatabaseAsync: jest.fn(async () => {
      const engine = new DatabaseSync(":memory:");
      return {
        execAsync: async (sql: string) => engine.exec(sql),
        runAsync: async (sql: string, ...params: (string | number)[]) =>
          engine.prepare(sql).run(...params),
        getAllAsync: async (sql: string) => engine.prepare(sql).all(),
        withTransactionAsync: async (callback: () => Promise<void>) => {
          engine.exec("BEGIN");
          try {
            await callback();
            engine.exec("COMMIT");
          } catch (e) {
            engine.exec("ROLLBACK");
            throw e;
          }
        },
        closeAsync: jest.fn(async () => engine.close()),
      };
    }),
  };
});
test("production SQL creates, seeds, and reads the complete menu using a real SQLite engine", async () => {
  expect((await loadMenu()).items).toEqual(menu);
});
test("open failure is propagated for the screen fallback", async () => {
  jest
    .mocked(SQLite.openDatabaseAsync)
    .mockRejectedValueOnce(new Error("Unavailable"));
  await expect(loadMenu()).rejects.toThrow("Unavailable");
});
test("database connection is closed even when a write fails", async () => {
  const db = await SQLite.openDatabaseAsync(":memory:");
  jest.spyOn(db, "runAsync").mockRejectedValueOnce(new Error("Disk full"));
  jest.mocked(SQLite.openDatabaseAsync).mockResolvedValueOnce(db);
  await expect(loadMenu()).rejects.toThrow("Disk full");
  expect(db.closeAsync).toHaveBeenCalledTimes(1);
});
