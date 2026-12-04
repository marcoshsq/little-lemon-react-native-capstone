import {
  Image,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { theme as t } from "../theme";
import { Body } from "./ui";
export function Hero({
  children,
  welcome = false,
}: {
  children?: React.ReactNode;
  welcome?: boolean;
}) {
  const { width, fontScale } = useWindowDimensions();
  const stacked = width < 350 || fontScale > 1.3;
  return (
    <View style={s.hero}>
      <Text style={s.name}>Little Lemon</Text>
      <Text style={s.city}>Chicago</Text>
      <View style={[s.row, stacked && { flexDirection: "column" }]}>
        <Body style={s.description}>
          {welcome
            ? "A little Mediterranean. A lot of heart. Welcome to our family-owned restaurant, where every meal brings people together."
            : "We are a family-owned Mediterranean restaurant, focused on traditional recipes served with a modern twist."}
        </Body>
        <Image
          source={require("../../assets/bruschetta.jpg")}
          style={[s.photo, stacked && { width: "100%", height: 140 }]}
          accessibilityLabel="Fresh tomato bruschetta with basil"
        />
      </View>
      {children}
    </View>
  );
}
const s = StyleSheet.create({
  hero: {
    backgroundColor: t.colors.green,
    padding: 24,
    paddingTop: 16,
    paddingBottom: 24,
  },
  name: {
    color: t.colors.yellow,
    fontFamily: t.fonts.heading,
    fontSize: 58,
    lineHeight: 62,
  },
  city: {
    color: t.colors.white,
    fontFamily: t.fonts.heading,
    fontSize: 32,
    marginTop: -6,
    marginBottom: 12,
  },
  row: { flexDirection: "row", gap: 20, alignItems: "center" },
  description: { color: t.colors.white, flex: 1, fontSize: 16, lineHeight: 24 },
  photo: { width: 124, height: 148, borderRadius: 16 },
});
