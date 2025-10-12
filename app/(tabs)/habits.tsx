import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  Switch,
  ScrollView,
  Alert,
} from "react-native";
import { Calendar } from "react-native-calendars";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useHabitStore } from "../../store/useHabitStore";
import { ColorPicker } from "../../components/ColorPicker";
import { AutoSuggestInput } from "../../components/AutoSuggestInput";
import { Colors } from "../../constants/colors";
import { Habit } from "../../types";
import { HabitsSkeleton } from "../../components/HabitsSkeleton";
import { SkeletonLoader } from "../../components/SkeletonLoader";

export default function HabitsScreen() {
  const {
    habits,
    selectedDate,
    setSelectedDate,
    addHabit,
    updateHabit,
    deleteHabit,
    toggleHabitCompletion,
    copyYesterdayData,
    loadHabits,
  } = useHabitStore();

  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [statsModalVisible, setStatsModalVisible] = useState(false);
  const [selectedHabitStats, setSelectedHabitStats] = useState<Habit | null>(
    null
  );

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [isTimeConsuming, setIsTimeConsuming] = useState(false);
  const [hours, setHours] = useState("");
  const [colorTag, setColorTag] = useState("#4ECDC4");

  useEffect(() => {
    loadHabits();
  }, []);

  const resetForm = () => {
    setTitle("");
    setCategory("");
    setIsTimeConsuming(false);
    setHours("");
    setColorTag("#4ECDC4");
    setEditingHabit(null);
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert("Error", "Please enter a habit title");
      return;
    }

    setLoading(true); // start spinner
    try {
      const habitData = {
        title: title.trim(),
        category: category.trim(),
        isTimeConsuming,
        hours: isTimeConsuming ? parseFloat(hours) || 0 : 0,
        colorTag,
        createdAt: editingHabit?.createdAt || new Date().toISOString(),
        completedDates: editingHabit?.completedDates || {},
      };

      if (editingHabit) await updateHabit(editingHabit.id, habitData);
      else await addHabit(habitData);

      setModalVisible(false);
      resetForm();
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    Alert.alert("Delete Habit", "Are you sure you want to delete this habit?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          setLoading(true);
          try {
            await deleteHabit(id);
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  };

  const handleToggleCompletion = async (habit: Habit) => {
    setLoading(true);
    try {
      if (habit.isTimeConsuming) {
        const currentValue = habit.completedDates?.[selectedDate];
        Alert.prompt(
          "Hours Spent",
          `How many hours did you spend on "${habit.title}"?`,
          [
            {
              text: "Cancel",
              style: "cancel",
              onPress: () => setLoading(false),
            },
            {
              text: "Save",
              onPress: async (value) => {
                const hoursValue = parseFloat(value || "0");
                if (hoursValue > 0) {
                  await toggleHabitCompletion(
                    habit.id,
                    selectedDate,
                    hoursValue
                  );
                }
                setLoading(false);
              },
            },
          ],
          "plain-text",
          typeof currentValue === "number"
            ? currentValue.toString()
            : habit.hours?.toString() || "1"
        );
      } else {
        await toggleHabitCompletion(habit.id, selectedDate);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  const handleEdit = (habit: Habit) => {
    setEditingHabit(habit);
    setTitle(habit.title);
    setCategory(habit.category || "");
    setIsTimeConsuming(habit.isTimeConsuming);
    setHours(habit.hours?.toString() || "");
    setColorTag(habit.colorTag);
    setModalVisible(true);
  };

  const calculateStats = (habit: Habit) => {
    const completedDates = habit.completedDates || {};
    const dates = Object.keys(completedDates);

    if (dates.length === 0) {
      return {
        totalDays: 0,
        firstDay: "N/A",
        lastWeekCount: 0,
        lastMonthCount: 0,
        totalStreak: 0,
        completionRate: 0,
        totalHours: 0,
      };
    }

    const sortedDates = dates.sort();
    const firstDay = sortedDates[0];
    const today = new Date();
    const oneWeekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

    const lastWeekCount = dates.filter((d) => new Date(d) >= oneWeekAgo).length;
    const lastMonthCount = dates.filter(
      (d) => new Date(d) >= oneMonthAgo
    ).length;

    let currentStreak = 0;
    let checkDate = new Date(today);
    checkDate.setHours(0, 0, 0, 0);

    while (true) {
      const dateStr = checkDate.toISOString().split("T")[0];
      if (completedDates[dateStr]) {
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    const daysSinceStart =
      Math.floor(
        (today.getTime() - new Date(firstDay).getTime()) / (1000 * 60 * 60 * 24)
      ) + 1;
    const completionRate = (dates.length / daysSinceStart) * 100;

    const totalHours = habit.isTimeConsuming
      ? dates.reduce((sum, date) => {
          const value = completedDates[date];
          return sum + (typeof value === "number" ? value : 0);
        }, 0)
      : 0;

    return {
      totalDays: dates.length,
      firstDay: new Date(firstDay).toLocaleDateString(),
      lastWeekCount,
      lastMonthCount,
      totalStreak: currentStreak,
      completionRate: Math.round(completionRate),
      totalHours,
    };
  };

  const showStats = (habit: Habit) => {
    setSelectedHabitStats(habit);
    setStatsModalVisible(true);
  };

  // Build marked dates for calendar
  const markedDates: any = {};

  habits.forEach((habit) => {
    const completedDates = habit.completedDates || {};
    Object.keys(completedDates).forEach((date) => {
      if (!markedDates[date]) {
        markedDates[date] = { dots: [], marked: true };
      }
      markedDates[date].dots.push({ color: habit.colorTag });
    });
  });

  // Highlight selected date
  if (markedDates[selectedDate]) {
    markedDates[selectedDate] = {
      ...markedDates[selectedDate],
      selected: true,
      selectedColor: Colors.border,
    };
  } else {
    markedDates[selectedDate] = {
      selected: true,
      selectedColor: Colors.border,
    };
  }

  // Prepare habits list with completion status for selected date
  const habitsWithStatus = habits.map((habit) => ({
    ...habit,
    isCompleted: !!(habit.completedDates && habit.completedDates[selectedDate]),
    completedValue: habit.completedDates?.[selectedDate],
  }));

  const existingTitles = [...new Set(habits.map((h) => h.title))];
  const existingCategories = [
    ...new Set(habits.map((h) => h.category).filter(Boolean)),
  ] as string[];

  if (loading) {
    return <HabitsSkeleton />
  }
  return (
    <View style={styles.container}>
      {/* Calendar */}
      <Calendar
        current={selectedDate}
        onDayPress={(day) => setSelectedDate(day.dateString)}
        markedDates={markedDates}
        markingType="multi-dot"
        theme={{
          backgroundColor: Colors.background,
          calendarBackground: Colors.surface,
          textSectionTitleColor: Colors.textSecondary,
          dayTextColor: Colors.text,
          todayTextColor: Colors.primary,
          monthTextColor: Colors.text,
          arrowColor: Colors.primary,
          textDisabledColor: Colors.textMuted,
          selectedDayBackgroundColor: Colors.primary,
          selectedDayTextColor: "#fff",
          dotColor: Colors.primary,
          selectedDotColor: "#fff",
        }}
      />

      {/* Action Bar */}
      <View style={styles.actionsBar}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => copyYesterdayData("habits")}
        >
          <Ionicons name="copy-outline" size={18} color="#fff" />
          <Text style={styles.actionButtonText}>Copy Yesterday</Text>
        </TouchableOpacity>
      </View>

      {/* Section Title */}
      <Text style={styles.sectionTitle}>
        {new Date(selectedDate).toLocaleDateString("en-US", {
          weekday: "long",
          month: "short",
          day: "numeric",
        })}
      </Text>

      {/* Habits List */}
      <FlatList
        data={habitsWithStatus}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 100 }}
        renderItem={({ item }) => (
          <View style={styles.habitCard}>
            <TouchableOpacity
              style={styles.habitMain}
              onPress={() => handleToggleCompletion(item)}
              activeOpacity={0.7}
            >
              {/* Color indicator */}
              <View
                style={[
                  styles.colorIndicator,
                  { backgroundColor: item.colorTag },
                ]}
              />

              {/* Habit info */}
              <View style={styles.habitInfo}>
                <Text
                  style={[
                    styles.habitTitle,
                    item.isCompleted && styles.completedTitle,
                  ]}
                >
                  {item.title}
                </Text>

                {item.category && (
                  <Text style={styles.habitCategory}>{item.category}</Text>
                )}

                {item.isCompleted && item.isTimeConsuming && (
                  <Text style={styles.hoursText}>
                    ⏱️ {item.completedValue} hours
                  </Text>
                )}
              </View>

              {/* Completion checkmark */}
              <View
                style={[
                  styles.checkbox,
                  item.isCompleted && styles.checkboxCompleted,
                ]}
              >
                {item.isCompleted && (
                  <Ionicons name="checkmark" size={20} color="#fff" />
                )}
              </View>
            </TouchableOpacity>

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
            <Ionicons name="checkmark-circle-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No habits yet</Text>
            <Text style={styles.emptySubtext}>
              Tap + to create your first habit
            </Text>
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

      {/* Add/Edit Habit Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingHabit ? "Edit Habit" : "New Habit"}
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
                placeholder="e.g., Study DSA, Morning Workout"
              />

              <Text style={styles.label}>Category</Text>
              <AutoSuggestInput
                value={category}
                onChangeText={setCategory}
                suggestions={existingCategories}
                placeholder="e.g., Learning, Health, Work"
              />

              <View style={styles.switchRow}>
                <View>
                  <Text style={styles.label}>Time Consuming?</Text>
                  <Text style={styles.helperText}>Track hours spent</Text>
                </View>
                <Switch
                  value={isTimeConsuming}
                  onValueChange={setIsTimeConsuming}
                  trackColor={{ false: "#ddd", true: "#4ECDC4" }}
                  thumbColor="#fff"
                />
              </View>

              {isTimeConsuming && (
                <>
                  <Text style={styles.label}>Default Hours</Text>
                  <TextInput
                    style={styles.input}
                    value={hours}
                    onChangeText={setHours}
                    placeholder="1"
                    keyboardType="decimal-pad"
                    placeholderTextColor={"#626262ff"}
                  />
                </>
              )}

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
                    {editingHabit ? "Update" : "Create"}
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

            {selectedHabitStats &&
              (() => {
                const stats = calculateStats(selectedHabitStats);
                return (
                  <ScrollView showsVerticalScrollIndicator={false}>
                    <View
                      style={[
                        styles.statsCard,
                        { borderLeftColor: selectedHabitStats.colorTag },
                      ]}
                    >
                      <Text style={styles.statsHabitTitle}>
                        {selectedHabitStats.title}
                      </Text>
                      {selectedHabitStats.category && (
                        <Text style={styles.statsCategory}>
                          {selectedHabitStats.category}
                        </Text>
                      )}
                    </View>

                    <View style={styles.statsGrid}>
                      <View style={styles.statItem}>
                        <Text style={styles.statValue}>{stats.totalDays}</Text>
                        <Text style={styles.statLabel}>Total Days</Text>
                      </View>
                      <View style={styles.statItem}>
                        <Text style={styles.statValue}>
                          {stats.totalStreak}
                        </Text>
                        <Text style={styles.statLabel}>Current Streak</Text>
                      </View>
                      <View style={styles.statItem}>
                        <Text style={styles.statValue}>
                          {stats.completionRate}%
                        </Text>
                        <Text style={styles.statLabel}>Completion Rate</Text>
                      </View>
                      {selectedHabitStats.isTimeConsuming && (
                        <View style={styles.statItem}>
                          <Text style={styles.statValue}>
                            {stats.totalHours}h
                          </Text>
                          <Text style={styles.statLabel}>Total Hours</Text>
                        </View>
                      )}
                    </View>

                    <View style={styles.statsDetails}>
                      <View style={styles.statsRow}>
                        <Text style={styles.statsRowLabel}>First tracked</Text>
                        <Text style={styles.statsRowValue}>
                          {stats.firstDay}
                        </Text>
                      </View>
                      <View style={styles.statsRow}>
                        <Text style={styles.statsRowLabel}>Last 7 days</Text>
                        <Text style={styles.statsRowValue}>
                          {stats.lastWeekCount} days
                        </Text>
                      </View>
                      <View style={styles.statsRow}>
                        <Text style={styles.statsRowLabel}>Last 30 days</Text>
                        <Text style={styles.statsRowValue}>
                          {stats.lastMonthCount} days
                        </Text>
                      </View>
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
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 999,
  },
  loadingBox: {
    backgroundColor: Colors.surface,
    padding: 20,
    borderRadius: 14,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text,
  },

  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  actionsBar: {
    flexDirection: "row",
    justifyContent: "flex-end",
    padding: 12,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 24,
    gap: 6,
    shadowColor: Colors.primary,
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  actionButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    padding: 16,
    color: Colors.text,
    backgroundColor: Colors.surface,
    borderBottomColor: Colors.border,
    borderBottomWidth: 1,
  },
  habitCard: {
    backgroundColor: Colors.surfaceLight,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  habitMain: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  colorIndicator: {
    width: 5,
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
    color: Colors.text,
    marginBottom: 4,
  },
  completedTitle: {
    color: Colors.textMuted,
    textDecorationLine: "line-through",
  },
  habitCategory: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  hoursText: {
    fontSize: 13,
    color: Colors.success,
    marginTop: 2,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: Colors.borderLight,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxCompleted: {
    backgroundColor: Colors.success,
    borderColor: Colors.success,
  },
  habitActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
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
    color: Colors.textMuted,
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 20,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: Colors.primary,
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: "85%",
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
    color: Colors.text,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.textSecondary,
    marginTop: 16,
    marginBottom: 8,
  },
  helperText: {
    fontSize: 13,
    color: Colors.textMuted,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    backgroundColor: Colors.surfaceLight,
    color: Colors.text,
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
    paddingVertical: 8,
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
    backgroundColor: Colors.surfaceLight,
  },
  saveButton: {
    backgroundColor: Colors.primary,
  },
  cancelButtonText: {
    color: Colors.textSecondary,
    fontSize: 16,
    fontWeight: "600",
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  statsModal: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: "70%",
  },
  statsCard: {
    padding: 16,
    backgroundColor: Colors.surfaceLight,
    borderRadius: 12,
    borderLeftWidth: 4,
    marginBottom: 20,
  },
  statsHabitTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 4,
  },
  statsCategory: {
    fontSize: 14,
    color: Colors.textSecondary,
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
    backgroundColor: Colors.surfaceLight,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  statValue: {
    fontSize: 26,
    fontWeight: "700",
    color: Colors.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 13,
    color: Colors.textMuted,
    textAlign: "center",
  },
  statsDetails: {
    gap: 12,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  statsRowLabel: {
    fontSize: 15,
    color: Colors.textSecondary,
  },
  statsRowValue: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.text,
  },
});
