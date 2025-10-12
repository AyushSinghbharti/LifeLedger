import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  ScrollView,
  Alert,
} from "react-native";
import { Calendar, DateData } from "react-native-calendars";
import { Ionicons } from "@expo/vector-icons";
import { useHabitStore } from "../../store/useHabitStore";
import { ColorPicker } from "../../components/ColorPicker";
import { AutoSuggestInput } from "../../components/AutoSuggestInput";
import { CustomCalendarDay } from "../../components/CustomCalendarDay";
import { BadHabit } from "../../types";
import { Colors } from "../../constants/colors";
import { BadHabitsSkeleton } from "../../components/BadHabitsSkeleton";

export default function BadHabitsScreen() {
  const {
    badHabits,
    selectedDate,
    setSelectedDate,
    addBadHabit,
    updateBadHabit,
    deleteBadHabit,
    logBadHabitEntry,
    loadBadHabits,
  } = useHabitStore();

  const [modalVisible, setModalVisible] = useState(false);
  const [editingBadHabit, setEditingBadHabit] = useState<BadHabit | null>(null);
  const [statsModalVisible, setStatsModalVisible] = useState(false);
  const [selectedBadHabitStats, setSelectedBadHabitStats] =
    useState<BadHabit | null>(null);

  const [title, setTitle] = useState("");
  const [colorTag, setColorTag] = useState(Colors.badHabit.primary);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      await loadBadHabits();
      setLoading(false);
    };
    fetchData();
  }, []);

  const resetForm = () => {
    setTitle("");
    setColorTag(Colors.badHabit.primary);
    setEditingBadHabit(null);
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert("Error", "Please enter a bad habit title");
      return;
    }

    setLoading(true);

    const badHabitData = {
      title: title.trim(),
      colorTag,
      createdAt: editingBadHabit?.createdAt || new Date().toISOString(),
      entries: editingBadHabit?.entries || {},
    };

    try {
      if (editingBadHabit) {
        await updateBadHabit(editingBadHabit.id, badHabitData);
      } else {
        await addBadHabit(badHabitData);
      }
      setModalVisible(false);
      resetForm();
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (badHabit: BadHabit) => {
    setEditingBadHabit(badHabit);
    setTitle(badHabit.title);
    setColorTag(badHabit.colorTag);
    setModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    Alert.alert(
      "Delete Bad Habit",
      "Are you sure you want to delete this bad habit?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setLoading(true);
            try {
              await deleteBadHabit(id);
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleLog = async (id: string) => {
    setLoading(true);
    try {
      await logBadHabitEntry(id, selectedDate);
    } finally {
      setLoading(false);
    }
  };

  const handleDecrement = async (id: string) => {
    const badHabit = badHabits.find((bh) => bh.id === id);
    if (!badHabit) return;

    const currentCount =
      (badHabit.entries && badHabit.entries[selectedDate]) || 0;

    if (currentCount === 0) {
      Alert.alert(
        "No entries",
        "There are no entries to remove for this date."
      );
      return;
    }

    setLoading(true);
    try {
      const newEntries = { ...(badHabit.entries || {}) };
      if (currentCount === 1) {
        delete newEntries[selectedDate];
      } else {
        newEntries[selectedDate] = currentCount - 1;
      }
      await updateBadHabit(id, { entries: newEntries });
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (badHabit: BadHabit) => {
    const entries = badHabit.entries || {};
    const dates = Object.keys(entries);

    if (dates.length === 0) {
      return {
        totalOccurrences: 0,
        firstLogged: "N/A",
        avgPerDay: "0.0",
        avgPerWeek: "0.0",
        avgPerMonth: "0.0",
        lastWeekTotal: 0,
        lastMonthTotal: 0,
      };
    }

    const sortedDates = dates.sort();
    const firstLogged = sortedDates[0];
    const totalOccurrences = dates.reduce(
      (sum, date) => sum + entries[date],
      0
    );

    const today = new Date();
    const oneWeekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

    const lastWeekDates = dates.filter((d) => new Date(d) >= oneWeekAgo);
    const lastMonthDates = dates.filter((d) => new Date(d) >= oneMonthAgo);

    const lastWeekTotal = lastWeekDates.reduce(
      (sum, date) => sum + entries[date],
      0
    );
    const lastMonthTotal = lastMonthDates.reduce(
      (sum, date) => sum + entries[date],
      0
    );

    // Use actual date range, not total time since first log
    const firstDate = new Date(firstLogged);
    const totalDaysActive = Math.max(
      Math.floor(
        (today.getTime() - firstDate.getTime()) / (1000 * 60 * 60 * 24)
      ) + 1,
      1
    );

    // Average per day (based on actual days tracked)
    const avgPerDay = totalOccurrences / totalDaysActive;

    // Weekly/monthly averages should depend on *active data range*, not fixed 7/30-day multipliers
    const avgPerWeek =
      totalDaysActive < 7
        ? totalOccurrences // not enough data — show total for week so far
        : (totalOccurrences / totalDaysActive) * 7;

    const avgPerMonth =
      totalDaysActive < 30
        ? (totalOccurrences / totalDaysActive) * totalDaysActive // scale realistically
        : (totalOccurrences / totalDaysActive) * 30;

    return {
      totalOccurrences,
      firstLogged: new Date(firstLogged).toLocaleDateString(),
      avgPerDay: avgPerDay.toFixed(1),
      avgPerWeek: avgPerWeek.toFixed(1),
      avgPerMonth: avgPerMonth.toFixed(1),
      lastWeekTotal,
      lastMonthTotal,
    };
  };

  const showStats = (badHabit: BadHabit) => {
    setSelectedBadHabitStats(badHabit);
    setStatsModalVisible(true);
  };

  // Build calendar marked dates with BOTH dots AND intensity
  const markedDates: any = {};

  // Calculate total count per date
  const dateCountMap: { [date: string]: number } = {};
  badHabits.forEach((badHabit) => {
    const entries = badHabit.entries || {};
    Object.keys(entries).forEach((date) => {
      dateCountMap[date] = (dateCountMap[date] || 0) + entries[date];
    });
  });

  // Build dots array for each date
  badHabits.forEach((badHabit) => {
    const entries = badHabit.entries || {};
    Object.keys(entries).forEach((date) => {
      if (!markedDates[date]) {
        markedDates[date] = { dots: [], totalCount: 0 };
      }
      markedDates[date].dots.push({ color: badHabit.colorTag });
      markedDates[date].totalCount = dateCountMap[date];
    });
  });

  // Mark selected date
  if (markedDates[selectedDate]) {
    markedDates[selectedDate].selected = true;
  } else {
    markedDates[selectedDate] = { selected: true, dots: [], totalCount: 0 };
  }

  const badHabitsWithCount = badHabits.map((badHabit) => ({
    ...badHabit,
    count: (badHabit.entries && badHabit.entries[selectedDate]) || 0,
  }));

  const existingTitles = [...new Set(badHabits.map((bh) => bh.title))];

  if (loading) {
    return <BadHabitsSkeleton />;
  }

  return (
    <View style={styles.container}>
      {/* CALENDAR WITH CUSTOM DAY COMPONENT */}
      <Calendar
        current={selectedDate}
        onDayPress={(day: DateData) => setSelectedDate(day.dateString)}
        markedDates={markedDates}
        dayComponent={({ date, state, marking }: any) => (
          <CustomCalendarDay
            date={date}
            state={state}
            marking={marking}
            onPress={(d) => setSelectedDate(d.dateString)}
          />
        )}
        theme={{
          calendarBackground: Colors.surface,
          textSectionTitleColor: Colors.textSecondary,
          monthTextColor: Colors.text,
          arrowColor: Colors.badHabit.primary,
        }}
      />

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          {new Date(selectedDate).toLocaleDateString("en-US", {
            weekday: "long",
            month: "short",
            day: "numeric",
          })}
        </Text>
        {dateCountMap[selectedDate] > 0 && (
          <View style={styles.totalBadge}>
            <Text style={styles.totalBadgeText}>
              {dateCountMap[selectedDate]} total
            </Text>
          </View>
        )}
      </View>

      <FlatList
        data={badHabitsWithCount}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View style={styles.habitCard}>
            <View style={styles.habitMain}>
              <View
                style={[
                  styles.colorIndicator,
                  { backgroundColor: item.colorTag },
                ]}
              />

              <View style={styles.habitInfo}>
                <Text style={styles.habitTitle}>{item.title}</Text>
                {item.count > 0 && (
                  <Text style={styles.countText}>
                    {item.count} {item.count === 1 ? "time" : "times"} today
                  </Text>
                )}
              </View>

              <View style={styles.actionButtons}>
                <TouchableOpacity
                  style={styles.counterButton}
                  onPress={() => handleDecrement(item.id)}
                  activeOpacity={0.7}
                  disabled={item.count === 0}
                >
                  <Ionicons
                    name="remove-circle"
                    size={32}
                    color={
                      item.count === 0 ? Colors.textMuted : Colors.textSecondary
                    }
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.counterButton}
                  onPress={() => handleLog(item.id)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="add-circle" size={32} color={item.colorTag} />
                  {item.count > 0 && (
                    <View
                      style={[styles.badge, { backgroundColor: item.colorTag }]}
                    >
                      <Text style={styles.badgeText}>{item.count}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.habitActions}>
              <TouchableOpacity
                style={styles.iconButton}
                onPress={() => showStats(item)}
              >
                <Ionicons
                  name="stats-chart-outline"
                  size={20}
                  color={Colors.textSecondary}
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.iconButton}
                onPress={() => handleEdit(item)}
              >
                <Ionicons
                  name="pencil-outline"
                  size={20}
                  color={Colors.primary}
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.iconButton}
                onPress={() => handleDelete(item.id)}
              >
                <Ionicons
                  name="trash-outline"
                  size={20}
                  color={Colors.danger}
                />
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons
              name="shield-checkmark-outline"
              size={64}
              color={Colors.textMuted}
            />
            <Text style={styles.emptyText}>No bad habits tracked</Text>
            <Text style={styles.emptySubtext}>
              Start monitoring to break patterns
            </Text>
          </View>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          resetForm();
          setModalVisible(true);
        }}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={28} color={Colors.text} />
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingBadHabit ? "Edit Bad Habit" : "New Bad Habit"}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setModalVisible(false);
                  resetForm();
                }}
              >
                <Ionicons name="close" size={24} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.label}>Title *</Text>
              <AutoSuggestInput
                value={title}
                onChangeText={setTitle}
                suggestions={existingTitles}
                placeholder="e.g., Smoking, Procrastination"
              />

              <Text style={styles.label}>Color Tag</Text>
              <ColorPicker
                selectedColor={colorTag}
                onColorSelect={setColorTag}
              />

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => {
                    setModalVisible(false);
                    resetForm();
                  }}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.saveButton]}
                  onPress={handleSave}
                >
                  <Text style={styles.saveButtonText}>
                    {editingBadHabit ? "Update" : "Create"}
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal visible={statsModalVisible} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.statsModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Habit Insights</Text>
              <TouchableOpacity onPress={() => setStatsModalVisible(false)}>
                <Ionicons name="close" size={24} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            {selectedBadHabitStats &&
              (() => {
                const stats = calculateStats(selectedBadHabitStats);
                return (
                  <ScrollView showsVerticalScrollIndicator={false}>
                    <View
                      style={[
                        styles.statsCard,
                        { borderLeftColor: selectedBadHabitStats.colorTag },
                      ]}
                    >
                      <Text style={styles.statsHabitTitle}>
                        {selectedBadHabitStats.title}
                      </Text>
                    </View>

                    <View style={styles.statsGrid}>
                      <View style={styles.statItem}>
                        <Text style={styles.statValue}>
                          {stats.totalOccurrences}
                        </Text>
                        <Text style={styles.statLabel}>Total Occurrences</Text>
                      </View>
                      <View style={styles.statItem}>
                        <Text style={styles.statValue}>
                          {stats.lastWeekTotal}
                        </Text>
                        <Text style={styles.statLabel}>Last 7 Days</Text>
                      </View>
                      <View style={styles.statItem}>
                        <Text style={styles.statValue}>
                          {stats.lastMonthTotal}
                        </Text>
                        <Text style={styles.statLabel}>Last 30 Days</Text>
                      </View>
                    </View>

                    <View style={styles.statsDetails}>
                      <View style={styles.statsRow}>
                        <Text style={styles.statsRowLabel}>First logged</Text>
                        <Text style={styles.statsRowValue}>
                          {stats.firstLogged}
                        </Text>
                      </View>
                      <View style={styles.statsRow}>
                        <Text style={styles.statsRowLabel}>
                          Average per day
                        </Text>
                        <Text style={styles.statsRowValue}>
                          {stats.avgPerDay}
                        </Text>
                      </View>
                      <View style={styles.statsRow}>
                        <Text style={styles.statsRowLabel}>
                          Average per week
                        </Text>
                        <Text style={styles.statsRowValue}>
                          {stats.avgPerWeek}
                        </Text>
                      </View>
                      <View style={styles.statsRow}>
                        <Text style={styles.statsRowLabel}>
                          Average per month
                        </Text>
                        <Text style={styles.statsRowValue}>
                          {stats.avgPerMonth}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.infoBox}>
                      <Ionicons
                        name="bulb-outline"
                        size={20}
                        color={Colors.warning}
                      />
                      <Text style={styles.infoText}>
                        Track patterns to identify triggers and reduce frequency
                        over time.
                      </Text>
                    </View>
                  </ScrollView>
                );
              })()}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  sectionTitle: { fontSize: 18, fontWeight: "700", color: Colors.text },
  totalBadge: {
    backgroundColor: Colors.badHabit.dark,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  totalBadgeText: { color: Colors.text, fontSize: 12, fontWeight: "700" },
  listContent: { paddingBottom: 100 },
  habitCard: {
    backgroundColor: Colors.surface,
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  habitMain: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  colorIndicator: { width: 4, height: 50, borderRadius: 2, marginRight: 12 },
  habitInfo: { flex: 1 },
  habitTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: 4,
  },
  countText: {
    fontSize: 13,
    color: Colors.badHabit.primary,
    fontWeight: "600",
  },
  actionButtons: { flexDirection: "row", alignItems: "center", gap: 8 },
  counterButton: { position: "relative", padding: 4 },
  badge: {
    position: "absolute",
    top: -2,
    right: -2,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: Colors.surface,
  },
  badgeText: { color: Colors.text, fontSize: 11, fontWeight: "700" },
  habitActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  iconButton: { padding: 6 },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.textSecondary,
    marginTop: 16,
  },
  emptySubtext: { fontSize: 14, color: Colors.textMuted, marginTop: 4 },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.badHabit.primary,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: "70%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  modalTitle: { fontSize: 24, fontWeight: "700", color: Colors.text },
  label: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.textSecondary,
    marginTop: 16,
    marginBottom: 8,
  },
  modalButtons: {
    flexDirection: "row",
    gap: 12,
    marginTop: 32,
    marginBottom: 8,
  },
  modalButton: { flex: 1, padding: 16, borderRadius: 12, alignItems: "center" },
  cancelButton: { backgroundColor: Colors.surfaceLight },
  saveButton: { backgroundColor: Colors.badHabit.primary },
  cancelButtonText: {
    color: Colors.textSecondary,
    fontSize: 16,
    fontWeight: "600",
  },
  saveButtonText: { color: Colors.text, fontSize: 16, fontWeight: "700" },
  statsModal: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: "75%",
  },
  statsCard: {
    padding: 16,
    backgroundColor: Colors.surfaceLight,
    borderRadius: 12,
    borderLeftWidth: 4,
    marginBottom: 24,
  },
  statsHabitTitle: { fontSize: 20, fontWeight: "700", color: Colors.text },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 24,
  },
  statItem: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: Colors.surfaceLight,
    padding: 20,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statValue: {
    fontSize: 32,
    fontWeight: "700",
    color: Colors.badHabit.primary,
    marginBottom: 4,
  },
  statLabel: { fontSize: 13, color: Colors.textSecondary, textAlign: "center" },
  statsDetails: { gap: 0, marginBottom: 16 },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  statsRowLabel: { fontSize: 15, color: Colors.textSecondary },
  statsRowValue: { fontSize: 15, fontWeight: "600", color: Colors.text },
  infoBox: {
    flexDirection: "row",
    backgroundColor: Colors.surfaceLight,
    padding: 16,
    borderRadius: 12,
    gap: 12,
    alignItems: "flex-start",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
});
