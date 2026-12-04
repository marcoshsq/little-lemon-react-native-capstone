import { memo, useCallback, useEffect, useMemo, useState } from "react";
import Feather from "@expo/vector-icons/Feather";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Avatar, Body, Button, Logo, Notice, ui } from "../components/ui";
import { Hero } from "../components/Hero";
import { useProfile } from "../context/ProfileContext";
import { loadMenu } from "../services/menuStorage";
import { menu as fallbackMenu } from "../data/menu";
import { foodImages } from "../data/images";
import { filterMenu } from "../utils/menu";
import {
  categories,
  type Category,
  type MenuItem,
  type RootStackParamList,
} from "../types";
import { theme as t } from "../theme";
const MenuRow = memo(function MenuRow({ item }: { item: MenuItem }) {
  return (
    <View style={s.menuRow}>
      <View style={s.menuText}>
        <Text style={s.itemName}>{item.name}</Text>
        <Body style={s.itemDescription}>{item.description}</Body>
        <Text style={s.price}>${item.price.toFixed(2)}</Text>
      </View>
      <Image
        source={foodImages[item.image]}
        style={s.itemImage}
        accessibilityLabel={item.name}
      />
    </View>
  );
});
export function HomeScreen({
  navigation,
}: NativeStackScreenProps<RootStackParamList, "Home">) {
  const { profile } = useProfile();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Category[]>([]);
  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await loadMenu();
      setItems(result.items);
      setError(result.warning || "");
    } catch {
      setItems(fallbackMenu);
      setError(
        "Your menu cache is unavailable. Showing the full offline menu.",
      );
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void refresh();
  }, [refresh]);
  const visible = useMemo(
    () => filterMenu(items, query, selected),
    [items, query, selected],
  );
  const renderItem = useCallback(
    ({ item }: { item: MenuItem }) => <MenuRow item={item} />,
    [],
  );
  const toggle = (category: Category) =>
    setSelected((current) =>
      current.includes(category)
        ? current.filter((item) => item !== category)
        : [...current, category],
    );
  return (
    <SafeAreaView style={ui.screen}>
      <View style={ui.shell}>
        <FlatList
          data={loading ? [] : visible}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 24 }}
          ListHeaderComponent={
            <>
              <View style={s.header}>
                <Logo />
                {profile ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Open profile"
                    onPress={() => navigation.navigate("Profile")}
                    style={({ pressed }) => [
                      s.profileButton,
                      pressed && { opacity: 0.65 },
                    ]}
                  >
                    <Avatar profile={profile} />
                  </Pressable>
                ) : null}
              </View>
              <Hero>
                <View style={s.search}>
                  <Feather
                    name="search"
                    size={22}
                    color={t.colors.green}
                    style={s.searchIcon}
                    accessible={false}
                  />
                  <TextInput
                    accessibilityLabel="Search menu"
                    placeholder="Search dishes, ingredients…"
                    placeholderTextColor={t.colors.muted}
                    value={query}
                    onChangeText={setQuery}
                    autoCorrect={false}
                    style={s.searchInput}
                    returnKeyType="search"
                  />
                  {query ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Clear search"
                      onPress={() => setQuery("")}
                      style={s.clear}
                    >
                      <Feather
                        name="x"
                        size={22}
                        color={t.colors.green}
                        accessible={false}
                      />
                    </Pressable>
                  ) : null}
                </View>
              </Hero>
              <View style={s.breakdown}>
                <Text style={ui.eyebrow}>FRESH FROM OUR KITCHEN</Text>
                <View style={s.menuTitleRow}>
                  <Text accessibilityRole="header" style={ui.heading}>
                    Our menu
                  </Text>
                  <Body style={s.small}>Made with love, daily.</Body>
                </View>
                <View style={s.chips}>
                  {categories.map((category) => (
                    <Pressable
                      key={category}
                      accessibilityRole="button"
                      accessibilityLabel={category}
                      accessibilityState={{
                        selected: selected.includes(category),
                      }}
                      onPress={() => toggle(category)}
                      style={({ pressed }) => [
                        s.chip,
                        selected.includes(category) && s.chipSelected,
                        pressed && { opacity: 0.65 },
                      ]}
                    >
                      <Text
                        style={[
                          s.chipText,
                          selected.includes(category) && s.chipTextSelected,
                        ]}
                      >
                        {selected.includes(category) ? "✓ " : ""}
                        {category}
                      </Text>
                    </Pressable>
                  ))}
                </View>
                <Text accessibilityLiveRegion="polite" style={s.count}>
                  {loading
                    ? "Preparing your menu…"
                    : `${visible.length} ${visible.length === 1 ? "dish" : "dishes"}${selected.length ? ` · ${selected.join(", ")}` : " · All categories"}`}
                </Text>
                {error ? (
                  <>
                    <Notice error>{error}</Notice>
                    <Button
                      title="Retry menu cache"
                      variant="outline"
                      onPress={() => void refresh()}
                    />
                  </>
                ) : null}
              </View>
            </>
          }
          ListEmptyComponent={
            loading ? (
              <View style={s.empty}>
                <ActivityIndicator
                  color={t.colors.green}
                  accessibilityLabel="Loading menu"
                />
                <Body>Preparing something delicious…</Body>
              </View>
            ) : (
              <View style={s.empty}>
                <Text style={ui.heading}>No dishes found.</Text>
                <Body style={{ textAlign: "center" }}>
                  Try a different search or category.
                </Body>
                <Button
                  title="Clear filters"
                  variant="outline"
                  onPress={() => {
                    setQuery("");
                    setSelected([]);
                  }}
                />
              </View>
            )
          }
          ListFooterComponent={
            !loading && visible.length ? (
              <View style={s.footer}>
                <Body style={s.small}>
                  Good food. Good company. Little Lemon.
                </Body>
              </View>
            ) : null
          }
        />
      </View>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  header: {
    minHeight: 88,
    paddingHorizontal: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  profileButton: { padding: 4, minWidth: 48, minHeight: 48 },
  search: {
    backgroundColor: t.colors.white,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    marginTop: 24,
    minHeight: 52,
  },
  searchIcon: { fontSize: 32, color: t.colors.green, marginLeft: 14 },
  searchInput: {
    flex: 1,
    minWidth: 0,
    fontFamily: t.fonts.body,
    fontSize: 16,
    padding: 12,
    color: t.colors.ink,
  },
  clear: {
    minWidth: 48,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  clearText: { fontSize: 26, color: t.colors.green },
  breakdown: { paddingHorizontal: 24, paddingTop: 28, paddingBottom: 8 },
  menuTitleRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 4,
    marginBottom: 12,
  },
  small: { fontSize: 13, color: t.colors.muted },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    minHeight: 48,
    borderRadius: 24,
    backgroundColor: t.colors.mist,
    borderWidth: 1,
    borderColor: t.colors.muted,
    paddingHorizontal: 14,
    paddingVertical: 12,
    justifyContent: "center",
  },
  chipSelected: {
    backgroundColor: t.colors.green,
    borderColor: t.colors.green,
  },
  chipText: { fontFamily: t.fonts.bold, fontSize: 15, color: t.colors.green },
  chipTextSelected: { color: t.colors.white },
  count: {
    fontFamily: t.fonts.body,
    fontSize: 13,
    color: t.colors.muted,
    marginTop: 16,
    marginBottom: 4,
  },
  menuRow: {
    flexDirection: "row",
    gap: 16,
    marginHorizontal: 24,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: t.colors.line,
    alignItems: "center",
  },
  menuText: { flex: 1 },
  itemName: {
    fontFamily: t.fonts.bold,
    fontSize: 20,
    color: t.colors.ink,
    marginBottom: 6,
  },
  itemDescription: { fontSize: 15, lineHeight: 22, color: t.colors.muted },
  price: {
    fontFamily: t.fonts.bold,
    fontSize: 17,
    color: t.colors.green,
    marginTop: 8,
  },
  itemImage: { width: 88, height: 96, borderRadius: 12 },
  empty: { padding: 24, gap: 16, alignItems: "center" },
  footer: {
    marginHorizontal: 24,
    paddingVertical: 24,
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: t.colors.line,
  },
});
