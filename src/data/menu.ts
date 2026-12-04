import type { MenuItem } from "../types";
export const menu: MenuItem[] = [
  {
    id: 1,
    name: "Greek Salad",
    description:
      "Crisp lettuce, peppers, olives and creamy feta, finished with our house dressing.",
    price: 12.99,
    category: "Starters",
    image: "salad",
  },
  {
    id: 2,
    name: "Bruschetta",
    description:
      "Grilled sourdough with juicy tomatoes, garlic, fresh basil and olive oil.",
    price: 7.99,
    category: "Starters",
    image: "bruschetta",
  },
  {
    id: 3,
    name: "Grilled Fish",
    description:
      "Tender grilled fish with seasonal vegetables and a bright lemon dressing.",
    price: 20,
    category: "Mains",
    image: "fish",
  },
  {
    id: 4,
    name: "Pasta",
    description:
      "Penne tossed in a rich tomato sauce with fresh basil and parmesan.",
    price: 18.99,
    category: "Mains",
    image: "pasta",
  },
  {
    id: 5,
    name: "Lemon Dessert",
    description:
      "Our signature lemon cake. Soft, sunny and just the right amount of sweet.",
    price: 6.99,
    category: "Desserts",
    image: "lemon",
  },
  {
    id: 6,
    name: "House Lemonade",
    description:
      "Freshly squeezed lemons, a little sweetness and plenty of sunshine. Served chilled.",
    price: 4.99,
    category: "Drinks",
    image: "lemonade",
  },
];
