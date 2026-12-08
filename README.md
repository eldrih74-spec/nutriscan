# НутриСкан — мобильное приложение для подсчёта калорий

React Native (Expo SDK 51) версия веб-приложения «НутриСкан»: дневник питания,
сканер штрихкодов с реальной камерой, база Open Food Facts, статистика, рецепты,
напоминания, PIN-код. Готово к сборке APK.

## Структура проекта

```
nutriscan-expo/
├── App.js                     # навигация (5 вкладок), PIN-блокировка, кастомный таббар
├── app.json                   # конфиг Expo (package: com.nutriscan.app, права CAMERA)
├── package.json               # зависимости (expo-camera, navigation, svg, notifications…)
├── babel.config.js
├── assets/                    # icon, adaptive-icon, splash, favicon (уже сгенерированы)
└── src/
    ├── calc.js                # Миффлин–Сан Жеор, даты, итоги дня/приёма
    ├── products.js            # встроенная база 60+ продуктов + категории + AI-демо блюда
    ├── off.js                 # Open Food Facts API (штрихкод + поиск)
    ├── store.js               # состояние + AsyncStorage + напоминания (expo-notifications)
    ├── theme.js               # светлая/тёмная палитра
    ├── components/
    │   ├── ui.js              # Card, Btn, Chip, Field, Seg, SwitchRow
    │   └── charts.js          # SVG: кольцо прогресса, столбцы, линия веса
    └── screens/
        ├── OnboardingScreen.js   # анкета из 4 шагов + расчёт нормы
        ├── DashboardScreen.js    # главный экран: кольцо, БЖУ, вода, приёмы пищи
        ├── DiaryScreen.js        # дневник по дням, копирование, история недели
        ├── ScannerScreen.js      # камера + штрихкоды EAN-13/8/UPC + AI-фото (демо)
        ├── StatsScreen.js        # графики калорий/веса/БЖУ, запись веса
        ├── ProfileScreen.js      # цели, рецепты, напоминания, тема, PIN
        └── AddFoodModal.js       # поиск/категории/избранное/недавние + карточка продукта
```

## Автосборка APK через GitHub (push → готовый APK)

В репозитории уже лежат два workflow (`.github/workflows/`):

| Файл | Когда запускается | Где забирать APK |
| --- | --- | --- |
| `eas-build.yml` | каждый push в `main` + вручную | expo.dev → Builds → Download |
| `gradle-build.yml` | вручную (Actions → Run workflow) | вкладка Actions → Artifacts |

### Настройка за один раз

1. Запушьте проект на GitHub:
   ```bash
   git remote add origin https://github.com/ВАШ_ЛОГИН/nutriscan.git
   git push -u origin main
   ```
2. Для основного способа (EAS) свяжите проект с Expo и добавьте секрет:
   ```bash
   npm install -g eas-cli
   eas login
   eas init            # запишет projectId в app.json — закоммитьте изменение
   ```
   затем получите токен на https://expo.dev/settings/access-tokens и добавьте
   его на GitHub: **Settings → Secrets and variables → Actions → New repository
   secret** → имя `EXPO_TOKEN`.

После этого каждый `git push` в `main` автоматически отправляет сборку в Expo
Cloud (workflow не блокирует runner — флаг `--no-wait`), и через 5–15 минут
APK появляется на https://expo.dev → ваш проект → **Builds** со ссылкой для
установки на телефон.

### Если аккаунт Expo не нужен вообще

Запустите вручную **Actions → Build APK (Gradle) → Run workflow**: сборка
пройдёт прямо на раннере GitHub (`expo prebuild` + `./gradlew assembleRelease`),
займёт 15–25 минут, APK появится во вкладке **Artifacts** (файл
`nutriscan-apk`). Для публичных репозиториев это бесплатно; APK подписан
debug-ключом — для теста достаточно, для Google Play потом нужен свой keystore.

### Собирать только по релизам

Если не нужна сборка на каждый пуш, замените триггер в `eas-build.yml`:

```yaml
on:
  push:
    tags: ['v*']   # сборка только при: git tag v1.0.0 && git push --tags
```

## Быстрый тест без сборки (Expo Go, 2 минуты)

```bash
cd nutriscan-expo
npm install
npx expo start
```

Установите **Expo Go** из Google Play, отсканируйте QR-код из терминала —
приложение откроется на телефоне со всеми функциями.

## Способ 1 — APK через EAS Build (в облаке, без Android Studio)

1. Аккаунт на [expo.dev](https://expo.dev) (бесплатный).
2. В папке проекта:
   ```bash
   npm install -g eas-cli
   eas login
   eas init          # привязать проект (создаст projectId в app.json)
   ```
3. Собрать APK (профиль `preview`):
   ```bash
   eas build -p android --profile preview
   ```
4. Через 5–15 минут в консоли появится ссылка на скачивание `*.apk`.
   Его можно устанавливать на любой Android (разрешите «неизвестные источники»).

Файл `eas.json` уже включён в проект: профиль `preview` собирает APK,
`production` — app-bundle (AAB) для Google Play.

## Способ 2 — APK локально (нужны Android Studio + JDK 17)

```bash
cd nutriscan-expo
npm install
npx expo prebuild -p android      # генерирует папку android/ из app.json
cd android
./gradlew assembleRelease
```

Готовый файл: `android/app/build/outputs/apk/release/app-release.apk`
(для отладочной сборки — `assembleDebug`, путь `.../apk/debug/app-debug.apk`).

Если Gradle ругается на подпись release, соберите debug-APK —
он тоже полноценно работает на устройстве.

## Что работает в готовом APK

- Реальная камера + распознавание штрихкодов (EAN-13, EAN-8, UPC-A/E).
- Поиск продуктов в Open Food Facts (нужен интернет; при офлайне — встроенная база).
- Регистрация-анкета и авторасчёт нормы калорий/БЖУ/воды.
- Дневник по дням: добавление, редактирование грамм, удаление, копирование со вчера.
- Вода, статистика с графиками (SVG), запись веса.
- Рецепты с авторасчётом на порцию, избранные, свои продукты, недавние.
- Локальные напоминания о приёмах пищи и воде (expo-notifications, Android 13+ спрашивает разрешение POST_NOTIFICATIONS).
- Тёмная тема, PIN-код при запуске, хранение всех данных локально (AsyncStorage).

## Известные ограничения (честно)

- **AI-распознавание фото блюда — демо-режим**: выбирает вероятное блюдо из
  набора и позволяет исправить состав/вес перед сохранением. Для реального
  распознавания нужен сервер (например, API компьютерного зрения) — точка
  подключения: `src/screens/ScannerScreen.js`, функция `takePhoto`.
- Синхронизация между устройствами не входит в эту сборку: данные локальные.
  Для облака добавьте backend и замените `store.js` (одна точка правки).
- В Expo Go напоминания ограничены; в собранном APK работают полностью.

## Сборка iOS (справочно)

Требуется macOS + Xcode: `npx expo prebuild -p ios && cd ios && pod install`,
затем Xcode → Product → Archive. Либо `eas build -p ios`.
