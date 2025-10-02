import { create } from 'zustand';
import { collection, addDoc, updateDoc, deleteDoc, doc, getDocs, query } from 'firebase/firestore';
import { db } from '../utils/firebase';
import { Habit, BadHabit, Expense } from '../types';

interface HabitStore {
  habits: Habit[];
  badHabits: BadHabit[];
  expenses: Expense[];
  selectedDate: string;
  
  setSelectedDate: (date: string) => void;
  
  addHabit: (habit: Omit<Habit, 'id'>) => Promise<void>;
  updateHabit: (id: string, habit: Partial<Habit>) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  toggleHabitCompletion: (id: string, date: string, hours?: number) => Promise<void>;
  loadHabits: () => Promise<void>;
  
  addBadHabit: (badHabit: Omit<BadHabit, 'id'>) => Promise<void>;
  updateBadHabit: (id: string, badHabit: Partial<BadHabit>) => Promise<void>;
  deleteBadHabit: (id: string) => Promise<void>;
  logBadHabitEntry: (id: string, date: string) => Promise<void>;
  loadBadHabits: () => Promise<void>;
  
  addExpense: (expense: Omit<Expense, 'id'>) => Promise<void>;
  updateExpense: (id: string, expense: Partial<Expense>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  loadExpenses: () => Promise<void>;
  
  copyYesterdayData: (type: 'habits' | 'expenses') => Promise<void>;
}

export const useHabitStore = create<HabitStore>((set, get) => ({
  habits: [],
  badHabits: [],
  expenses: [],
  selectedDate: new Date().toISOString().split('T')[0],
  
  setSelectedDate: (date) => set({ selectedDate: date }),
  
  addHabit: async (habit) => {
    try {
      const docRef = await addDoc(collection(db, 'habits'), habit);
      set((state) => ({
        habits: [...state.habits, { ...habit, id: docRef.id }],
      }));
    } catch (error) {
      console.error('Error adding habit:', error);
    }
  },
  
  updateHabit: async (id, habitUpdate) => {
    try {
      await updateDoc(doc(db, 'habits', id), habitUpdate);
      set((state) => ({
        habits: state.habits.map((h) =>
          h.id === id ? { ...h, ...habitUpdate } : h
        ),
      }));
    } catch (error) {
      console.error('Error updating habit:', error);
    }
  },
  
  deleteHabit: async (id) => {
    try {
      await deleteDoc(doc(db, 'habits', id));
      set((state) => ({
        habits: state.habits.filter((h) => h.id !== id),
      }));
    } catch (error) {
      console.error('Error deleting habit:', error);
    }
  },
  
  toggleHabitCompletion: async (id, date, hours) => {
    const habit = get().habits.find((h) => h.id === id);
    if (!habit) return;
    
    const newCompletedDates = { ...(habit.completedDates ?? {}) };
    if (newCompletedDates[date]) {
      delete newCompletedDates[date];
    } else {
      newCompletedDates[date] = habit.isTimeConsuming ? (hours || 0) : true;
    }
    
    await get().updateHabit(id, { completedDates: newCompletedDates });
  },
  
  loadHabits: async () => {
    try {
      const q = query(collection(db, 'habits'));
      const querySnapshot = await getDocs(q);
      const habits: Habit[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        habits.push({ 
          id: doc.id, 
          ...data,
          completedDates: data.completedDates ?? {}
        } as Habit);
      });
      set({ habits });
    } catch (error) {
      console.error('Error loading habits:', error);
    }
  },
  
  addBadHabit: async (badHabit) => {
    try {
      const docRef = await addDoc(collection(db, 'badHabits'), badHabit);
      set((state) => ({
        badHabits: [...state.badHabits, { ...badHabit, id: docRef.id }],
      }));
    } catch (error) {
      console.error('Error adding bad habit:', error);
    }
  },
  
  updateBadHabit: async (id, badHabitUpdate) => {
    try {
      await updateDoc(doc(db, 'badHabits', id), badHabitUpdate);
      set((state) => ({
        badHabits: state.badHabits.map((bh) =>
          bh.id === id ? { ...bh, ...badHabitUpdate } : bh
        ),
      }));
    } catch (error) {
      console.error('Error updating bad habit:', error);
    }
  },
  
  deleteBadHabit: async (id) => {
    try {
      await deleteDoc(doc(db, 'badHabits', id));
      set((state) => ({
        badHabits: state.badHabits.filter((bh) => bh.id !== id),
      }));
    } catch (error) {
      console.error('Error deleting bad habit:', error);
    }
  },
  
  logBadHabitEntry: async (id, date) => {
    const badHabit = get().badHabits.find((bh) => bh.id === id);
    if (!badHabit) return;
    
    const newEntries = { ...(badHabit.entries ?? {}) };
    newEntries[date] = (newEntries[date] || 0) + 1;
    
    await get().updateBadHabit(id, { entries: newEntries });
  },
  
  loadBadHabits: async () => {
    try {
      const q = query(collection(db, 'badHabits'));
      const querySnapshot = await getDocs(q);
      const badHabits: BadHabit[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        badHabits.push({ 
          id: doc.id, 
          ...data,
          entries: data.entries ?? {}
        } as BadHabit);
      });
      set({ badHabits });
    } catch (error) {
      console.error('Error loading bad habits:', error);
    }
  },
  
  addExpense: async (expense) => {
    try {
      const docRef = await addDoc(collection(db, 'expenses'), expense);
      set((state) => ({
        expenses: [...state.expenses, { ...expense, id: docRef.id }],
      }));
    } catch (error) {
      console.error('Error adding expense:', error);
    }
  },
  
  updateExpense: async (id, expenseUpdate) => {
    try {
      await updateDoc(doc(db, 'expenses', id), expenseUpdate);
      set((state) => ({
        expenses: state.expenses.map((e) =>
          e.id === id ? { ...e, ...expenseUpdate } : e
        ),
      }));
    } catch (error) {
      console.error('Error updating expense:', error);
    }
  },
  
  deleteExpense: async (id) => {
    try {
      await deleteDoc(doc(db, 'expenses', id));
      set((state) => ({
        expenses: state.expenses.filter((e) => e.id !== id),
      }));
    } catch (error) {
      console.error('Error deleting expense:', error);
    }
  },
  
  loadExpenses: async () => {
    try {
      const q = query(collection(db, 'expenses'));
      const querySnapshot = await getDocs(q);
      const expenses: Expense[] = [];
      querySnapshot.forEach((doc) => {
        expenses.push({ id: doc.id, ...doc.data() } as Expense);
      });
      set({ expenses });
    } catch (error) {
      console.error('Error loading expenses:', error);
    }
  },
  
  copyYesterdayData: async (type) => {
    const today = get().selectedDate;
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    
    if (type === 'habits') {
      const habits = get().habits;
      for (const habit of habits) {
        const completedDates = habit.completedDates ?? {};
        if (completedDates[yesterdayStr]) {
          await get().toggleHabitCompletion(
            habit.id,
            today,
            typeof completedDates[yesterdayStr] === 'number'
              ? (completedDates[yesterdayStr] as number)
              : undefined
          );
        }
      }
    } else if (type === 'expenses') {
      const expenses = get().expenses.filter((e) => e.date === yesterdayStr);
      for (const expense of expenses) {
        await get().addExpense({
          category: expense.category,
          title: expense.title,
          amount: expense.amount,
          colorTag: expense.colorTag,
          date: today,
        });
      }
    }
  },
}));
