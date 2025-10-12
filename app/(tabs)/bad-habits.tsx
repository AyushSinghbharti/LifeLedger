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
import { Calendar } from "react-native-calendars";
import { Ionicons } from "@expo/vector-icons";
import { useHabitStore } from "../../store/useHabitStore";
import { ColorPicker } from "../../components/ColorPicker";
import { AutoSuggestInput } from "../../components/AutoSuggestInput";
import { BadHabit } from "../../types";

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
  const [colorTag, setColorTag] = useState("#EF476F");

  useEffect(() => {
    loadBadHabits();
  }, []);

  const resetForm = () => {
    setTitle("");
    setColorTag("#EF476F");
    setEditingBadHabit(null);
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert("Error", "Please enter a bad habit title");
      return;
    }

    const badHabitData = {
      title: title.trim(),
      colorTag,
      createdAt: editingBadHabit?.createdAt || new Date().toISOString(),
      entries: editingBadHabit?.entries || {},
    };

    if (editingBadHabit) {
      await updateBadHabit(editingBadHabit.id, badHabitData);
    } else {
      await addBadHabit(badHabitData);
    }

    setModalVisible(false);
    resetForm();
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
          onPress: () => deleteBadHabit(id),
        },
      ]
    );
  };

  const handleLog = async (id: string) => {
    await logBadHabitEntry(id, selectedDate);
  };

  const calculateStats = (badHabit: BadHabit) => {
    const entries = badHabit.entries || {};
    const dates = Object.keys(entries);

    if (dates.length === 0) {
      return {
        totalOccurrences: 0,
        firstLogged: "N/A",
        avgPerDay: 0,
        avgPerWeek: 0,
        avgPerMonth: 0,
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

    const daysSinceFirst =
      Math.floor(
        (today.getTime() - new Date(firstLogged).getTime()) /
          (1000 * 60 * 60 * 24)
      ) + 1;
    const avgPerDay = totalOccurrences / daysSinceFirst;
    const avgPerWeek = avgPerDay * 7;
    const avgPerMonth = avgPerDay * 30;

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

  // Build marked dates for calendar
  const markedDates: any = {};

  badHabits.forEach((badHabit) => {
    const entries = badHabit.entries || {};
    Object.keys(entries).forEach((date) => {
      if (!markedDates[date]) {
        markedDates[date] = { dots: [], marked: true };
      }
      // Add multiple dots based on count
      const count = entries[date];
      for (let i = 0; i < Math.min(count, 3); i++) {
        markedDates[date].dots.push({ color: badHabit.colorTag });
      }
    });
  });

  // Highlight selected date
  if (markedDates[selectedDate]) {
    markedDates[selectedDate] = {
      ...markedDates[selectedDate],
      selected: true,
      selectedColor: "#FEE2E2",
    };
  } else {
    markedDates[selectedDate] = {
      selected: true,
      selectedColor: "#FEE2E2",
    };
  }

  // Prepare bad habits list with counts for selected date
  const badHabitsWithCount = badHabits.map((badHabit) => ({
    ...badHabit,
    count: (badHabit.entries && badHabit.entries[selectedDate]) || 0,
  }));

  const existingTitles = [...new Set(badHabits.map((bh) => bh.title))];

  return (
    <View style={styles.container}>
      {/* Calendar */}
      <Calendar
        current={selectedDate}
        onDayPress={(day) => setSelectedDate(day.dateString)}
        markedDates={markedDates}
        markingType="multi-dot"
        theme={{
          todayTextColor: "#EF476F",
          arrowColor: "#EF476F",
          selectedDayBackgroundColor: "#EF476F",
          dotColor: "#EF476F",
        }}
      />

      {/* Section Title */}
      <Text style={styles.sectionTitle}>
        {new Date(selectedDate).toLocaleDateString("en-US", {
          weekday: "long",
          month: "short",
          day: "numeric",
        })}
      </Text>

      {/* Bad Habits List */}
      <FlatList
        data={badHabitsWithCount}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 100 }}
        renderItem={({ item }) => (
          <View style={styles.habitCard}>
            <View style={styles.habitMain}>
              {/* Color indicator */}
              <View
                style={[
                  styles.colorIndicator,
                  { backgroundColor: item.colorTag },
                ]}
              />

              {/* Habit info */}
              <View style={styles.habitInfo}>
                <Text style={styles.habitTitle}>{item.title}</Text>
                {item.count > 0 && (
                  <Text style={styles.countText}>
                    Logged {item.count} {item.count === 1 ? "time" : "times"}{" "}
                    today
                  </Text>
                )}
              </View>

              {/* Log button with count badge */}
              <TouchableOpacity
                style={styles.logButton}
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

            {/* Action buttons */}
            <View style={styles.habitActions}>
              <TouchableOpacity
                style={styles.iconButton}
                onPress={() => showStats(item)}
              >
                <Ionicons
                  name="stats-chart-outline"
                  size={20}
                  color="#6B7280"
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.iconButton}
                onPress={() => handleEdit(item)}
              >
                <Ionicons name="pencil-outline" size={20} color="#4ECDC4" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.iconButton}
                onPress={() => handleDelete(item.id)}
              >
                <Ionicons name="trash-outline" size={20} color="#EF476F" />
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="warning-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No bad habits tracked</Text>
            <Text style={styles.emptySubtext}>Tap + to start monitoring</Text>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          resetForm();
          setModalVisible(true);
        }}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>

      {/* Add/Edit Bad Habit Modal */}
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
                <Ionicons name="close" size={24} color="#666" />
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

      {/* Stats Modal */}
      <Modal visible={statsModalVisible} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.statsModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Habit Insights</Text>
              <TouchableOpacity onPress={() => setStatsModalVisible(false)}>
                <Ionicons name="close" size={24} color="#666" />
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
                        name="information-circle-outline"
                        size={20}
                        color="#6B7280"
                      />
                      <Text style={styles.infoText}>
                        Track patterns to understand triggers and reduce
                        frequency over time.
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
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    padding: 16,
    backgroundColor: "#fff",
    color: "#1F2937",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  habitCard: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  habitMain: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  colorIndicator: {
    width: 4,
    height: 40,
    borderRadius: 2,
    marginRight: 12,
  },
  habitInfo: {
    flex: 1,
  },
  habitTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 4,
  },
  countText: {
    fontSize: 13,
    color: "#EF476F",
    fontWeight: "500",
  },
  logButton: {
    position: "relative",
    padding: 4,
  },
  badge: {
    position: "absolute",
    top: 0,
    right: 0,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  badgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700",
  },
  habitActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
  },
  iconButton: {
    padding: 6,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#9CA3AF",
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#D1D5DB",
    marginTop: 4,
  },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#EF476F",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: "70%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1F2937",
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    color: "#374151",
    marginTop: 16,
    marginBottom: 8,
  },
  modalButtons: {
    flexDirection: "row",
    gap: 12,
    marginTop: 24,
    marginBottom: 8,
  },
  modalButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#F3F4F6",
  },
  saveButton: {
    backgroundColor: "#EF476F",
  },
  cancelButtonText: {
    color: "#6B7280",
    fontSize: 16,
    fontWeight: "600",
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  statsModal: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: "70%",
  },
  statsCard: {
    padding: 16,
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    borderLeftWidth: 4,
    marginBottom: 20,
  },
  statsHabitTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1F2937",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 20,
  },
  statItem: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: "#FEE2E2",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  statValue: {
    fontSize: 28,
    fontWeight: "700",
    color: "#EF476F",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 13,
    color: "#6B7280",
    textAlign: "center",
  },
  statsDetails: {
    gap: 12,
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  statsRowLabel: {
    fontSize: 15,
    color: "#6B7280",
  },
  statsRowValue: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1F2937",
  },
  infoBox: {
    flexDirection: "row",
    backgroundColor: "#F3F4F6",
    padding: 12,
    borderRadius: 8,
    gap: 8,
    alignItems: "flex-start",
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: "#6B7280",
    lineHeight: 18,
  },
});
