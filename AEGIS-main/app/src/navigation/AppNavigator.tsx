import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Text, View, StyleSheet, Platform } from "react-native";
import {
  ShieldCheck,
  FolderLock,
  PhoneCall,
} from "lucide-react-native";

import { HomeScreen } from "../screens/HomeScreen";
import { ReportScreen } from "../screens/ReportScreen";
import { EmergencyScreen } from "../screens/EmergencyScreen";
import { VaultScreen } from "../screens/VaultScreen";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: "#0F172A",
        tabBarInactiveTintColor: "#94A3B8",
        tabBarLabel: ({ focused, color }) => {
          return (
            <Text
              style={[
                styles.tabLabel,
                { color, fontWeight: focused ? "800" : "600" },
              ]}
            >
              {route.name}
            </Text>
          );
        },
        tabBarIcon: ({ focused, color }) => {
          if (route.name === "Home") {
            return (
              <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
                <ShieldCheck
                  size={20}
                  color={focused ? "#0F172A" : "#94A3B8"}
                  strokeWidth={focused ? 2.5 : 2}
                />
              </View>
            );
          }
          if (route.name === "Vault") {
            return (
              <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
                <FolderLock
                  size={20}
                  color={focused ? "#0F172A" : "#94A3B8"}
                  strokeWidth={focused ? 2.5 : 2}
                />
              </View>
            );
          }
          if (route.name === "1930 Helpline") {
            return (
              <View
                style={[
                  styles.iconWrap,
                  focused && styles.iconWrapActiveAlert,
                ]}
              >
                <PhoneCall
                  size={20}
                  color={focused ? "#DC2626" : "#94A3B8"}
                  strokeWidth={focused ? 2.5 : 2}
                />
              </View>
            );
          }
          return null;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Vault" component={VaultScreen} />
      <Tab.Screen name="1930 Helpline" component={EmergencyScreen} />
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="MainTabs" component={TabNavigator} />
        <Stack.Screen name="Report" component={ReportScreen} />
        <Stack.Screen name="Emergency" component={EmergencyScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: "#FFFFFF",
    borderTopColor: "#E2E8F0",
    borderTopWidth: 1,
    height: Platform.OS === "ios" ? 84 : 64,
    paddingBottom: Platform.OS === "ios" ? 24 : 8,
    paddingTop: 8,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 8,
  },
  tabLabel: {
    fontSize: 10,
    letterSpacing: 0.3,
    marginTop: 2,
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  iconWrapActive: {
    backgroundColor: "#F1F5F9",
  },
  iconWrapActiveAlert: {
    backgroundColor: "#FEE2E2",
  },
});
