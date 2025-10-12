// Theme colors for the entire app
export const Colors = {
  // Dark theme backgrounds
  background: '#0B0F1A',      // Deep navy-black for overall background
  surface: '#161B26',         // Card background with subtle contrast
  surfaceLight: '#1F2733',    // Lighter surface for secondary containers

  // Text colors
  text: '#E2E8F0',            // Primary text (slightly warm white)
  textSecondary: '#A0AEC0',   // Secondary text
  textMuted: '#718096',       // Muted/descriptive text

  // Borders
  border: '#2D3748',          // Subtle grey-blue border
  borderLight: '#4A5568',     // For lighter containers

  // Accent colors (refined with slight desaturation)
  primary: '#0EA5E9',         // Electric cyan-blue — for habits, buttons
  success: '#22C55E',         // Fresh green — for completed
  danger: '#F43F5E',          // Rose red — for failures/bad habits
  warning: '#FACC15',         // Amber yellow — for alerts/expenses
  info: '#3B82F6',            // Classic blue — for general info

  // Bad Habits specific
  badHabit: {
    primary: '#F43F5E',       // Rose red
    light: '#FEE2E2',         // Soft red highlight
    dark: '#881337',          // Deep rose background
    gradient: ['#BE123C', '#E11D48', '#FB7185'], // Smooth gradient
  },

  // Habits specific
  habit: {
    primary: '#0EA5E9',       // Cyan-blue
    light: '#E0F2FE',         // Light cyan
    dark: '#0369A1',          // Deep cyan
  },

  // Expenses specific
  expense: {
    primary: '#FACC15',       // Yellow-gold
    light: '#FEF9C3',         // Light amber
    dark: '#CA8A04',          // Deep amber
  },

  // Calendar colors
  calendar: {
    selected: '#1F2937',      // Selected day background
    today: '#0EA5E9',         // Accent cyan-blue
    markedLight: 'rgba(244, 63, 94, 0.25)',
    markedMedium: 'rgba(244, 63, 94, 0.55)',
    markedHeavy: 'rgba(244, 63, 94, 0.85)',
  },

  // Status colors
  completed: '#22C55E',
  pending: '#64748B',

  // Predefined color tags (modern pastel accents)
  tags: [
    '#F43F5E', // Rose Red
    '#F97316', // Vibrant Orange
    '#22C55E', // Green
    '#0EA5E9', // Cyan Blue
    '#6366F1', // Indigo
    '#8B5CF6', // Purple
    '#EC4899', // Pink
    '#EAB308', // Gold
    '#14B8A6', // Teal
    '#F59E0B', // Deep Amber
    '#3B82F6', // Classic Blue
    '#84CC16', // Lime Green
    '#A855F7', // Violet
    '#EF4444', // Crimson Red
    '#10B981', // Emerald Green
  ],
};

// Helper function to get intensity color based on count
export const getIntensityColor = (count: number): string => {
  if (count === 0) return 'transparent';
  if (count === 1) return Colors.calendar.markedLight;
  if (count === 2) return Colors.calendar.markedMedium;
  return Colors.calendar.markedHeavy;
};

// Helper to lighten/darken colors
export const adjustColor = (color: string, percent: number): string => {
  const num = parseInt(color.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = (num >> 16) + amt;
  const G = (num >> 8 & 0x00FF) + amt;
  const B = (num & 0x0000FF) + amt;
  return '#' + (
    0x1000000 +
    (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
    (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
    (B < 255 ? (B < 1 ? 0 : B) : 255)
  ).toString(16).slice(1);
};
