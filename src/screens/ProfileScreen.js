/* Профиль: цели, рецепты, напоминания, тема, PIN, экспорт */
import React, { useState } from 'react';
import { Alert, Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import * as Notifications from 'expo-notifications';
import { useStore } from '../store';
import { calcTargets, fmtN } from '../calc';
import { DB } from '../products';
import { Btn, Card, Chip, Field, Seg, Sub, SwitchRow, Title } from '../components/ui';

export default function ProfileScreen() {
  const { palette, state, actions } = useStore();
  const [editOpen, setEditOpen] = useState(false);
  const [recipeOpen, setRecipeOpen] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const [pin, setPin] = useState('');
  const u = state.user;
  const t = state.targets;
  const goalName = { loss: 'Похудение', keep: 'Поддержание веса', gain: 'Набор массы' }[u.goal];
  const actName = { low: 'Минимальная', mid: 'Лёгкая', high: 'Средняя', very: 'Высокая', ext: 'Очень высокая' }[u.activity];

  async function enableNotifications(kind) {
    const st = state.reminders[kind];
    if (st) { actions.toggleReminder(kind); return; }
    try {
      const req = await Notifications.requestPermissionsAsync();
      if (!req.granted) { Alert.alert('Нет доступа', 'Разрешите уведомления в настройках системы.'); return; }
      await Notifications.setNotificationChannelAsync('reminders', {
        name: 'Напоминания', importance: Notifications.AndroidImportance.HIGH,
      });
    } catch (e) {}
    actions.toggleReminder(kind);
  }

  function exportData() {
    Alert.alert(
      'Экспорт данных',
      'Резервная копия лежит в AsyncStorage. Для переноса на новое устройство используйте команду в README или скопируйте данные приложения:\n\n' + JSON.stringify(state).slice(0, 80) + '…',
      [{ text: 'OK' }]
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: palette.bg }} contentContainerStyle={{ padding: 16, paddingTop: 54, paddingBottom: 110 }}>
      <Text style={{ fontSize: 24, fontWeight: '800', color: palette.ink, marginBottom: 16 }}>Профиль</Text>

      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View style={{ width: 58, height: 58, borderRadius: 29, backgroundColor: palette.ac, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: '#fff', fontWeight: '800', fontSize: 26 }}>{(u.name[0] || 'Н').toUpperCase()}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontWeight: '800', fontSize: 19, color: palette.ink }}>{u.name}</Text>
          <Sub>{u.age} лет · {u.height} см · {u.weight.toFixed(1)} кг</Sub>
        </View>
        <TouchableOpacity onPress={() => setEditOpen(true)} style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: palette.card2, alignItems: 'center', justifyContent: 'center' }}>
          <Text>⚙️</Text>
        </TouchableOpacity>
      </Card>

      <Card style={{ marginTop: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Title size={16}>🎯 Мои цели</Title>
          <Chip label="Изменить" onPress={() => setEditOpen(true)} />
        </View>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
          {[['ккал / день', fmtN(t.kcal)], ['воды / день', (t.water / 1000).toLocaleString('ru-RU') + ' л']].map((b) => (
            <View key={b[0]} style={{ flex: 1, backgroundColor: palette.card2, borderRadius: 14, padding: 12, alignItems: 'center' }}>
              <Text style={{ fontWeight: '800', fontSize: 17, color: palette.ink }}>{b[1]}</Text>
              <Text style={{ fontSize: 11, color: palette.mut, fontWeight: '700' }}>{b[0]}</Text>
            </View>
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
          {[['Б ' + t.p + ' г', palette.blue], ['Ж ' + t.f + ' г', palette.amber], ['У ' + t.c + ' г', palette.ac]].map((x) => (
            <View key={x[0]} style={{ flex: 1, borderRadius: 10, padding: 8, backgroundColor: palette.card2 }}>
              <Text style={{ fontSize: 13.5, fontWeight: '700', color: x[1], textAlign: 'center' }}>{x[0]}</Text>
            </View>
          ))}
        </View>
        <Sub style={{ marginTop: 10 }}>Цель: {goalName} · Активность: {actName}</Sub>
      </Card>

      <Text style={{ fontSize: 20, fontWeight: '800', color: palette.ink, marginTop: 20, marginBottom: 10 }}>🥘 Рецепты</Text>
      {state.recipes.map((r) => (
        <Card key={r.id} style={{ marginBottom: 10 }}>
          <Text style={{ fontWeight: '800', fontSize: 16, color: palette.ink }}>{r.name}</Text>
          <Sub style={{ marginTop: 2 }}>
            {fmtN(r.perServing.kcal)} ккал · Б {Math.round(r.perServing.p)} / Ж {Math.round(r.perServing.f)} / У {Math.round(r.perServing.c)} на порцию
          </Sub>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
            <Btn title="В дневник" style={{ flex: 1, paddingVertical: 11 }} onPress={() => Alert.alert('Подсказка', 'Рецепт доступен во вкладке «Свои» при добавлении еды на главном экране.')} />
            <Btn title="🗑" kind="d" style={{ width: 60, paddingVertical: 11 }} onPress={() => actions.delRecipe(r.id)} />
          </View>
        </Card>
      ))}
      <Btn title="＋ Новый рецепт" onPress={() => setRecipeOpen(true)} />

      <Text style={{ fontSize: 20, fontWeight: '800', color: palette.ink, marginTop: 20, marginBottom: 10 }}>🔔 Напоминания</Text>
      <Card>
        <SwitchRow icon="🍽" title="Приёмы пищи" sub="уведомления о завтраке, обеде, ужине" value={state.reminders.meals} onChange={() => enableNotifications('meals')} />
        <SwitchRow icon="💧" title="Вода" sub={'каждые ' + state.reminders.waterEvery + ' ч напоминать пить'} value={state.reminders.water} onChange={() => enableNotifications('water')} last />
      </Card>

      <Text style={{ fontSize: 20, fontWeight: '800', color: palette.ink, marginTop: 20, marginBottom: 10 }}>🎨 Оформление</Text>
      <Card>
        <Seg options={[['light', '☀️ Светлая'], ['dark', '🌙 Тёмная']]} value={state.theme} onChange={actions.setTheme} />
      </Card>

      <Text style={{ fontSize: 20, fontWeight: '800', color: palette.ink, marginTop: 20, marginBottom: 10 }}>🔒 Данные и безопасность</Text>
      <Card>
        <Text style={{ color: palette.ink, fontWeight: '700', marginBottom: 8 }}>PIN-код при запуске</Text>
        {state.pin ? (
          <Btn title="Удалить PIN" kind="d" onPress={() => { actions.setPin(''); Alert.alert('PIN', 'PIN-код удалён.'); }} />
        ) : (
          <>
            <Field value={pin} onChangeText={(v) => setPin(v.replace(/\D/g, '').slice(0, 4))} placeholder="4 цифры" keyboardType="number-pad" center secure />
            <Btn title="Установить PIN" style={{ marginTop: 10 }} onPress={() => { if (!/^\d{4}$/.test(pin)) return Alert.alert('Ошибка', 'PIN из 4 цифр'); actions.setPin(pin); setPin(''); Alert.alert('PIN', 'PIN-код установлен 🔒'); }} />
          </>
        )}
        <Btn title="📦 Экспорт данных (сведения)" kind="s" style={{ marginTop: 10 }} onPress={exportData} />
        <Sub style={{ marginTop: 10 }}>
          Данные хранятся локально на устройстве и не передаются третьим лицам. Продукты ищутся в открытой базе Open Food Facts.
        </Sub>
      </Card>

      {editOpen ? <EditProfileModal onClose={() => setEditOpen(false)} /> : null}
      {recipeOpen ? <RecipeModal onClose={() => setRecipeOpen(false)} /> : null}
    </ScrollView>
  );
}

function EditProfileModal({ onClose }) {
  const { palette, state, actions } = useStore();
  const u = state.user;
  const [f, setF] = useState({
    name: u.name, age: String(u.age), height: String(u.height), weight: String(u.weight),
    targetWeight: String(u.targetWeight), activity: u.activity, goal: u.goal,
    kcal: String(state.targets.kcal), p: String(state.targets.p), f: String(state.targets.f), c: String(state.targets.c), water: String(state.targets.water),
  });
  const acts = [['low', 'Минимальная'], ['mid', 'Лёгкая'], ['high', 'Средняя'], ['very', 'Высокая'], ['ext', 'Очень высокая']];
  const goals = [['loss', '📉 Похудение'], ['keep', '⚖️ Поддержание'], ['gain', '📈 Набор массы']];
  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ flex: 1, backgroundColor: palette.bg }} contentContainerStyle={{ padding: 18, paddingTop: 50, paddingBottom: 40 }}>
        <Title size={20}>Данные и цели</Title>
        <Text style={{ color: palette.mut, fontWeight: '700', fontSize: 13, marginTop: 12, marginBottom: 6 }}>Имя</Text>
        <Field value={f.name} onChangeText={(v) => setF({ ...f, name: v })} />
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: palette.mut, fontWeight: '700', fontSize: 13, marginBottom: 6 }}>Возраст</Text>
            <Field value={f.age} onChangeText={(v) => setF({ ...f, age: v })} keyboardType="number-pad" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: palette.mut, fontWeight: '700', fontSize: 13, marginBottom: 6 }}>Рост, см</Text>
            <Field value={f.height} onChangeText={(v) => setF({ ...f, height: v })} keyboardType="decimal-pad" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: palette.mut, fontWeight: '700', fontSize: 13, marginBottom: 6 }}>Вес, кг</Text>
            <Field value={f.weight} onChangeText={(v) => setF({ ...f, weight: v })} keyboardType="decimal-pad" />
          </View>
        </View>
        <Text style={{ color: palette.mut, fontWeight: '700', fontSize: 13, marginTop: 12, marginBottom: 6 }}>Желаемый вес, кг</Text>
        <Field value={f.targetWeight} onChangeText={(v) => setF({ ...f, targetWeight: v })} keyboardType="decimal-pad" />
        <Text style={{ color: palette.mut, fontWeight: '700', fontSize: 13, marginTop: 12, marginBottom: 6 }}>Уровень активности</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {acts.map((a) => <Chip key={a[0]} label={a[1]} on={f.activity === a[0]} onPress={() => setF({ ...f, activity: a[0] })} />)}
        </View>
        <Text style={{ color: palette.mut, fontWeight: '700', fontSize: 13, marginTop: 12, marginBottom: 6 }}>Цель</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {goals.map((g) => <Chip key={g[0]} label={g[1]} on={f.goal === g[0]} onPress={() => setF({ ...f, goal: g[0] })} />)}
        </View>
        <Btn
          title="♻️ Пересчитать нормы автоматически"
          kind="s"
          style={{ marginTop: 14 }}
          onPress={() => {
            const t2 = calcTargets({ ...u, age: parseInt(f.age, 10) || u.age, height: parseFloat(f.height) || u.height, weight: parseFloat(f.weight) || u.weight, targetWeight: parseFloat(f.targetWeight) || u.targetWeight, activity: f.activity, goal: f.goal, rate: u.rate });
            setF({ ...f, kcal: String(t2.kcal), p: String(t2.p), f: String(t2.f), c: String(t2.c), water: String(t2.water) });
          }}
        />
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
          {[['kcal', 'Ккал'], ['p', 'Белки, г'], ['f', 'Жиры, г'], ['c', 'Углев., г']].map((x) => (
            <View key={x[0]} style={{ flex: 1 }}>
              <Text style={{ color: palette.mut, fontWeight: '700', fontSize: 12, marginBottom: 4 }}>{x[1]}</Text>
              <Field value={f[x[0]]} onChangeText={(v) => setF({ ...f, [x[0]]: v })} keyboardType="decimal-pad" />
            </View>
          ))}
        </View>
        <Btn
          title="Сохранить"
          style={{ marginTop: 16 }}
          onPress={() => {
            actions.updateProfile({ name: f.name.trim() || u.name, age: parseInt(f.age, 10) || u.age, height: parseFloat(f.height) || u.height, weight: parseFloat(f.weight) || u.weight, targetWeight: parseFloat(f.targetWeight) || u.targetWeight, activity: f.activity, goal: f.goal });
            actions.updateTargets({ kcal: parseInt(f.kcal, 10) || state.targets.kcal, p: parseInt(f.p, 10) || state.targets.p, f: parseInt(f.f, 10) || state.targets.f, c: parseInt(f.c, 10) || state.targets.c, water: parseInt(f.water, 10) || state.targets.water });
            onClose();
          }}
        />
        <Btn title="Закрыть" kind="s" style={{ marginTop: 10 }} onPress={onClose} />
      </ScrollView>
    </Modal>
  );
}

