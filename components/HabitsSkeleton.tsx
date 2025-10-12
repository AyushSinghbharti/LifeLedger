import React from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import { SkeletonLoader } from "../components/SkeletonLoader";

export const HabitsSkeleton = () => {
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Calendar Placeholder */}
      <SkeletonLoader
        height={220}
        borderRadius={24}
        style={{ marginBottom: 24 }}
      />

      {/* Action Bar Placeholder */}
      <View style={styles.actionsRow}>
        <SkeletonLoader height={40} width="45%" borderRadius={20} />
        <SkeletonLoader height={40} width="45%" borderRadius={20} />
      </View>

      {/* Section Title Placeholder */}
      <SkeletonLoader
        height={24}
        width="35%"
        borderRadius={12}
        style={{ marginVertical: 20 }}
      />

      {/* Habits List Placeholder */}
      {[...Array(6)].map((_, i) => (
        <View key={i} style={styles.habitCard}>
          <View style={styles.habitRow}>
            <SkeletonLoader height={20} width="60%" borderRadius={8} />
            <SkeletonLoader height={20} width={20} borderRadius={10} />
          </View>
          <SkeletonLoader height={16} width="40%" borderRadius={6} style={{ marginTop: 8 }} />
          <SkeletonLoader height={36} borderRadius={16} style={{ marginTop: 12 }} />
        </View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F172A",
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  habitCard: {
    marginBottom: 20,
    padding: 16,
    borderRadius: 20,
    backgroundColor: "#1E293B", // subtle card background
  },
  habitRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
});
