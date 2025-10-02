import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  ScrollView,
  Alert,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { Ionicons } from '@expo/vector-icons';
import { useHabitStore } from '../../store/useHabitStore';
import { ColorPicker } from '../../components/ColorPicker';
import { AutoSuggestInput } from '../../components/AutoSuggestInput';
import { BadHabit } from '../../types';

export default function BadHabitsScreen() {
  const { badHabits, selectedDate, setSelectedDate, addBadHabit, updateBadHabit, deleteBadHabit, logBadHabitEntry } = useHabitStore();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingBadHabit, setEditingBadHabit] = useState<BadHabit | null>(null);
  
  const [title, setTitle] = useState('');
  const [colorTag, setColorTag] = useState('#EF476F');

  const resetForm = () => {
    setTitle('');
    setColorTag('#EF476F');
    setEditingBadHabit(null);
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a bad habit title');
      return;
    }

    const badHabitData = {
      title,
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
    Alert.alert('Delete Bad Habit', 'Are you sure you want to delete this bad habit?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteBadHabit(id) },
    ]);
  };

  const markedDates = badHabits.reduce((acc, badHabit) => {
    if (badHabit.entries) {
      Object.keys(badHabit.entries).forEach((date) => {
        if (!acc[date]) {
          acc[date] = { dots: [] };
        }
        acc[date].dots!.push({ color: badHabit.colorTag });
      });
    }
    return acc;
  }, {} as any);

  markedDates[selectedDate] = {
    ...markedDates[selectedDate],
    selected: true,
    selectedColor: '#EF476F',
  };

  const todaysBadHabits = badHabits.map((badHabit) => ({
    ...badHabit,
    count: badHabit.entries ? (badHabit.entries[selectedDate] || 0) : 0,
  }));

  const existingTitles = [...new Set(badHabits.map((bh) => bh.title))];

  return (
    <View style={styles.container}>
      <Calendar
        current={selectedDate}
        onDayPress={(day) => setSelectedDate(day.dateString)}
        markedDates={markedDates}
        markingType="multi-dot"
        theme={{
          todayTextColor: '#EF476F',
          arrowColor: '#EF476F',
        }}
      />

      <Text style={styles.sectionTitle}>
        Bad Habits for {new Date(selectedDate).toLocaleDateString()}
      </Text>

      <FlatList
        data={todaysBadHabits}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.badHabitItem}>
            <View style={styles.badHabitContent}>
              <View style={[styles.colorDot, { backgroundColor: item.colorTag }]} />
              <View style={styles.badHabitInfo}>
                <Text style={styles.badHabitTitle}>{item.title}</Text>
                {item.count > 0 && (
                  <Text style={styles.countText}>{item.count} times today</Text>
                )}
              </View>
              <TouchableOpacity
                style={styles.logButton}
                onPress={() => logBadHabitEntry(item.id, selectedDate)}
              >
                <Ionicons name="add-circle" size={28} color="#EF476F" />
              </TouchableOpacity>
            </View>
            <View style={styles.badHabitActions}>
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
          <Text style={styles.emptyText}>No bad habits tracked. Add one to start monitoring.</Text>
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
                {editingBadHabit ? 'Edit Bad Habit' : 'Add New Bad Habit'}
              </Text>

              <Text style={styles.label}>Title</Text>
              <AutoSuggestInput
                value={title}
                onChangeText={setTitle}
                suggestions={existingTitles}
                placeholder="e.g., Smoking"
              />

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
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    padding: 15,
    backgroundColor: '#fff',
  },
  badHabitItem: {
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
  badHabitContent: {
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
  badHabitInfo: {
    flex: 1,
  },
  badHabitTitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  countText: {
    fontSize: 12,
    color: '#EF476F',
    marginTop: 2,
  },
  logButton: {
    marginLeft: 10,
  },
  badHabitActions: {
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
    backgroundColor: '#EF476F',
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
    backgroundColor: '#EF476F',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
