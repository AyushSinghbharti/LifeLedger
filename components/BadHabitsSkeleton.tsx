import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { SkeletonLoader } from '../components/SkeletonLoader';

export const BadHabitsSkeleton = () => {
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

      {/* Date & total badge */}
      <View style={styles.dateRow}>
        <SkeletonLoader height={24} width="50%" borderRadius={12} />
        <SkeletonLoader height={24} width={80} borderRadius={12} />
      </View>

      {/* Habits List Placeholder */}
      {[...Array(6)].map((_, i) => (
        <View key={i} style={styles.habitCard}>
          <View style={styles.habitRow}>
            <SkeletonLoader height={20} width="60%" borderRadius={8} />
            <SkeletonLoader height={20} width={20} borderRadius={10} />
          </View>
          <SkeletonLoader height={16} width="40%" borderRadius={6} style={{ marginTop: 8 }} />
          <View style={styles.actionRow}>
            <SkeletonLoader height={32} width={32} borderRadius={16} />
            <SkeletonLoader height={32} width={32} borderRadius={16} style={{ marginLeft: 12 }} />
          </View>
        </View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  dateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  habitCard: {
    marginBottom: 20,
    padding: 16,
    borderRadius: 20,
    backgroundColor: '#1E293B',
  },
  habitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  actionRow: {
    flexDirection: 'row',
    marginTop: 12,
  },
});
