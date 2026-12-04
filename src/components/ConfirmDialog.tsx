import { Modal, StyleSheet, Text, View } from "react-native";
import { Body, Button, ui } from "./ui";
import { theme as t } from "../theme";
export type Confirmation = {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
};
export function ConfirmDialog({
  confirmation,
  onCancel,
}: {
  confirmation: Confirmation | null;
  onCancel: () => void;
}) {
  return (
    <Modal
      visible={!!confirmation}
      transparent
      animationType="none"
      onRequestClose={onCancel}
    >
      <View style={s.scrim}>
        <View accessibilityViewIsModal style={s.dialog}>
          <Text accessibilityRole="header" style={ui.title}>
            {confirmation?.title}
          </Text>
          <Body>{confirmation?.message}</Body>
          <Button
            title={confirmation?.confirmLabel || "Confirm"}
            onPress={() => {
              const action = confirmation?.onConfirm;
              onCancel();
              action?.();
            }}
          />
          <Button title="Keep editing" variant="outline" onPress={onCancel} />
        </View>
      </View>
    </Modal>
  );
}
const s = StyleSheet.create({
  scrim: {
    flex: 1,
    backgroundColor: "#00000099",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  dialog: {
    width: "100%",
    maxWidth: 400,
    padding: 24,
    borderRadius: 16,
    backgroundColor: t.colors.white,
    gap: 16,
  },
});
