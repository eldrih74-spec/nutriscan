/* Модалка добавления продукта + карточка продукта */
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Image, Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useStore } from '../store';
import { MEALS, MEAL_EMOJI, mealName, todayKey } from '../calc';
import { CATS, DB } from '../products';
import { searchProducts } from '../off';
import { Btn, Chip, Field, Title } from '../components/ui';

function ResRow({ prod, onPress, palette }) {
  return (
    <TouchableOpacity onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: palette.line }}>
      <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: palette.card2, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
        {prod.img ? <Image source={{ uri: prod.img }} style={{ width: 42, height: 42 }} /> : <Text style={{ fontSize: 20 }}>🍽</Text>}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: palette.ink, fontWeight: '700', fontSize: 14.5 }} numberOfLines={1}>{prod.name}</Text>
        <Text style={{ color: palette.mut, fontSize: 12 }} numberOfLines={1}>{(prod.brand ? prod.brand + ' · ' : '') + 'Б ' + prod.p + ' · Ж ' + prod.f + ' · У ' + prod.c}</Text>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={{ fontWeight: '800', fontSize: 14, color: palette.ink }}>{prod.kcal}</Text>
        <Text style={{ fontSize: 10.5, color: palette.mut }}>ккал / 100 г</Text>
      </View>
    </TouchableOpacity>
  );
}

export function ProductCardModal({ prod, meal, dateKey, onClose }) {
  const { palette, state, actions } = useStore();
  const [grams, setGrams] = useState('100');
  const [curMeal, setCurMeal] = useState(meal || 'snacks');
  const [fav, setFav] = useState(!!(prod.id && state.favorites.some((x) => x.id === prod.id)));
  const g = parseFloat(grams.replace(',', '.')) || 0;
  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: palette.bg }}>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 18, paddingTop: 50 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <Title size={19} style={{ flex: 1 }}>{prod.name}</Title>
            <TouchableOpacity
              onPress={() => { actions.toggleFav(prod); setFav(!fav); }}
              style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: palette.card2, alignItems: 'center', justifyContent: 'center' }}
            >
              <Text style={{ fontSize: 18 }}>{fav ? '⭐' : '☆'}</Text>
            </TouchableOpacity>
          </View>
          {prod.brand ? <Text style={{ color: palette.mut, fontSize: 13.5, marginBottom: 8 }}>{prod.brand}</Text> : null}
          {prod.img ? <Image source={{ uri: prod.img }} style={{ width: '100%', height: 170, borderRadius: 14, backgroundColor: palette.card2, marginBottom: 12 }} /> : null}
          <Text style={{ fontSize: 38, fontWeight: '800', color: palette.ink }}>
            {prod.kcal} <Text style={{ fontSize: 14, color: palette.mut }}>ккал / 100 г</Text>
          </Text>
          <View style={{ flexDirection: 'row', gap: 8, marginVertical: 14 }}>
            {[['Белки', prod.p], ['Жиры', prod.f], ['Углеводы', prod.c]].map((m) => (
              <View key={m[0]} style={{ flex: 1, backgroundColor: palette.card2, borderRadius: 14, padding: 10, alignItems: 'center' }}>
                <Text style={{ fontWeight: '800', fontSize: 16, color: palette.ink }}>{m[1]} г</Text>
                <Text style={{ fontSize: 11.5, color: palette.mut }}>{m[0]}</Text>
              </View>
            ))}
          </View>
          <Text style={{ color: palette.mut, fontWeight: '700', fontSize: 13, marginBottom: 6 }}>Количество, граммы</Text>
          <Field value={grams} onChangeText={setGrams} keyboardType="decimal-pad" />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 8 }}>
            {[50, 100, 150, 200, 250].map((x) => (
              <Chip key={x} label={x + ' г'} onPress={() => setGrams(String(x))} />
            ))}
          </View>
          <View style={{ backgroundColor: palette.mint, borderRadius: 14, padding: 12, marginTop: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ color: palette.deep, fontWeight: '700' }}>В дневник попадёт</Text>
            <Text style={{ color: palette.deep, fontWeight: '800' }}>
              {Math.round((prod.kcal * g) / 100)} ккал · Б {Math.round((prod.p * g) / 100)} Ж {Math.round((prod.f * g) / 100)} У {Math.round((prod.c * g) / 100)}
            </Text>
          </View>
          <Text style={{ color: palette.mut, fontWeight: '700', fontSize: 13, marginVertical: 8 }}>Приём пищи</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {MEALS.map((m) => (
              <Chip key={m[0]} label={MEAL_EMOJI[m[0]] + ' ' + m[1]} on={curMeal === m[0]} onPress={() => setCurMeal(m[0])} />
            ))}
          </View>
          <Btn
            title="Добавить в дневник"
            style={{ marginTop: 18 }}
            onPress={() => {
              if (!g || g <= 0 || g > 5000) return Alert.alert('Ошибка', 'Введите граммы от 1 до 5000');
              actions.addEntry(dateKey || todayKey(), curMeal, prod, Math.round(g * 10) / 10);
              onClose();
            }}
          />
          <Btn title="Закрыть" kind="s" style={{ marginTop: 10, marginBottom: 30 }} onPress={onClose} />
        </ScrollView>
      </View>
    </Modal>
  );
}

