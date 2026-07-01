import {
  Tabs, TabList, TabTrigger, TabSlot, TabTriggerSlotProps, TabListProps,
} from 'expo-router/ui';
import { Pressable, useColorScheme, View, StyleSheet } from 'react-native';
import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';
import { Colors, MaxContentWidth, Spacing } from '@/constants/theme';

const tabs: { name: string; href: any; label: string }[] = [
  { name: 'index', href: '/', label: 'LIVE MAP' },
  { name: 'navigation', href: '/navigation', label: 'NAVIGATION' },
  { name: 'notifications', href: '/notifications', label: 'ALERTS' },
  { name: 'utilities', href: '/utilities', label: 'UTILITIES' },
  { name: 'settings', href: '/settings', label: 'SETTINGS' },
];

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <CustomTabList>
          {tabs.map((tab) => (
            <TabTrigger key={tab.name} name={tab.name} href={tab.href} asChild>
              <TabButton>{tab.label}</TabButton>
            </TabTrigger>
          ))}
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

export function TabButton({ children, isFocused, ...props }: TabTriggerSlotProps) {
  return (
    <Pressable {...props} style={({ pressed }) => pressed && styles.pressed}>
      <ThemedView
        type={isFocused ? 'backgroundSelected' : 'backgroundElement'}
        style={styles.tabButtonView}
      >
        <ThemedText type="small" themeColor={isFocused ? 'text' : 'textSecondary'}>
          {children}
        </ThemedText>
      </ThemedView>
    </Pressable>
  );
}

export function CustomTabList(props: TabListProps) {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];

  return (
    <View {...props} style={styles.tabListContainer}>
      <ThemedView type="backgroundElement" style={styles.innerContainer}>
        <ThemedText type="smallBold" style={styles.brandText}>
          NEXT DEFENCE
        </ThemedText>
        {props.children}
      </ThemedView>
    </View>
  );
}

const styles = StyleSheet.create({
  tabListContainer: {
    position: 'absolute', width: '100%', padding: Spacing.three,
    justifyContent: 'center', alignItems: 'center', flexDirection: 'row',
  },
  innerContainer: {
    paddingVertical: Spacing.two, paddingHorizontal: Spacing.five,
    borderRadius: Spacing.five, flexDirection: 'row', alignItems: 'center',
    flexGrow: 1, gap: Spacing.two, maxWidth: MaxContentWidth,
  },
  brandText: { marginRight: 'auto', fontSize: 12, letterSpacing: 2 },
  pressed: { opacity: 0.7 },
  tabButtonView: { paddingVertical: Spacing.one, paddingHorizontal: Spacing.three, borderRadius: Spacing.three },
});
