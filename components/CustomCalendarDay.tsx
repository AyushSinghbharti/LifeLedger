import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors, getIntensityColor } from '../constants/colors';

interface CustomCalendarDayProps {
  date?: any;
  state?: string;
  marking?: any;
  onPress?: (date: any) => void;
}

export const CustomCalendarDay: React.FC<CustomCalendarDayProps> = ({ 
  date, 
  state, 
  marking = {}, 
  onPress 
}) => {
  const isDisabled = state === 'disabled';
  const isToday = state === 'today';
  const isSelected = marking.selected;
  
  const totalCount = marking.totalCount || 0;
  const backgroundColor = totalCount > 0 ? getIntensityColor(totalCount) : 'transparent';
  const dots = marking.dots || [];

  const handlePress = () => {
    if (!isDisabled && onPress && date) {
      onPress(date);
    }
  };

  return (
    <TouchableOpacity 
      style={[
        styles.container,
        { backgroundColor },
        isSelected && styles.selected,
      ]}
      onPress={handlePress}
      disabled={isDisabled}
      activeOpacity={0.7}
    >
      <Text
        style={[
          styles.text,
          isDisabled && styles.disabledText,
          isToday && styles.todayText,
          isSelected && styles.selectedText,
          totalCount > 2 && styles.heavyText,
        ]}
      >
        {date?.day}
      </Text>
      
      {dots.length > 0 && (
        <View style={styles.dotsContainer}>
          {dots.slice(0, 3).map((dot: any, index: number) => (
            <View
              key={index}
              style={[styles.dot, { backgroundColor: dot.color }]}
            />
          ))}
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 32,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    marginVertical: 2,
  },
  selected: {
    borderWidth: 2,
    borderColor: Colors.badHabit.primary,
  },
  text: {
    fontSize: 16,
    color: Colors.text,
    fontWeight: '400',
  },
  disabledText: {
    color: Colors.textMuted,
  },
  todayText: {
    color: Colors.badHabit.primary,
    fontWeight: '700',
  },
  selectedText: {
    color: Colors.text,
    fontWeight: '700',
  },
  heavyText: {
    color: Colors.text,
    fontWeight: '700',
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: 2,
    marginTop: 2,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
});