export function AddFoodModal({ meal, dateKey, onClose }) {
  const { palette, state, actions } = useStore();
  const [tab, setTab] = useState('search');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const [cpShow, setCpShow] = useState(false);
  const [remote, setRemote] = useState({ loading: false, items: null });
  const [picked, setPicked] = useState(null);
  const [cp, setCp] = useState({ name: '', brand: '', kcal: '', p: '', f: '', c: '' });

  function runSearch(query) {
    if (query.trim().length < 2) { setRemote({ loading: false, items: null }); return; }
    setRemote({ loading: true, items: null });
    searchProducts(query.trim()).then((items) => setRemote({ loading: false, items }));
  }

  function localResults() {
    const lc = q.trim().toLowerCase();
    if (!lc) return [];
    const all = DB.concat(state.custom, state.favorites, state.recents);
    return all.filter((p) => p.name.toLowerCase().includes(lc) || (p.brand || '').toLowerCase().includes(lc)).slice(0, 8);
  }

  function saveCustom() {
    if (!cp.name.trim()) return Alert.alert('Ошибка', 'Введите название');
    const kcal = parseFloat(cp.kcal.replace(',', '.'));
    if (isNaN(kcal) || kcal < 0 || kcal > 900) return Alert.alert('Ошибка', 'Введите калорийность 0–900');
    const prod = {
      id: 'custom_' + Math.random().toString(36).slice(2, 10), name: cp.name.trim(), brand: cp.brand.trim(),
      kcal, p: parseFloat(cp.p.replace(',', '.')) || 0, f: parseFloat(cp.f.replace(',', '.')) || 0, c: parseFloat(cp.c.replace(',', '.')) || 0,
    };
    actions.addCustom(prod);
    setCp({ name: '', brand: '', kcal: '', p: '', f: '', c: '' });
    setPicked(prod);
  }

  let body = null;
  if (tab === 'search') {
    const local = localResults();
    body = (
      <>
        <Field value={q} onChangeText={(t) => { setQ(t); runSearch(t); }} placeholder="Поиск: «грудка», «творог»…" />
        {local.map((p) => <ResRow key={p.id + p.name} prod={p} palette={palette} onPress={() => setPicked(p)} />)}
        {remote.loading ? <ActivityIndicator style={{ marginVertical: 18 }} color={palette.ac} /> : null}
        {remote.items && remote.items.length ? (
          <>
            <Text style={{ fontSize: 12, color: palette.mut, fontWeight: '700', marginTop: 10, marginBottom: 2 }}>🌍 ИЗ OPEN FOOD FACTS</Text>
            {remote.items.map((p) => <ResRow key={p.id} prod={p} palette={palette} onPress={() => setPicked(p)} />)}
          </>
        ) : null}
        {!remote.loading && remote.items && remote.items.length === 0 && local.length === 0 ? (
          <Text style={{ textAlign: 'center', color: palette.mut, padding: 20 }}>🤷 Ничего не найдено.{'\n'}Добавьте продукт вручную — кнопка ниже.</Text>
        ) : null}
        {!remote.loading && remote.items === null && local.length === 0 ? (
          <Text style={{ textAlign: 'center', color: palette.mut, padding: 20 }}>🔍 Введите название продукта.{'\n'}Ищем в базе и в Open Food Facts.</Text>
        ) : null}
      </>
    );
  } else if (tab === 'cats') {
    body = (
      <>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
          {CATS.filter((c) => c[0] !== 'all').map((c) => <Chip key={c[0]} label={c[1]} on={cat === c[0]} onPress={() => setCat(c[0])} />)}
        </View>
        {catBody}
      </>
    );
  } else if (tab === 'fav') {
    body = state.favorites.length
      ? state.favorites.map((p) => <ResRow key={p.id + p.name} prod={p} palette={palette} onPress={() => setPicked(p)} />)
      : <Text style={{ textAlign: 'center', color: palette.mut, padding: 30 }}>⭐ Здесь появятся избранные продукты</Text>;
  } else if (tab === 'rec') {
    body = state.recents.length
      ? state.recents.map((p) => <ResRow key={p.id + p.name} prod={p} palette={palette} onPress={() => setPicked(p)} />)
      : <Text style={{ textAlign: 'center', color: palette.mut, padding: 30 }}>🕘 История добавлений появится здесь</Text>;
  } else if (tab === 'own') {
    body = (
      <>
        {state.custom.length
          ? state.custom.map((p) => <ResRow key={p.id} prod={p} palette={palette} onPress={() => setPicked(p)} />)
          : <Text style={{ textAlign: 'center', color: palette.mut, padding: 20 }}>✍️ Свои продукты</Text>}
        {state.recipes.map((r) => (
          <TouchableOpacity key={r.id} onPress={() => setPicked({ id: 'recipe_' + r.id, name: '🥘 ' + r.name, brand: 'рецепт · 1 порция', kcal: Math.round(r.perServing.kcal), p: Math.round(r.perServing.p), f: Math.round(r.perServing.f), c: Math.round(r.perServing.c) })} style={{ flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: palette.line }}>
            <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: palette.card2, alignItems: 'center', justifyContent: 'center' }}><Text>🥘</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: palette.ink, fontWeight: '700' }}>{r.name}</Text>
              <Text style={{ color: palette.mut, fontSize: 12 }}>{r.items.length} ингредиентов · {r.servings} порц.</Text>
            </View>
            <Text style={{ fontWeight: '800', color: palette.ink }}>{Math.round(r.perServing.kcal)} ккал</Text>
          </TouchableOpacity>
        ))}
      </>
    );
  }

  let catBody = null;
  if (tab === 'cats') {
    const list = cat === 'all' ? DB : DB.filter((p) => p.cat === cat);
    catBody = list.map((p) => <ResRow key={p.id} prod={p} palette={palette} onPress={() => setPicked(p)} />);
  }

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: palette.bg }}>
        {picked ? (
          <ProductCardModal prod={picked} meal={meal} dateKey={dateKey} onClose={() => setPicked(null)} />
        ) : null}
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 18, paddingTop: 50 }}>
          <Title size={21}>Добавить продукт</Title>
          <Text style={{ color: palette.mut, fontSize: 13, fontWeight: '600', marginTop: 4, marginBottom: 10 }}>
            Куда добавить: {MEAL_EMOJI[meal]} {mealName(meal)}
          </Text>
          <View style={{ flexDirection: 'row', gap: 6, marginBottom: 12, flexWrap: 'wrap' }}>
            {[['search', '🔍 Поиск'], ['cats', '📂 Категории'], ['fav', '⭐ Избранное'], ['rec', '🕘 Недавние'], ['own', '✍️ Свои']].map((t) => (
              <Chip key={t[0]} label={t[1]} on={tab === t[0]} onPress={() => setTab(t[0])} />
            ))}
          </View>
          {body}
          <Btn title="＋ Создать свой продукт" kind="s" style={{ marginTop: 16, marginBottom: 30 }} onPress={() => { setTab('own'); setCpShow(true); }} />
          {cpShow ? (
            <View style={{ backgroundColor: palette.card, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: palette.line, marginBottom: 40 }}>
              <Title size={16}>Новый продукт</Title>
              <Text style={{ color: palette.mut, fontSize: 13, fontWeight: '700', marginTop: 8, marginBottom: 4 }}>Название *</Text>
              <Field value={cp.name} onChangeText={(v) => setCp({ ...cp, name: v })} placeholder="Мамин пирог с яблоками" />
              <Text style={{ color: palette.mut, fontSize: 13, fontWeight: '700', marginTop: 8, marginBottom: 4 }}>Ккал / 100 г *</Text>
              <Field value={cp.kcal} onChangeText={(v) => setCp({ ...cp, kcal: v })} keyboardType="decimal-pad" placeholder="250" />
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                {['p', 'f', 'c'].map((k) => (
                  <View key={k} style={{ flex: 1 }}>
                    <Text style={{ color: palette.mut, fontSize: 12, fontWeight: '700', marginBottom: 4 }}>{k === 'p' ? 'Белки' : k === 'f' ? 'Жиры' : 'Углев.'}, г</Text>
                    <Field value={cp[k]} onChangeText={(v) => setCp({ ...cp, [k]: v })} keyboardType="decimal-pad" />
                  </View>
                ))}
              </View>
              <Btn title="Сохранить продукт" style={{ marginTop: 12 }} onPress={saveCustom} />
            </View>
          ) : null}
        </ScrollView>
        <TouchableOpacity onPress={onClose} style={{ position: 'absolute', top: 46, right: 16, width: 40, height: 40, borderRadius: 12, backgroundColor: palette.card2, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 18, color: palette.ink }}>✕</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}
