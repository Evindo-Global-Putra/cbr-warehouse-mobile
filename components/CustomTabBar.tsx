import { Ionicons } from '@expo/vector-icons';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import React from 'react';
import { Dimensions, Platform, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { width } = Dimensions.get('window');

  return (
    <View className="absolute bottom-0 w-full items-center pointer-events-box-none"> 
      {/* Background shape - simplified to specific width or full width depending on design. 
          Here we use full width with rounded corners like a floating dock or just standard bar */}
      <View 
        className="bg-white flex-row items-center justify-around w-full shadow-lg"
        style={{ 
            height: 70,
            paddingBottom: Platform.OS === 'ios' ? insets.bottom : 10,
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
                        className="w-16 h-16 bg-gray-900 rounded-2xl items-center justify-center shadow-lg"
                        style={{
                            shadowColor: "#000",
                            shadowOffset: { width: 0, height: 4 },
                            shadowOpacity: 0.3,
                            shadowRadius: 4,
                            elevation: 8,
                            transform: [{ rotate: '45deg' }] // Optional design flair: rotated square or just normal
                        }}
                        activeOpacity={0.8}
                     >
                         <View style={{ transform: [{ rotate: '-45deg' }] }}>
                            <Ionicons name="barcode-outline" size={32} color="white" />
                         </View>
                     </TouchableOpacity>
                 </View>
             )
          }

          return (
            <TouchableOpacity
              key={route.key}
              onPress={onPress}
              className="flex-1 items-center justify-center py-1"
              activeOpacity={0.7}
            >
              <Ionicons 
                name={isFocused ? (route.name === 'index' ? 'home' : 'person') : (route.name === 'index' ? 'home-outline' : 'person-outline')} 
                size={28} 
                color={isFocused ? '#111827' : '#9CA3AF'} 
              />
              {/* No text labels as per requested "clean" look or wireframe */}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}
