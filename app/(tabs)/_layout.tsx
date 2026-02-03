import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { Tabs } from 'expo-router';
import React from "react";

import CustomTabBar from "@/components/CustomTabBar";
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <>
     <Tabs
        tabBar={(props:any) => (
          <CustomTabBar 
            {...props} 
          />
        )}
        screenOptions={{
          tabBarActiveTintColor: Colors[colorScheme ?? "light"].tint,
          headerShown: false,
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Beranda",
            tabBarLabel: "Beranda",
            tabBarIcon: ({ color, size }) => (
              // <Ionicons name="home-outline" size={size} color={color} />
              <MaterialIcons name="home-filled" size={size} color={color} />
            ),
          }}
        />
        
        {/* Hidden Form Tab if needed, otherwise removed. User wanted it removed. */}
        <Tabs.Screen
          name="form"
          options={{
            href: null,
          }}
        />

        <Tabs.Screen
          name="catalog"
          options={{
            href: null,
          }}
        />

        {/* Scan Tab - Visible for CustomTabBar to pick up */}
        <Tabs.Screen
          name="scan"
          options={{
            title: "Scan",
            tabBarLabel: "", 
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="barcode-outline" size={size} color={color} />
            ),
          }}
        />

        <Tabs.Screen
          name="profile"
          options={{
            title: "Profil",
            tabBarLabel: "Profil",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="person-outline" size={size} color={color} />
            ),
          }}
        />
        
      </Tabs>
    </>
  );
}