function RecipeModal({ onClose }) {
  const { palette, actions } = useStore();
  const [name, setName] = useState('');
  const [serv, setServ] = useState('2');
  const [q, setQ] = useState('');
  const [items, setItems] = useState([]);
  const found = q.trim().length >= 2 ? DB.filter((p) => p.name.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 6) : [];
  const totals = { kcal: 0, p: 0, f: 0, c: 0 };
  items.forEach((it) => {
    totals.kcal += (it.kcal * it.grams) / 100;
    totals.p += (it.p * it.grams) / 100;
    totals.f += (it.f * it.grams) / 100;
    totals.c += (it.c * it.grams) / 100;
  });
  const servings = Math.max(1, parseInt(serv, 10) || 1);
  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ flex: 1, backgroundColor: palette.bg }} contentContainerStyle={{ padding: 18, paddingTop: 50, paddingBottom: 40 }}>
        <Title size={20}>Новый рецепт</Title>
        <Sub style={{ marginTop: 4 }}>Добавьте ингредиенты — калории и БЖУ посчитаются автоматически.</Sub>
        <Text style={{ color: palette.mut, fontWeight: '700', fontSize: 13, marginTop: 12, marginBottom: 6 }}>Название рецепта</Text>
        <Field value={name} onChangeText={setName} placeholder="Овсянка с бананом" />
        <Text style={{ color: palette.mut, fontWeight: '700', fontSize: 13, marginTop: 12, marginBottom: 6 }}>Количество порций</Text>
        <Field value={serv} onChangeText={setServ} keyboardType="number-pad" />
        <Text style={{ color: palette.mut, fontWeight: '700', fontSize: 13, marginTop: 12, marginBottom: 6 }}>Ингредиенты (ищите в базе)</Text>
        <Field value={q} onChangeText={setQ} placeholder="Начните вводить название…" />
        {found.map((p) => (
          <TouchableOpacity
            key={p.id}
            onPress={() => { if (!items.some((x) => x.name === p.name)) setItems([...items, { ...p, grams: 100 }]); setQ(''); }}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: palette.line }}
          >
            <Text>🍽</Text>
            <Text style={{ flex: 1, color: palette.ink, fontWeight: '700' }}>{p.name}</Text>
            <Text style={{ color: palette.mut }}>{p.kcal} ккал/100 г</Text>
            <Text style={{ color: palette.ac, fontWeight: '800' }}>＋</Text>
          </TouchableOpacity>
        ))}
        {items.map((it, i) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 }}>
            <Text style={{ flex: 1, color: palette.ink, fontWeight: '700' }}>{it.name}</Text>
            <Field value={String(it.grams)} onChangeText={(v) => setItems(items.map((x, j) => (j === i ? { ...x, grams: parseFloat(v.replace(',', '.')) || 0 } : x)))} keyboardType="decimal-pad" style={{ width: 80, paddingVertical: 8 }} />
            <Text style={{ color: palette.mut }}>г</Text>
            <TouchableOpacity onPress={() => setItems(items.filter((_, j) => j !== i))} style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: palette.card2, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: palette.red }}>🗑</Text>
            </TouchableOpacity>
          </View>
        ))}
        <View style={{ backgroundColor: palette.mint, borderRadius: 14, padding: 12, marginTop: 14, flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={{ color: palette.deep, fontWeight: '700' }}>На порцию</Text>
          <Text style={{ color: palette.deep, fontWeight: '800' }}>
            {fmtN(totals.kcal / servings)} ккал · Б {Math.round(totals.p / servings)} / Ж {Math.round(totals.f / servings)} / У {Math.round(totals.c / servings)}
          </Text>
        </View>
        <Btn
          title="Сохранить рецепт"
          style={{ marginTop: 14 }}
          onPress={() => {
            if (!name.trim()) return Alert.alert('Ошибка', 'Введите название рецепта');
            if (!items.length) return Alert.alert('Ошибка', 'Добавьте хотя бы один ингредиент');
            actions.addRecipe({ id: 'rec_' + Math.random().toString(36).slice(2, 10), name: name.trim(), servings, items, perServing: { kcal: totals.kcal / servings, p: totals.p / servings, f: totals.f / servings, c: totals.c / servings } });
            onClose();
          }}
        />
        <Btn title="Закрыть" kind="s" style={{ marginTop: 10 }} onPress={onClose} />
      </ScrollView>
    </Modal>
  );
}
