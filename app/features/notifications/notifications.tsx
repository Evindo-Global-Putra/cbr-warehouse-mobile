import { Ionicons } from "@expo/vector-icons";
import { router, Stack } from "expo-router";
import React, { useState } from "react";
import {
    Dimensions,
    FlatList,
    Text,
    TouchableOpacity,
    View
} from "react-native";

const { width } = Dimensions.get("window");

// Dummy Data
const DUMMY_NOTIFICATIONS = [
  {
    id: "1",
    title: "Vista rewards club...",
    description: "Earn Points without making a purchase\nComplete your first mission today!",
    date: "Dec 16, 2023",
    unread: true,
  },
  {
    id: "2",
    title: "The Vista rewards cl...",
    description: "Keep paying with Vista to boost your\npoints and unlock rewards. It's as simple\nas that.",
    date: "Dec 12, 2023",
    unread: true,
  },
];

export default function NotificationScreen() {
  // Toggle this to test empty state vs populated state
  const [notifications, setNotifications] = useState(DUMMY_NOTIFICATIONS);

  const renderItem = ({ item }: { item: typeof DUMMY_NOTIFICATIONS[0] }) => (
    <View className="flex-row items-start bg-white p-4 mb-3 rounded-2xl shadow-sm">
      {/* Icon Circle */}
      <View className="w-12 h-12 bg-pink-200 rounded-full items-center justify-center mr-3">
        {/* Using a text 'V.' to match the user's image closer, or a bell icon as requested '2 icon bel' */}
         {/* User asked for "2 icon bel" (bell icons) so I will use bell icons */}
        <Ionicons name="notifications" size={24} color="#000" />
      </View>

      <View className="flex-1">
        <View className="flex-row justify-between items-start">
          <Text className="font-bold text-gray-900 flex-1 mr-2" numberOfLines={1}>
            {item.title}
          </Text>
          <View className="flex-row items-center">
             <Text className="text-gray-500 text-xs font-medium mr-2">
              {item.date}
            </Text>
            {item.unread && (
              <View className="w-2.5 h-2.5 bg-blue-500 rounded-full" />
            )}
          </View>
        </View>
        
        <Text className="text-gray-800 text-sm mt-1 leading-5">
            {item.description}
        </Text>
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-gray-50">
      <Stack.Screen
        options={{
          headerShown: true,
          title: "Notifications",
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()} className="mr-4">
              <Ionicons name="arrow-back" size={24} color="black" />
            </TouchableOpacity>
          ),
          headerShadowVisible: false,
          headerStyle: { backgroundColor: "#F9FAFB" }, // Match bg-gray-50
        }}
      />

      <View className="flex-1 px-5 pt-4">
        {notifications.length === 0 ? (
          // EMPTY STATE
          <View className="flex-1 items-center justify-center pb-20">
            <View className="w-40 h-40 bg-blue-100 rounded-full items-center justify-center mb-6 relative">
                 {/* Placeholder for the 'Mailbox' graphic. Using a large Icon for now. */}
                 <Ionicons name="mail-unread" size={80} color="#3B82F6" />
                 <View className="absolute top-8 right-8 w-4 h-4 bg-red-500 rounded-full border-2 border-white" />
            </View>
            
            <Text className="text-2xl font-bold text-gray-900 mb-2">
              No notifications yet
            </Text>
            <Text className="text-gray-500 text-center px-10 mb-8 leading-6">
              Your notification will appear here once you've received them.
            </Text>
            
            {/* <View className="items-center">
                <Text className="text-gray-900 font-medium mb-1">
                    Missing notifications?
                </Text>
                 <TouchableOpacity>
                     <Text className="text-blue-600 font-medium">
                         Go to historical notifications.
                     </Text>
                 </TouchableOpacity>
            </View> */}
          </View>
        ) : (
          // POPULATED LIST
          <FlatList
            data={notifications}
            renderItem={renderItem}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 20 }}
             ListFooterComponent={
              // Added a temporary button to clear notifications to easily test empty state
                <TouchableOpacity 
                    onPress={() => setNotifications([])}
                    className="mt-10 self-center"
                >
                    <Text className="text-gray-400 text-xs">Test Empty State (Clear All)</Text>
                </TouchableOpacity>
            }
          />
        )}
      </View>
    </View>
  );
}
