/* Базовые UI-компоненты дизайн-системы */
import React from 'react';
import { Text, TextInput, TouchableOpacity, View, Switch as RNSwitch, StyleSheet } from 'react-native';
import { useStore } from '../store';

export function Card({ children, style }) {
  const { palette } = useStore();
  return (
    <View
      style={[
        {
          backgroundColor: palette.card,
          borderRadius: 20,
          padding: 16,
          borderWidth: 1,
          borderColor: palette.line,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function Btn({ title, onPress, kind = 'p', icon, style, disabled }) {
  const { palette } = useStore();
  const bg = kind === 'p' ? { backgroundColor: palette.ac } : kind === 'd' ? { backgroundColor: 'transparent' } : { backgroundColor: palette.card };
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      disabled={disabled}
      style={[
        {
          borderRadius: 14,
          paddingVertical: 15,
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
          gap: 8,
          borderWidth: kind === 'p' ? 0 : 1.5,
          borderColor: kind === 'd' ? palette.red : palette.line,
        },
        bg,
        style,
      ]}
    >
      {icon}
      <Text style={{ color: kind === 'd' ? palette.red : kind === 'p' ? '#fff' : palette.ink, fontWeight: '700', fontSize: 16 }}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

export function Chip({ label, on, onPress, style }) {
  const { palette } = useStore();
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={[
        {
          paddingHorizontal: 14,
          paddingVertical: 8,
          borderRadius: 100,
          backgroundColor: on ? palette.mint : palette.card,
          borderWidth: 1.5,
          borderColor: on ? palette.ac : palette.line,
        },
        style,
      ]}
    >
      <Text style={{ fontSize: 13.5, fontWeight: '600', color: on ? palette.deep : palette.mut }}>{label}</Text>
    </TouchableOpacity>
  );
}

export function Field({ value, onChangeText, placeholder, keyboardType, style, secure, center }) {
  const { palette } = useStore();
  return (
    <TextInput
      value={String(value ?? '')}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={palette.mut}
      keyboardType={keyboardType}
      secureTextEntry={secure}
      style={[
        {
          backgroundColor: palette.card,
          borderWidth: 1.5,
          borderColor: palette.line,
          borderRadius: 14,
          paddingVertical: 12,
          paddingHorizontal: 14,
          fontSize: 16,
          color: palette.ink,
        },
        center && { textAlign: 'center' },
        style,
      ]}
    />
  );
}

export function Seg({ options, value, onChange, style }) {
  const { palette } = useStore();
  return (
    <View style={[{ flexDirection: 'row', backgroundColor: palette.card2, borderRadius: 12, padding: 3, gap: 3 }, style]}>
      {options.map((o) => (
        <TouchableOpacity
          key={o[0]}
          onPress={() => onChange(o[0])}
          style={{
            flex: 1,
            paddingVertical: 8,
            borderRadius: 10,
            backgroundColor: value === o[0] ? palette.card : 'transparent',
          }}
        >
          <Text style={{ textAlign: 'center', fontSize: 13.5, fontWeight: '600', color: value === o[0] ? palette.ink : palette.mut }}>
            {o[1]}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

export function SwitchRow({ icon, title, sub, value, onChange, last }) {
  const { palette } = useStore();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: last ? 0 : 1, borderBottomColor: palette.line }}>
      <Text style={{ fontSize: 22, marginRight: 12 }}>{icon}</Text>
      <View style={{ flex: 1 }}>
        <Text style={{ color: palette.ink, fontWeight: '700', fontSize: 15 }}>{title}</Text>
        {sub ? <Text style={{ color: palette.mut, fontSize: 12.5, marginTop: 2 }}>{sub}</Text> : null}
      </View>
      <RNSwitch value={value} onValueChange={onChange} trackColor={{ true: palette.ac, false: palette.line }} thumbColor="#fff" />
    </View>
  );
}

export function Title({ children, size = 20, style }) {
  const { palette } = useStore();
  return <Text style={[{ fontSize: size, fontWeight: '800', color: palette.ink }, style]}>{children}</Text>;
}

export function Sub({ children, style }) {
  const { palette } = useStore();
  return <Text style={[{ fontSize: 13.5, color: palette.mut, fontWeight: '600' }, style]}>{children}</Text>;
}

const styles = StyleSheet.create({});
