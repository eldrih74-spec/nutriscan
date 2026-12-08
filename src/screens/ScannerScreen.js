/* Сканер штрихкодов (камера + Open Food Facts) и AI-фото блюда (демо) */
import React, { useRef, useState } from 'react';
import { Alert, Image, Linking, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useStore } from '../store';
import { todayKey } from '../calc';
import { DISHES } from '../products';
import { productByBarcode } from '../off';
import { Btn, Card, Chip, Field, Sub, Title } from '../components/ui';
import { ProductCardModal, AddFoodModal } from './AddFoodModal';

export default function ScannerScreen() {
  const { palette, state, actions } = useStore();
  const [perm, requestPerm] = useCameraPermissions();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [found, setFound] = useState(null);
  const [aiRows, setAiRows] = useState(null);
  const [aiMeal, setAiMeal] = useState('lunch');
  const [aiPhoto, setAiPhoto] = useState(null);
  const scannedRef = useRef(false);

  async function lookup(raw) {
    const c = String(raw).replace(/\D/g, '');
    if (c.length < 6) return Alert.alert('Ошибка', 'Введите числовой код 6–14 цифр');
    setBusy(true);
    try {
      const prod = await productByBarcode(c);
      if (prod) {
        setFound(prod);
      } else {
        Alert.alert('Продукт не найден', 'Штрихкод ' + c + ' не найден в Open Food Facts. Найдите продукт по названию или добавьте вручную.');
      }
    } catch (e) {
      Alert.alert('Нет соединения', 'Не удалось связаться с Open Food Facts. Проверьте интернет или введите продукт вручную через поиск.');
    } finally {
      setBusy(false);
      scannedRef.current = false;
    }
  }

  function takePhoto() {
    ImagePicker.launchCameraAsync({ quality: 0.5 }).then((res) => {
      if (res.canceled) return;
      const uri = res.assets[0].uri;
      const seed = uri.length + (res.assets[0].fileSize || 0);
      const main = DISHES[seed % DISHES.length];
      setAiPhoto(uri);
      setAiRows([{ ...main, grams: String(main.grams) }]);
    });
  }

  function saveAi() {
    const day = todayKey();
    let added = 0;
    aiRows.forEach((r) => {
      const g = parseFloat(String(r.grams).replace(',', '.')) || 0;
      if (g <= 0) return;
      actions.addEntry(day, aiMeal, { name: r.name, brand: 'AI-фото', kcal: r.kcal, p: 0, f: 0, c: 0 }, g);
      added += 1;
    });
    if (!added) return Alert.alert('Ошибка', 'Не выбрано ни одного продукта');
    setAiRows(null);
    setAiPhoto(null);
    Alert.alert('Готово', '🍽 Добавлено в ' + aiMeal);
  }

  const aiTotal = (aiRows || []).reduce((s, r) => s + ((r.kcal * (parseFloat(String(r.grams).replace(',', '.')) || 0)) / 100), 0);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: palette.bg }} contentContainerStyle={{ padding: 16, paddingTop: 54, paddingBottom: 110 }}>
      <Text style={{ fontSize: 24, fontWeight: '800', color: palette.ink }}>Сканер</Text>
      <Sub style={{ marginBottom: 14 }}>наведите камеру на штрихкод</Sub>

      {found ? <ProductCardModal prod={found} meal="snacks" dateKey={todayKey()} onClose={() => { setFound(null); scannedRef.current = false; }} /> : null}

      {perm && perm.granted ? (
        <View style={{ borderRadius: 24, overflow: 'hidden', backgroundColor: '#0B0F0C' }}>
          <CameraView
            style={{ width: '100%', aspectRatio: 3 / 3.4 }}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }}
            onBarcodeScanned={({ data }) => {
              if (scannedRef.current || busy) return;
              scannedRef.current = true;
              lookup(data);
            }}
          />
        </View>
      ) : (
        <Card>
          <Text style={{ fontSize: 34, textAlign: 'center', marginBottom: 8 }}>📷</Text>
          <Sub style={{ textAlign: 'center' }}>
            {perm && !perm.granted
              ? 'Доступ к камере запрещён. Разрешите камеру, чтобы сканировать штрихкоды.'
              : 'Камера нужна для сканирования штрихкодов продуктов.'}
          </Sub>
          <Btn title="Разрешить камеру" style={{ marginTop: 12 }} onPress={() => requestPerm().then((p) => { if (!p.granted) Linking.openSettings(); })} />
        </Card>
      )}

      {busy ? <Sub style={{ textAlign: 'center', marginTop: 12 }}>Поиск продукта…</Sub> : null}

      <Card style={{ marginTop: 14 }}>
        <Sub style={{ marginBottom: 8 }}>Ввести штрихкод вручную (EAN / UPC)</Sub>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Field value={code} onChangeText={setCode} placeholder="4600682500576" keyboardType="number-pad" style={{ flex: 1 }} />
          <Btn title="Найти" style={{ width: 110, paddingVertical: 0 }} onPress={() => lookup(code)} />
        </View>
      </Card>

      <Card style={{ marginTop: 14 }}>
        <Title size={16}>📸 AI-распознавание блюда</Title>
        <Sub style={{ marginTop: 4 }}>
          Сфотографируйте еду — предложим состав и калорийность. Результат можно проверить и скорректировать (демо-режим распознавания).
        </Sub>
        <Btn title="Сфотографировать блюдо" style={{ marginTop: 12 }} onPress={takePhoto} />
      </Card>

      {aiRows ? (
        <Card style={{ marginTop: 14 }}>
          <Title size={16}>Результат распознавания</Title>
          {aiPhoto ? <Image source={{ uri: aiPhoto }} style={{ width: '100%', height: 180, borderRadius: 14, marginTop: 10 }} /> : null}
          {aiRows.map((r, i) => (
            <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 }}>
              <View style={{ flex: 1 }}>
                <Field value={r.name} onChangeText={(t) => setAiRows(aiRows.map((x, j) => (j === i ? { ...x, name: t } : x)))} style={{ paddingVertical: 9 }} />
              </View>
              <Field value={r.grams} onChangeText={(t) => setAiRows(aiRows.map((x, j) => (j === i ? { ...x, grams: t } : x)))} keyboardType="decimal-pad" style={{ width: 80, paddingVertical: 9 }} />
              <TouchableOpacity onPress={() => setAiRows(aiRows.filter((_, j) => j !== i))} style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: palette.card2, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: palette.red }}>🗑</Text>
              </TouchableOpacity>
            </View>
          ))}
          <Text style={{ color: palette.mut, fontSize: 12, marginTop: 6 }}>{Math.round((aiRows[0] && aiRows[0].kcal) || 0)} ккал/100 г у первого продукта</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
            {[['breakfast', '🌅 Завтрак'], ['lunch', '🍲 Обед'], ['dinner', '🌙 Ужин'], ['snacks', '🍎 Перекусы']].map((m) => (
              <Chip key={m[0]} label={m[1]} on={aiMeal === m[0]} onPress={() => setAiMeal(m[0])} />
            ))}
          </View>
          <View style={{ backgroundColor: palette.mint, borderRadius: 14, padding: 12, marginTop: 12, flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: palette.deep, fontWeight: '700' }}>Итого</Text>
            <Text style={{ color: palette.deep, fontWeight: '800' }}>{Math.round(aiTotal)} ккал</Text>
          </View>
          <Btn title="✓ Сохранить в дневник" style={{ marginTop: 12 }} onPress={saveAi} />
          <Btn title="Отмена" kind="s" style={{ marginTop: 10 }} onPress={() => { setAiRows(null); setAiPhoto(null); }} />
        </Card>
      ) : null}

      <AddFoodHint />
    </ScrollView>
  );
}

function AddFoodHint() {
  const { palette } = useStore();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Btn title="🔍 Найти продукт по названию" kind="s" style={{ marginTop: 14 }} onPress={() => setOpen(true)} />
      {open ? <AddFoodModal meal="snacks" dateKey={todayKey()} onClose={() => setOpen(false)} /> : null}
    </>
  );
}
