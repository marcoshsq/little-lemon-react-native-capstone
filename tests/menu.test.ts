import { filterMenu } from "../src/utils/menu";
import { menu } from "../src/data/menu";
test("all categories are available without filters", () =>
  expect(filterMenu(menu, "", [])).toHaveLength(6));
test("search ignores case and surrounding whitespace", () =>
  expect(filterMenu(menu, "  GREEK ", []).map((x) => x.name)).toEqual([
    "Greek Salad",
  ]));
test("search includes ingredients", () =>
  expect(filterMenu(menu, "parmesan", []).map((x) => x.name)).toEqual([
    "Pasta",
  ]));
test("multiple categories combine with OR, search combines with AND", () => {
  expect(filterMenu(menu, "", ["Mains", "Drinks"])).toHaveLength(3);
  expect(filterMenu(menu, "lemon", ["Desserts"])).toHaveLength(1);
  expect(filterMenu(menu, "salad", ["Desserts"])).toEqual([]);
});
test("no match and SQL-like input are ordinary empty searches", () => {
  expect(filterMenu(menu, "nonexistent", [])).toEqual([]);
  expect(filterMenu(menu, "'; DROP TABLE menu; --", [])).toEqual([]);
});
