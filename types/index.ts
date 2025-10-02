export interface Habit {
  id: string;
  title: string;
  category?: string;
  isTimeConsuming: boolean;
  hours?: number;
  colorTag: string;
  createdAt: string;
  completedDates: { [date: string]: boolean | number };
}

export interface BadHabit {
  id: string;
  title: string;
  colorTag: string;
  createdAt: string;
  entries: { [date: string]: number };
}

export interface Expense {
  id: string;
  category: 'Food' | 'Travel' | 'Shopping' | 'Bills' | 'Misc';
  title?: string;
  amount: number;
  colorTag: string;
  date: string;
}

export interface MarkedDates {
  [date: string]: {
    marked?: boolean;
    dotColor?: string;
    dots?: Array<{ color: string }>;
    selected?: boolean;
    selectedColor?: string;
  };
}
