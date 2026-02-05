import { Ionicons } from '@expo/vector-icons';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Dimensions, Platform, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { width } = Dimensions.get('window');

  return (
    <View className="absolute bottom-0 w-full items-center pointer-events-box-none"> 
      {/* Background shape - simplified to specific width or full width depending on design. 
          Here we use full width with rounded corners like a floating dock or just standard bar */}
      <View 
        className="bg-[#1E57E2] flex-row items-center justify-around w-full shadow-lg"
        style={{ 
            height: 60,
            paddingBottom: Platform.OS === 'ios' ? insets.bottom : 0,
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            shadowColor: "#000",
            shadowOffset: {
                width: 0,
                height: -4,
            },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 10,
            marginBottom: 40,
            
        }}
      >
        {state.routes.map((route: any, index: number) => {
          const options: any = descriptors[route.key].options;
          
          // Skip if href is null (hidden tabs), 'form' or 'catalog'
          if (options.href === null || route.name === 'form' || route.name === 'catalog') return null;

          const isFocused = state.index === index;
          const isScan = route.name === 'scan';

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };

          // Special rendering for Scan button (Middle Floating)
          if (isScan) {
             return (
                 <View key={route.key} className="relative -top-8" style={{ zIndex: 10 }}>
                     <TouchableOpacity
                        onPress={onPress}
                        activeOpacity={0.8}
                     >
                        <LinearGradient
                            colors={['#1E57E2', '#18367F']}
                            className="w-16 h-16 items-center justify-center shadow-lg"
                            style={{
                                shadowColor: "#000",
                                shadowOffset: { width: 0, height: 4 },
                                shadowOpacity: 0.3,
                                shadowRadius: 4,
                                elevation: 8,
                                borderRadius: 16,
                                transform: [{ rotate: '45deg' }]
                            }}
                        >
                            <View style={{ transform: [{ rotate: '-45deg' }] }}>
                                <Ionicons name="barcode-outline" size={32} color="white" />
                            </View>
                        </LinearGradient>
                     </TouchableOpacity>
                 </View>
             )
          }

          const getIcon = () => {
            // Using the first color of the requested gradient for focused state
            // to maintain consistency with the scan button.
            const activeColor = '#ffffff';
            const inactiveColor = '#9CA3AF';

            if (route.name === 'index') {
              return isFocused ? 
                <Ionicons name="home" size={28} color={activeColor} /> :
                <Ionicons name="home-outline" size={28} color={inactiveColor} />;
            } else if (route.name === 'profile') {
              return isFocused ? 
                <Ionicons name="person" size={28} color={activeColor} /> : 
                <Ionicons name="person-outline" size={28} color={inactiveColor} />;
            }
            return null;
          };

          const label =
            options.tabBarLabel !== undefined
              ? options.tabBarLabel
              : options.title !== undefined
              ? options.title
              : route.name;

          const labelColor = isFocused ? '#ffffff' : '#9CA3AF';

          return (
            <TouchableOpacity
              key={route.key}
              onPress={onPress}
              className="flex-1 items-center justify-center"
              activeOpacity={0.7}
            >
              {getIcon()}
              <Text style={{ color: labelColor, fontSize: 10, fontWeight: isFocused ? '600' : '400' }}>
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}
