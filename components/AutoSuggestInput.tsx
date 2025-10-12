import React, { useState } from 'react';
import {
  View,
  TextInput,
  FlatList,
  TouchableOpacity,
  Text,
  StyleSheet,
  Platform,
} from 'react-native';
import { Colors } from '../constants/colors'; // import your theme

interface AutoSuggestInputProps {
  value: string;
  onChangeText: (text: string) => void;
  suggestions: string[];
  placeholder: string;
}

export const AutoSuggestInput: React.FC<AutoSuggestInputProps> = ({
  value,
  onChangeText,
  suggestions,
  placeholder,
}) => {
  const [showSuggestions, setShowSuggestions] = useState(false);

  const filteredSuggestions = suggestions.filter(
    (s) => s.toLowerCase().includes(value.toLowerCase()) && s !== value
  );

  const highlightMatch = (item: string) => {
    const index = item.toLowerCase().indexOf(value.toLowerCase());
    if (index === -1) return <Text style={styles.suggestionText}>{item}</Text>;

    const before = item.slice(0, index);
    const match = item.slice(index, index + value.length);
    const after = item.slice(index + value.length);

    return (
      <Text style={styles.suggestionText}>
        {before}
        <Text style={{ color: Colors.primary, fontWeight: '600' }}>{match}</Text>
        {after}
      </Text>
    );
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={(text) => {
          onChangeText(text);
          setShowSuggestions(true);
        }}
        placeholder={placeholder}
        placeholderTextColor={Colors.textMuted}
        onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
        onFocus={() => setShowSuggestions(true)}
      />

      {showSuggestions && filteredSuggestions.length > 0 && (
        <View style={styles.suggestionsContainer}>
          <FlatList
            data={filteredSuggestions}
            keyExtractor={(item) => item}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.suggestionItem}
                activeOpacity={0.7}
                onPress={() => {
                  onChangeText(item);
                  setShowSuggestions(false);
                }}
              >
                {highlightMatch(item)}
              </TouchableOpacity>
            )}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    zIndex: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    backgroundColor: Colors.surfaceLight,
    color: Colors.text,
  },
  suggestionsContainer: {
    position: 'absolute',
    top: 55,
    left: 0,
    right: 0,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    maxHeight: 180,
    overflow: 'hidden',
    ...Platform.select({
      android: { elevation: 6 },
      ios: { shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 4 },
    }),
  },
  suggestionItem: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  suggestionText: {
    color: Colors.text,
    fontSize: 15,
  },
});
