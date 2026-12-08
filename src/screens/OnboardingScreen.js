/* Онбординг: анкета из 4 шагов + расчёт нормы */
import React, { useState } from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useStore } from '../store';
import { calcTargets } from '../calc';
import { Btn, Field, Title } from '../components/ui';

const STEPS = 4;

export default function OnboardingScreen() {
  const { palette, actions } = useStore();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [sex, setSex] = useState('f');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [targetWeight, setTargetWeight] = useState('');
  const [activity, setActivity] = useState('');
  const [goal, setGoal] = useState('');
  const [rate, setRate] = useState('0.5');

  const acts = [
    ['low', '🛋', 'Минимальная', 'Сидячая работа, почти без спорта'],
    ['mid', '🚶', 'Лёгкая', '1–3 тренировки в неделю'],
    ['high', '🏃', 'Средняя', '3–5 тренировок в неделю'],
    ['very', '🏋️', 'Высокая', '6–7 тренировок в неделю'],
    ['ext', '🔥', 'Очень высокая', 'Физический труд / спорт 2×день'],
  ];
  const goals = [
    ['loss', '📉', 'Похудение', 'Плавный дефицит калорий'],
    ['keep', '⚖️', 'Поддержание веса', 'Баланс питания'],
    ['gain', '📈', 'Набор массы', 'Небольшой профицит'],
  ];
  const rates = ['0.25', '0.5', '0.75', '1'];

  function validate() {
    if (step === 0) {
      if (!name.trim()) return 'Введите имя';
      const a = parseInt(age, 10);
      if (!a || a < 10 || a > 100) return 'Введите корректный возраст';
    }
    if (step === 1) {
      const h = parseFloat(height), w = parseFloat(weight), tw = parseFloat(targetWeight);
      if (!h || h < 100 || h > 230) return 'Введите корректный рост';
      if (!w || w < 30 || w > 300) return 'Введите корректный вес';
      if (!tw || tw < 30 || tw > 300) return 'Введите желаемый вес';
    }
    if (step === 2 && !activity) return 'Выберите уровень активности';
    if (step === 3) {
      if (!goal) return 'Выберите цель';
      if (goal !== 'keep' && !rate) return 'Выберите скорость';
    }
    return null;
  }

  function next() {
    const err = validate();
    if (err) return Alert.alert('Проверьте данные', err);
    if (step === 3) {
      actions.finishOnboard({
        name: name.trim(),
        age: parseInt(age, 10),
        sex,
        height: parseFloat(height),
        weight: parseFloat(weight),
        targetWeight: parseFloat(targetWeight),
        activity,
        goal,
        rate: parseFloat(goal === 'keep' ? '0' : rate),
      });
      return;
    }
    setStep(step + 1);
  }

  const t = calcTargets({
    sex, age: parseInt(age, 10) || 30, height: parseFloat(height) || 170,
    weight: parseFloat(weight) || 70, activity: activity || 'mid',
    goal: goal || 'keep', rate: parseFloat(rate || '0.5'),
  });

  return (
    <View style={{ flex: 1, backgroundColor: palette.bg, padding: 20, paddingTop: 60 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={{ width: 46, height: 46, borderRadius: 14, backgroundColor: palette.ac, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 24 }}>🎯</Text>
        </View>
        <View>
          <Text style={{ fontSize: 19, fontWeight: '800', color: palette.ink }}>НутриСкан</Text>
          <Text style={{ fontSize: 11.5, color: palette.mut, fontWeight: '600', letterSpacing: 1 }}>УМНЫЙ КОНТРОЛЬ ПИТАНИЯ</Text>
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 6, marginVertical: 22 }}>
        {Array.from({ length: STEPS }).map((_, i) => (
          <View key={i} style={{ height: 5, flex: 1, borderRadius: 100, backgroundColor: i <= step ? palette.ac : palette.line }} />
        ))}
      </View>
      <ScrollView showsVerticalScrollIndicator={false}>
        {step === 0 ? (
          <>
            <Title size={26}>Давайте познакомимся 👋</Title>
            <Text style={{ color: palette.mut, marginTop: 6, marginBottom: 16 }}>Расскажите о себе — приложение рассчитает вашу персональную норму калорий и БЖУ.</Text>
            <Text style={{ color: palette.mut, fontWeight: '700', fontSize: 13, marginBottom: 6 }}>Как вас зовут?</Text>
            <Field value={name} onChangeText={setName} placeholder="Ваше имя" />
            <Text style={{ color: palette.mut, fontWeight: '700', fontSize: 13, marginTop: 14, marginBottom: 6 }}>Возраст</Text>
            <Field value={age} onChangeText={setAge} placeholder="30" keyboardType="number-pad" />
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
              {['f', 'm'].map((s) => (
                <TouchableOpacity
                  key={s}
                  onPress={() => setSex(s)}
                  style={{ flex: 1, borderRadius: 14, padding: 15, borderWidth: 1.5, borderColor: sex === s ? palette.ac : palette.line, backgroundColor: sex === s ? palette.mint : palette.card, flexDirection: 'row', gap: 10, alignItems: 'center' }}
                >
                  <Text style={{ fontSize: 22 }}>{s === 'f' ? '👩' : '👨'}</Text>
                  <Text style={{ fontWeight: '700', color: palette.ink }}>{s === 'f' ? 'Женский' : 'Мужской'}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        ) : null}
        {step === 1 ? (
          <>
            <Title size={26}>Ваши параметры</Title>
            <Text style={{ color: palette.mut, marginTop: 6, marginBottom: 16 }}>Нужны для расчёта метаболизма (формула Миффлина–Сан Жеора).</Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: palette.mut, fontWeight: '700', fontSize: 13, marginBottom: 6 }}>Рост, см</Text>
                <Field value={height} onChangeText={setHeight} placeholder="170" keyboardType="decimal-pad" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: palette.mut, fontWeight: '700', fontSize: 13, marginBottom: 6 }}>Вес, кг</Text>
                <Field value={weight} onChangeText={setWeight} placeholder="70" keyboardType="decimal-pad" />
              </View>
            </View>
            <Text style={{ color: palette.mut, fontWeight: '700', fontSize: 13, marginTop: 14, marginBottom: 6 }}>Желаемый вес, кг</Text>
            <Field value={targetWeight} onChangeText={setTargetWeight} placeholder="65" keyboardType="decimal-pad" />
          </>
        ) : null}
        {step === 2 ? (
          <>
            <Title size={26}>Уровень активности</Title>
            <Text style={{ color: palette.mut, marginTop: 6, marginBottom: 16 }}>Как часто вы двигаетесь и занимаетесь спортом?</Text>
            {acts.map((a) => (
              <TouchableOpacity
                key={a[0]}
                onPress={() => setActivity(a[0])}
                style={{ borderRadius: 14, padding: 15, marginBottom: 10, borderWidth: 1.5, borderColor: activity === a[0] ? palette.ac : palette.line, backgroundColor: activity === a[0] ? palette.mint : palette.card, flexDirection: 'row', gap: 12, alignItems: 'center' }}
              >
                <Text style={{ fontSize: 24 }}>{a[1]}</Text>
                <View>
                  <Text style={{ fontWeight: '700', fontSize: 15.5, color: palette.ink }}>{a[2]}</Text>
                  <Text style={{ color: palette.mut, fontSize: 12.5 }}>{a[3]}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </>
        ) : null}
        {step === 3 ? (
          <>
            <Title size={26}>Ваша цель</Title>
            <Text style={{ color: palette.mut, marginTop: 6, marginBottom: 16 }}>Мы подстроим калории под выбранную цель и скорость.</Text>
            {goals.map((g) => (
              <TouchableOpacity
                key={g[0]}
                onPress={() => setGoal(g[0])}
                style={{ borderRadius: 14, padding: 15, marginBottom: 10, borderWidth: 1.5, borderColor: goal === g[0] ? palette.ac : palette.line, backgroundColor: goal === g[0] ? palette.mint : palette.card, flexDirection: 'row', gap: 12, alignItems: 'center' }}
              >
                <Text style={{ fontSize: 24 }}>{g[1]}</Text>
                <View>
                  <Text style={{ fontWeight: '700', fontSize: 15.5, color: palette.ink }}>{g[2]}</Text>
                  <Text style={{ color: palette.mut, fontSize: 12.5 }}>{g[3]}</Text>
                </View>
              </TouchableOpacity>
            ))}
            {goal && goal !== 'keep' ? (
              <>
                <Text style={{ color: palette.mut, fontWeight: '700', fontSize: 13, marginTop: 8, marginBottom: 8 }}>Желаемая скорость</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {rates.map((r) => (
                    <TouchableOpacity
                      key={r}
                      onPress={() => setRate(r)}
                      style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 100, borderWidth: 1.5, borderColor: rate === r ? palette.ac : palette.line, backgroundColor: rate === r ? palette.mint : palette.card }}
                    >
                      <Text style={{ fontWeight: '600', color: rate === r ? palette.deep : palette.mut }}>{r.replace('.', ',')} кг / нед</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            ) : null}
            {goal ? (
              <View style={{ backgroundColor: palette.mint, borderRadius: 20, padding: 16, marginTop: 16 }}>
                <Text style={{ fontWeight: '800', color: palette.deep, marginBottom: 6 }}>Ваша норма на день</Text>
                {[
                  ['🔥 Калории', t.kcal + ' ккал'],
                  ['🥩 Белки', t.p + ' г'],
                  ['🥑 Жиры', t.f + ' г'],
                  ['🍞 Углеводы', t.c + ' г'],
                  ['💧 Вода', (t.water / 1000).toLocaleString('ru-RU') + ' л'],
                ].map((row) => (
                  <View key={row[0]} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 }}>
                    <Text style={{ color: palette.deep, fontWeight: '600' }}>{row[0]}</Text>
                    <Text style={{ color: palette.deep, fontWeight: '800' }}>{row[1]}</Text>
                  </View>
                ))}
              </View>
            ) : null}
          </>
        ) : null}
      </ScrollView>
      {step > 0 ? (
        <TouchableOpacity onPress={() => setStep(step - 1)} style={{ position: 'absolute', top: 56, left: 20, width: 40, height: 40, borderRadius: 12, backgroundColor: palette.card2, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: palette.ink, fontSize: 18 }}>←</Text>
        </TouchableOpacity>
      ) : null}
      <Btn title={step === 3 ? 'Начать 🎉' : 'Далее'} onPress={next} />
    </View>
  );
}
