/* НутриСкан — точка входа: навигация, нижняя панель, PIN-блокировка */
import React, { useState } from 'react';
import { Platform, Text, TouchableOpacity, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StoreProvider, useStore } from './src/store';
import OnboardingScreen from './src/screens/OnboardingScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import DiaryScreen from './src/screens/DiaryScreen';
import ScannerScreen from './src/screens/ScannerScreen';
import StatsScreen from './src/screens/StatsScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import { Field } from './src/components/ui';
import { pinHash } from './src/calc';

const Tab = createBottomTabNavigator();

const ICONS = {
  'Главная': '🏠',
  'Дневник': '📖',
  'Сканер': '📷',
  'Статистика': '📊',
  'Профиль': '👤',
};

function TabBar({ state, navigation }) {
  const { palette, isDark } = useStore();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        position: 'absolute',
        bottom: 10,
        left: '50%',
        transform: [{ translateX: -230 }],
        width: 460,
        maxWidth: '94%',
        height: 68,
        backgroundColor: palette.card,
        borderRadius: 26,
        borderWidth: 1,
        borderColor: palette.line,
        flexDirection: 'row',
        alignItems: 'stretch',
        justifyContent: 'space-around',
        paddingHorizontal: 8,
        shadowColor: '#000',
        shadowOpacity: 0.12,
        shadowRadius: 20,
        shadowOffset: { width: 0, height: 8 },
        elevation: 12,
      }}
    >
      {state.routes.map((route, i) => {
        const focused = state.index === i;
        const isScan = route.name === 'Сканер';
        return (
          <TouchableOpacity
            key={route.key}
            onPress={() => navigation.navigate(route.name)}
            style={{ flex: isScan ? 0.001 : 1, alignItems: 'center', justifyContent: 'center', position: 'relative' }}
            activeOpacity={0.8}
          >
            {isScan ? (
              <View
                style={{
                  position: 'absolute',
                  top: -26,
                  width: 62,
                  height: 62,
                  borderRadius: 31,
                  backgroundColor: palette.ac,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderWidth: 5,
                  borderColor: isDark ? palette.bg : '#F4F6F1',
                  shadowColor: palette.ac2,
                  shadowOpacity: 0.5,
                  shadowRadius: 14,
                  shadowOffset: { width: 0, height: 8 },
                  elevation: 14,
                }}
              >
                <Text style={{ fontSize: 24 }}>📷</Text>
              </View>
            ) : (
              <>
                <Text style={{ fontSize: 21, opacity: focused ? 1 : 0.75 }}>{ICONS[route.name]}</Text>
                <Text
                  style={{
                    fontSize: 10.5,
                    marginTop: 2,
                    fontWeight: focused ? '800' : '600',
                    color: focused ? palette.ac2 : palette.mut,
                  }}
                >
                  {route.name}
                </Text>
              </>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function Root() {
  const { state, ready } = useStore();
  const [unlocked, setUnlocked] = useState(false);
  if (!ready) return null;
  if (state.pin && !unlocked) return <LockGate pin={state.pin} onUnlock={() => setUnlocked(true)} />;
  if (!state.user.onboarded) return <OnboardingScreen />;
  return (
    <NavigationContainer>
      <Tab.Navigator
        tabBar={(props) => <TabBar {...props} />}
        screenOptions={{ headerShown: false }}
      >
        <Tab.Screen name="Главная" component={DashboardScreen} />
        <Tab.Screen name="Дневник" component={DiaryScreen} />
        <Tab.Screen name="Сканер" component={ScannerScreen} />
        <Tab.Screen name="Статистика" component={StatsScreen} />
        <Tab.Screen name="Профиль" component={ProfileScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

function LockGate({ pin, onUnlock }) {
  const { palette } = useStore();
  const [buf, setBuf] = useState('');
  const [wrong, setWrong] = useState(false);
  const press = (n) => {
    const next = buf + n;
    if (next.length >= 4) {
      if (pinHash(next) === pin) onUnlock();
      else {
        setWrong(true);
        setTimeout(() => setWrong(false), 500);
        setBuf('');
      }
      return;
    }
    setBuf(next);
  };
  return (
    <View style={{ flex: 1, backgroundColor: palette.bg, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24, opacity: wrong ? 0.6 : 1 }}>
      <Text style={{ fontSize: 42 }}>🔒</Text>
      <Text style={{ fontSize: 20, fontWeight: '800', color: palette.ink }}>Введите PIN-код</Text>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {[0, 1, 2, 3].map((i) => (
          <View key={i} style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: i < buf.length ? palette.ac : palette.line }} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center', marginTop: 10 }}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <TouchableOpacity key={n} onPress={() => press(n)} style={{ width: 66, height: 66, borderRadius: 33, backgroundColor: palette.card, borderWidth: 1, borderColor: palette.line, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 22, fontWeight: '700', color: palette.ink }}>{n}</Text>
          </TouchableOpacity>
        ))}
        <View style={{ width: 66 }} />
        <TouchableOpacity onPress={() => press('0')} style={{ width: 66, height: 66, borderRadius: 33, backgroundColor: palette.card, borderWidth: 1, borderColor: palette.line, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 22, fontWeight: '700', color: palette.ink }}>0</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setBuf(buf.slice(0, -1))} style={{ width: 66, height: 66, borderRadius: 33, backgroundColor: palette.card, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 20, color: palette.ink }}>⌫</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

/* Экран ошибки: в release-сборке React Native не показывает красный экран,
   и любая неперехваченная JS-ошибка молча закрывает приложение.
   Поэтому перехватываем её сами и показываем текст — его можно заскриншотить. */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { err: null };
  }
  static getDerivedStateFromError(err) {
    return { err };
  }
  componentDidCatch(err, info) {
    console.error('App error:', err, info && info.componentStack);
  }
  render() {
    if (this.state.err) {
      const e = this.state.err;
      const msg = 'Ошибка приложения\n\n' + (e && e.message ? e.message : String(e)) + (e && e.componentStack ? '\n' + e.componentStack : '');
      return (
        <View style={{ flex: 1, backgroundColor: '#fff', padding: 20, justifyContent: 'center' }}>
          <Text selectable style={{ color: '#111', fontSize: 14 }}>{msg}</Text>
        </View>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <StoreProvider>
          <StatusBar style="auto" />
          <Root />
        </StoreProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
