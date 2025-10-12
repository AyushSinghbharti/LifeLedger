import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "../../constants/colors";
import { View, Text, Platform } from "react-native";
import { StatusBar } from "expo-status-bar";

export default function TabLayout() {
  return (
    <>
      {/* Make the top system status bar dark with light icons */}
      <StatusBar
        style="light"
        backgroundColor={Colors.background}
      />

      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: Colors.surface,
            borderTopColor: Colors.border,
            borderTopWidth: 0.5,
            elevation: 4,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: "600",
            marginBottom: 4,
          },
          tabBarInactiveTintColor: Colors.textMuted,
          sceneStyle: {
            backgroundColor: Colors.background,
            paddingTop: 35,
          },
        }}
      >
        <Tabs.Screen
          name="habits"
          options={{
            title: "Habits",
            tabBarLabel: ({ focused }) => (
              <Text
                style={{
                  color: focused ? Colors.habit.primary : Colors.textMuted,
                  fontSize: 12,
                  fontWeight: "600",
                }}
              >
                Habits
              </Text>
            ),
            tabBarIcon: ({ size, focused }) => (
              <View style={{ borderRadius: 14 }}>
                <Ionicons
                  name="checkmark-circle"
                  size={size + 2}
                  color={focused ? Colors.habit.primary : Colors.textMuted}
                />
              </View>
            ),
          }}
        />

        <Tabs.Screen
          name="bad-habits"
          options={{
            title: "Bad Habits",
            tabBarLabel: ({ focused }) => (
              <Text
                style={{
                  color: focused ? Colors.badHabit.primary : Colors.textMuted,
                  fontSize: 12,
                  fontWeight: "600",
                }}
              >
                Bad Habits
              </Text>
            ),
            tabBarIcon: ({ size, focused }) => (
              <View style={{ borderRadius: 14 }}>
                <Ionicons
                  name="close-circle"
                  size={size + 2}
                  color={focused ? Colors.badHabit.primary : Colors.textMuted}
                />
              </View>
            ),
          }}
        />

        <Tabs.Screen
          name="expenses"
          options={{
            title: "Expenses",
            tabBarLabel: ({ focused }) => (
              <Text
                style={{
                  color: focused ? Colors.expense.primary : Colors.textMuted,
                  fontSize: 12,
                  fontWeight: "600",
                }}
              >
                Expenses
              </Text>
            ),
            tabBarIcon: ({ size, focused }) => (
              <View style={{ borderRadius: 14 }}>
                <Ionicons
                  name="wallet"
                  size={size + 2}
                  color={focused ? Colors.expense.primary : Colors.textMuted}
                />
              </View>
            ),
          }}
        />
      </Tabs>
    </>
  );
}
