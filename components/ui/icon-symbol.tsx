// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { SymbolWeight, SymbolViewProps } from "expo-symbols";
import { ComponentProps } from "react";
import { OpaqueColorValue, type StyleProp, type TextStyle } from "react-native";

type IconMapping = Record<SymbolViewProps["name"], ComponentProps<typeof MaterialIcons>["name"]>;
type IconSymbolName = keyof typeof MAPPING;

/**
 * SF Symbols to Material Icons mappings for LawDesk
 */
const MAPPING = {
  "house.fill": "home",
  "paperplane.fill": "send",
  "chevron.left.forwardslash.chevron.right": "code",
  "chevron.right": "chevron-right",
  "chevron.left": "chevron-left",
  "calendar": "calendar-month",
  "calendar.badge.clock": "timer",
  "calendar.badge.plus": "event",
  "person.2.fill": "groups",
  "person.fill": "person",
  "clock.fill": "access-time",
  "bell.fill": "notifications",
  "bell.slash.fill": "notifications-off",
  "checkmark.circle.fill": "check-circle",
  "checkmark.circle": "check-circle-outline",
  "xmark.circle.fill": "cancel",
  "trash.fill": "delete",
  "pencil": "edit",
  "plus": "add",
  "plus.circle.fill": "add-circle",
  "ellipsis": "more-horiz",
  "ellipsis.circle": "more-horiz",
  "magnifyingglass": "search",
  "arrow.left": "arrow-back",
  "arrow.right": "arrow-forward",
  "doc.text.fill": "description",
  "folder.fill": "folder",
  "mappin.fill": "place",
  "mappin": "place",
  "exclamationmark.triangle.fill": "warning",
  "info.circle.fill": "info",
  "star.fill": "star",
  "gavel": "gavel",
  "scale.3d": "balance",
  "building.columns.fill": "account-balance",
  "list.bullet": "list",
  "slider.horizontal.3": "tune",
  "xmark": "close",
  "checkmark": "check",
  "square.and.arrow.up": "share",
  "square.and.pencil": "edit-note",
  "arrow.clockwise": "refresh",
  "exclamationmark.circle.fill": "error",
  "circle.fill": "circle",
  "circle": "radio-button-unchecked",
} as unknown as IconMapping;

/**
 * An icon component that uses native SF Symbols on iOS, and Material Icons on Android and web.
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;
}
