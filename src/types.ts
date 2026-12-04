export const categories = ["Starters", "Mains", "Desserts", "Drinks"] as const;
export type Category = (typeof categories)[number];
export type MenuItem = {
  id: number;
  name: string;
  description: string;
  price: number;
  category: Category;
  image: string;
};
export type Notifications = {
  orderStatuses: boolean;
  passwordChanges: boolean;
  specialOffers: boolean;
  newsletters: boolean;
};
export type Profile = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  avatar: string | null;
  notifications: Notifications;
};
export type RootStackParamList = {
  Onboarding: undefined;
  Home: undefined;
  Profile: undefined;
};
