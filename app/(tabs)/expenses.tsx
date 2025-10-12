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
import { Calendar, DateData } from 'react-native-calendars';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useHabitStore } from '../../store/useHabitStore';
import { ColorPicker } from '../../components/ColorPicker';
import { AutoSuggestInput } from '../../components/AutoSuggestInput';
import { Expense } from '../../types';
import { Colors } from '../../constants/colors';

const CATEGORY_ICONS: { [key: string]: string } = {
  Food: 'fast-food',
  Travel: 'car',
  Shopping: 'cart',
  Bills: 'flash',
  Misc: 'cube',
};

export default function ExpensesScreen() {
  const { expenses, selectedDate, setSelectedDate, addExpense, updateExpense, deleteExpense, copyYesterdayData } =
    useHabitStore();

  const [modalVisible, setModalVisible] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [category, setCategory] = useState<Expense['category']>('Food');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [colorTag, setColorTag] = useState(Colors.expense.primary);

  const resetForm = () => {
    setCategory('Food');
    setTitle('');
    setAmount('');
    setColorTag(Colors.expense.primary);
    setEditingExpense(null);
  };

  const handleSave = async () => {
    if (!amount.trim() || parseFloat(amount) <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    const expenseData = {
      category,
      title,
      amount: parseFloat(amount),
      colorTag,
      date: selectedDate,
    };

    if (editingExpense) await updateExpense(editingExpense.id, expenseData);
    else await addExpense(expenseData);

    setModalVisible(false);
    resetForm();
  };

  const handleEdit = (expense: Expense) => {
    setEditingExpense(expense);
    setCategory(expense.category);
    setTitle(expense.title || '');
    setAmount(expense.amount.toString());
    setColorTag(expense.colorTag);
    setModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    Alert.alert('Delete Expense', 'Are you sure you want to delete this expense?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteExpense(id) },
    ]);
  };

  // Summaries and markings
  const expensesByDate = expenses.reduce((acc, expense) => {
    acc[expense.date] = (acc[expense.date] || 0) + expense.amount;
    return acc;
  }, {} as { [date: string]: number });

  const markedDates = Object.keys(expensesByDate).reduce((acc, date) => {
    const total = expensesByDate[date];
    acc[date] = {
      marked: true,
      dotColor: total > 1000 ? Colors.danger : Colors.success,
    };
    return acc;
  }, {} as any);

  markedDates[selectedDate] = {
    ...markedDates[selectedDate],
    selected: true,
    selectedColor: Colors.expense.primary,
  };

  const todaysExpenses = expenses.filter((e) => e.date === selectedDate);
  const todaysTotal = todaysExpenses.reduce((sum, e) => sum + e.amount, 0);
  const existingTitles = [...new Set(expenses.map((e) => e.title).filter(Boolean))] as string[];

  return (
    <View style={styles.container}>
      <Calendar
        current={selectedDate}
        onDayPress={(day: DateData) => setSelectedDate(day.dateString)}
        markedDates={markedDates}
        theme={{
          backgroundColor: Colors.surface,
          calendarBackground: Colors.surface,
          dayTextColor: Colors.text,
          monthTextColor: Colors.text,
          textSectionTitleColor: Colors.textSecondary,
          selectedDayBackgroundColor: Colors.expense.primary,
          todayTextColor: Colors.expense.primary,
          arrowColor: Colors.expense.primary,
        }}
      />

      <View style={styles.actionsBar}>
        <TouchableOpacity
          style={styles.copyButton}
          onPress={() => copyYesterdayData('expenses')}
        >
          <Ionicons name="copy" size={20} color={Colors.text} />
          <Text style={styles.copyButtonText}>Copy Yesterday</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.totalContainer}>
        <Text style={styles.sectionTitle}>
          {new Date(selectedDate).toLocaleDateString()}
        </Text>
        {todaysTotal > 0 && (
          <Text
            style={[
              styles.totalText,
              todaysTotal > 1000 && { color: Colors.danger },
            ]}
          >
            ₹{todaysTotal.toFixed(2)}
          </Text>
        )}
      </View>

      <FlatList
        data={todaysExpenses}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.expenseItem}>
            <View style={styles.expenseContent}>
              <Ionicons
                name={CATEGORY_ICONS[item.category] as any}
                size={24}
                color={item.colorTag}
              />
              <View style={styles.expenseInfo}>
                <Text style={styles.expenseCategory}>{item.category}</Text>
                {item.title && (
                  <Text style={styles.expenseTitle}>{item.title}</Text>
                )}
              </View>
              <Text style={styles.expenseAmount}>
                ₹{item.amount.toFixed(2)}
              </Text>
            </View>
            <View style={styles.expenseActions}>
              <TouchableOpacity onPress={() => handleEdit(item)}>
                <Ionicons
                  name="create-outline"
                  size={20}
                  color={Colors.primary}
                />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleDelete(item.id)}>
                <Ionicons name="trash-outline" size={20} color={Colors.danger} />
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            No expenses for this day. Add one to track spending!
          </Text>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          resetForm();
          setModalVisible(true);
        }}
      >
        <Ionicons name="add" size={32} color={Colors.text} />
      </TouchableOpacity>

      {/* MODAL */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <ScrollView>
              <Text style={styles.modalTitle}>
                {editingExpense ? 'Edit Expense' : 'Add New Expense'}
              </Text>

              <Text style={styles.label}>Category</Text>
              <View style={styles.categoryButtons}>
                {(Object.keys(CATEGORY_ICONS) as Expense['category'][]).map(
                  (cat) => (
                    <TouchableOpacity
                      key={cat}
                      style={[
                        styles.categoryButton,
                        category === cat && {
                          backgroundColor: Colors.expense.primary,
                          borderColor: Colors.expense.primary,
                        },
                      ]}
                      onPress={() => setCategory(cat)}
                    >
                      <Ionicons
                        name={CATEGORY_ICONS[cat] as any}
                        size={22}
                        color={
                          category === cat
                            ? Colors.text
                            : Colors.textSecondary
                        }
                      />
                      <Text
                        style={[
                          styles.categoryButtonText,
                          category === cat && { color: Colors.text },
                        ]}
                      >
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  )
                )}
              </View>

              <Text style={styles.label}>Title (Optional)</Text>
              <AutoSuggestInput
                value={title}
                onChangeText={setTitle}
                suggestions={existingTitles}
                placeholder="e.g., Lunch at cafe"
              />

              <Text style={styles.label}>Amount</Text>
              <TextInput
                style={styles.input}
                value={amount}
                onChangeText={setAmount}
                placeholder="e.g., 250"
                keyboardType="numeric"
                placeholderTextColor={Colors.textMuted}
              />

              <Text style={styles.label}>Color Tag</Text>
              <ColorPicker
                selectedColor={colorTag}
                onColorSelect={setColorTag}
              />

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
                <TouchableOpacity
                  style={[styles.button, styles.saveButton]}
                  onPress={handleSave}
                >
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
    backgroundColor: Colors.background,
  },
  actionsBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: 10,
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceLight,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  copyButtonText: {
    color: Colors.text,
    fontWeight: '600',
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderBottomColor: Colors.border,
    borderBottomWidth: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  totalText: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.expense.primary,
  },
  expenseItem: {
    backgroundColor: Colors.surfaceLight,
    marginHorizontal: 10,
    marginVertical: 6,
    borderRadius: 10,
    padding: 14,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  expenseContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  expenseInfo: { flex: 1 },
  expenseCategory: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
  },
  expenseTitle: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  expenseAmount: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.expense.primary,
  },
  expenseActions: {
    flexDirection: 'row',
    gap: 15,
    marginTop: 8,
    justifyContent: 'flex-end',
  },
  emptyText: {
    textAlign: 'center',
    color: Colors.textMuted,
    padding: 25,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.expense.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    padding: 20,
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderRadius: 15,
    padding: 20,
    maxHeight: '85%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.textSecondary,
    marginTop: 15,
    marginBottom: 5,
  },
  categoryButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    gap: 5,
  },
  categoryButtonText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: Colors.text,
    backgroundColor: Colors.surfaceLight,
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
    backgroundColor: Colors.surfaceLight,
  },
  saveButton: {
    backgroundColor: Colors.expense.primary,
  },
  buttonText: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
});
