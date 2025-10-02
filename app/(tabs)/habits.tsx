import React, { useState } from 'react';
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
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { Ionicons } from '@expo/vector-icons';
import { useHabitStore } from '../../store/useHabitStore';
import { ColorPicker } from '../../components/ColorPicker';
import { AutoSuggestInput } from '../../components/AutoSuggestInput';
import { Habit } from '../../types';

export default function HabitsScreen() {
  const { habits, selectedDate, setSelectedDate, addHabit, updateHabit, deleteHabit, toggleHabitCompletion, copyYesterdayData } = useHabitStore();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [isTimeConsuming, setIsTimeConsuming] = useState(false);
  const [hours, setHours] = useState('');
  const [colorTag, setColorTag] = useState('#4ECDC4');

  const resetForm = () => {
    setTitle('');
    setCategory('');
    setIsTimeConsuming(false);
    setHours('');
    setColorTag('#4ECDC4');
    setEditingHabit(null);
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a habit title');
      return;
    }

    const habitData = {
      title,
      category,
      isTimeConsuming,
      hours: isTimeConsuming ? parseFloat(hours) || 0 : undefined,
      colorTag,
      createdAt: editingHabit?.createdAt || new Date().toISOString(),
      completedDates: editingHabit?.completedDates || {},
    };

    if (editingHabit) {
      await updateHabit(editingHabit.id, habitData);
    } else {
      await addHabit(habitData);
    }

    setModalVisible(false);
    resetForm();
  };

  const handleEdit = (habit: Habit) => {
    setEditingHabit(habit);
    setTitle(habit.title);
    setCategory(habit.category || '');
    setIsTimeConsuming(habit.isTimeConsuming);
    setHours(habit.hours?.toString() || '');
    setColorTag(habit.colorTag);
    setModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    Alert.alert('Delete Habit', 'Are you sure you want to delete this habit?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteHabit(id) },
    ]);
  };

  const markedDates = habits.reduce((acc, habit) => {
    if (habit.completedDates) {
      Object.keys(habit.completedDates).forEach((date) => {
        if (!acc[date]) {
          acc[date] = { dots: [] };
        }
        acc[date].dots!.push({ color: habit.colorTag });
      });
    }
    return acc;
  }, {} as any);

  markedDates[selectedDate] = {
    ...markedDates[selectedDate],
    selected: true,
    selectedColor: '#4ECDC4',
  };

  const todaysHabits = habits.map((habit) => ({
    ...habit,
    isCompleted: !!(habit.completedDates && habit.completedDates[selectedDate]),
    completedValue: habit.completedDates ? habit.completedDates[selectedDate] : undefined,
  }));

  const existingTitles = [...new Set(habits.map((h) => h.title))];
  const existingCategories = [...new Set(habits.map((h) => h.category).filter(Boolean))] as string[];

  return (
    <View style={styles.container}>
      <Calendar
        current={selectedDate}
        onDayPress={(day) => setSelectedDate(day.dateString)}
        markedDates={markedDates}
        markingType="multi-dot"
        theme={{
          todayTextColor: '#4ECDC4',
          arrowColor: '#4ECDC4',
        }}
      />

      <View style={styles.actionsBar}>
        <TouchableOpacity
          style={styles.copyButton}
          onPress={() => copyYesterdayData('habits')}
        >
          <Ionicons name="copy" size={20} color="#fff" />
          <Text style={styles.copyButtonText}>Copy Yesterday</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>
        Habits for {new Date(selectedDate).toLocaleDateString()}
      </Text>

      <FlatList
        data={todaysHabits}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.habitItem}>
            <TouchableOpacity
              style={styles.habitContent}
              onPress={() => {
                if (item.isTimeConsuming) {
                  Alert.prompt(
                    'Hours',
                    'Enter hours spent:',
                    (value) => toggleHabitCompletion(item.id, selectedDate, parseFloat(value) || 0),
                    'plain-text',
                    item.completedValue?.toString() || ''
                  );
                } else {
                  toggleHabitCompletion(item.id, selectedDate);
                }
              }}
            >
              <View style={[styles.colorDot, { backgroundColor: item.colorTag }]} />
              <View style={styles.habitInfo}>
                <Text style={[styles.habitTitle, item.isCompleted && styles.completedText]}>
                  {item.title}
                </Text>
                {item.category && <Text style={styles.habitCategory}>{item.category}</Text>}
                {item.isCompleted && item.isTimeConsuming && (
                  <Text style={styles.hoursText}>{item.completedValue} hours</Text>
                )}
              </View>
              <Ionicons
                name={item.isCompleted ? 'checkmark-circle' : 'ellipse-outline'}
                size={28}
                color={item.isCompleted ? '#52B788' : '#ccc'}
              />
            </TouchableOpacity>
            <View style={styles.habitActions}>
              <TouchableOpacity onPress={() => handleEdit(item)}>
                <Ionicons name="create-outline" size={20} color="#4ECDC4" />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleDelete(item.id)}>
                <Ionicons name="trash-outline" size={20} color="#EF476F" />
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No habits yet. Add one to get started!</Text>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          resetForm();
          setModalVisible(true);
        }}
      >
        <Ionicons name="add" size={32} color="#fff" />
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <ScrollView>
              <Text style={styles.modalTitle}>
                {editingHabit ? 'Edit Habit' : 'Add New Habit'}
              </Text>

              <Text style={styles.label}>Title</Text>
              <AutoSuggestInput
                value={title}
                onChangeText={setTitle}
                suggestions={existingTitles}
                placeholder="e.g., Study DSA"
              />

              <Text style={styles.label}>Category (Optional)</Text>
              <AutoSuggestInput
                value={category}
                onChangeText={setCategory}
                suggestions={existingCategories}
                placeholder="e.g., Learning, Health"
              />

              <View style={styles.switchContainer}>
                <Text style={styles.label}>Time Consuming?</Text>
                <Switch value={isTimeConsuming} onValueChange={setIsTimeConsuming} />
              </View>

              {isTimeConsuming && (
                <>
                  <Text style={styles.label}>Default Hours</Text>
                  <TextInput
                    style={styles.input}
                    value={hours}
                    onChangeText={setHours}
                    placeholder="e.g., 2"
                    keyboardType="numeric"
                  />
                </>
              )}

              <Text style={styles.label}>Color Tag</Text>
              <ColorPicker selectedColor={colorTag} onColorSelect={setColorTag} />

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.button, styles.cancelButton]}
                  onPress={() => {
                    setModalVisible(false);
                    resetForm();
                  }}
                >
                  <Text style={styles.buttonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.button, styles.saveButton]} onPress={handleSave}>
                  <Text style={styles.buttonText}>Save</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  actionsBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: 10,
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4ECDC4',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 5,
  },
  copyButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    padding: 15,
    backgroundColor: '#fff',
  },
  habitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 15,
    marginHorizontal: 10,
    marginVertical: 5,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  habitContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  habitInfo: {
    flex: 1,
  },
  habitTitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: '#999',
  },
  habitCategory: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  hoursText: {
    fontSize: 12,
    color: '#52B788',
    marginTop: 2,
  },
  habitActions: {
    flexDirection: 'row',
    gap: 15,
    marginLeft: 10,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    padding: 20,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#4ECDC4',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 15,
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 15,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    gap: 10,
  },
  button: {
    flex: 1,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#ccc',
  },
  saveButton: {
    backgroundColor: '#4ECDC4',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
