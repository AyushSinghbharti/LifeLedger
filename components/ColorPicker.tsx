import React from "react";
import { View, TouchableOpacity, StyleSheet, Platform } from "react-native";
import { Colors } from "../constants/colors";

interface ColorPickerProps {
  selectedColor: string;
  onColorSelect: (color: string) => void;
}

const COLORS = [...Colors.tags];

export const ColorPicker: React.FC<ColorPickerProps> = ({
  selectedColor,
  onColorSelect,
}) => {
  return (
    <View style={styles.container}>
      {COLORS.map((color) => {
        const isSelected = selectedColor === color;
        return (
          <TouchableOpacity
            key={color}
            activeOpacity={0.85}
            onPress={() => onColorSelect(color)}
            style={[
              styles.colorOption,
              {
                backgroundColor: color,
                transform: [{ scale: isSelected ? 1.1 : 1 }],
                borderColor: isSelected ? Colors.primary : Colors.borderLight,
              },
            ]}
          >
            {isSelected && (
              <View style={[styles.innerGlow, { borderColor: color }]} />
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginVertical: 12,
    justifyContent: "center",
  },
  colorOption: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
    ...Platform.select({
      android: { elevation: 4 },
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.25,
        shadowRadius: 4,
      },
    }),
  },
  innerGlow: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    backgroundColor: Colors.surface,
  },
});
