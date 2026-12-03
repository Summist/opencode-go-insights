# Архитектура, безопасность и тестирование

Источник истины по пакету, серверу/TUI/RPC, снимку, безопасности, тестам и техническим рискам. Данные — `docs/design/DATA.md`; интерфейс — `docs/design/UI.md`; процесс — `docs/design/ENGINEERING.md`.

> **Правило чтения:** открывать только для задач про сервер, TUI, RPC, снимок, безопасность, тесты или технические риски. Не читать данные, интерфейс и процесс заранее; переходить по ссылке только если текущей задаче нужен этот раздел. Если задача не про это — закрой файл и вернись к таблице в `AGENTS.md`.

## 1. Части пакета

```text
src/
  index.ts          # серверная часть: ключ, запросы, кеш, расчёты, RPC
  tui.tsx           # TUI-часть: слоты, панель, карточка, настройки, команды
  rpc.ts            # Rpc.define + общие типы
  data/
    usage.ts        # лимиты Go
    export.ts       # получение и разбор CSV
    models.ts       # публичный каталог
    plan.ts         # определение плана и калибровка
    aggregate.ts    # дни, модели, итоги
    forecast.ts     # темп, безопасный темп, запас, связывающее окно
  chart/
    render.ts       # брайль/блоки/ASCII, масштабирование
  format.ts
  i18n.ts
  components/
    SidebarCard.tsx
    DashboardPanel.tsx
    LineChart.tsx
    Limits.tsx
    Models.tsx
    Settings.tsx
```

Файлы создаются только после начала реализации.

## 2. Сервер, TUI и RPC

- Сервер владеет ключом, сетью, кешем и расчётами; TUI получает только снимок.
- RPC: `snapshot`, `refresh`; событие `updated` (если удобно) для живого обновления.
- Схема снимка версионируется (`schemaVersion`), чтобы TUI и сервер не расходились.
- TUI не видит ключ; RPC не содержит персональных данных.

Примерная схема снимка:

```ts
type Snapshot = {
  schemaVersion: 1
  ok: boolean
  fetchedAt: number
  plan: "go" | "go-plus" | "unknown"
  planConfidence: "high" | "medium" | "low"
  consoleURL?: string
  meters: {
    rolling: Meter
    weekly: Meter
    monthly: Meter
  }
  headroom: { percent: number; binding: "rolling" | "weekly" | "monthly" }
  today: DayStats
  period: PeriodStats
  daily: DayStats[]
  models: ModelStats[]
  forecast?: {
    pace7: number
    periodPace: number
    projected: number
    safePace: number
    requiredCut: number
    hitDate?: string
    binding: string
  }
  calibration?: { scale: number; warning?: string }
  stale?: boolean
  warnings?: string[]
  error?: { code: string; message?: string }
}

type Meter = {
  percent: number
  cap: 20 | 50 | 100
  limited: boolean
  resetsAt: number
}

type DayStats = {
  day: string
  percent: number
  costUSD: number
  requests: number
  tokens: number
}

type ModelStats = {
  id: string
  name: string
  costUSD: number
  share: number
  requests: number
  free: boolean
  limitUSD?: number
  unknown?: boolean
}
```

## 3. Слоты и API панели (подтверждено по документации 2.4.4)

- `context.ui.slot({ append: "sidebar.content", render })` — карточка.
- `context.ui.slot({ append: "session.panel", render: (panel) => ... })` — панель.
- `panel.name`, `panel.sessionID`, `panel.width`, `panel.presentation`, `panel.focused`, `panel.focus`, `panel.close`, `panel.toggleFullscreen`.
- `context.ui.panel.open("opencode-go-insights.panel", { presentation: "side" | "fullscreen" })`.
- `context.ui.panel.current()`, `context.ui.panel.close()`.
- `prompt.footer.status` / `home.footer.status` — опциональный индикатор нижней строки; по умолчанию выключен.
- `context.storage.store("settings", ...)` — настройки.
- `context.keymap.layer` — `/usage`, esc, r/l/f.
- `context.theme` / `context.themeMode` — тема.
- `context.ui.toast` / `context.attention.notify` — оповещения v0.1.1.
- `context.client.experimental.usage.limits` — не используем в v0.1 (при подключении только по ключу возвращает `null`; прямой API Go надёжнее).

## 4. Пакет и установка

```json
{
  "name": "opencode-go-insights",
  "version": "0.1.0",
  "type": "module",
  "exports": {
    ".": "./src/index.ts",
    "./tui": "./src/tui.tsx",
    "./rpc": "./src/rpc.ts"
  },
  "files": ["src", "docs/ru", "docs/en", "README.md", "README.RU.md", "LICENSE", "CHANGELOG.md", "CHANGELOG.RU.md"],
  "dependencies": { "@opencode/plugin": "^2.4.4" },
  "peerDependencies": {
    "@opentui/core": ">=0.8.0",
    "@opentui/solid": ">=0.8.0",
    "solid-js": ">=1.9.0"
  }
}
```

- Пакет с серверной и TUI-частями → `plugins` в `opencode.json`.
- Для TUI-прототипа без серверной части в Phase 1 может понадобиться `cli.json`; проверить загрузку до написания кода.
- `opencode plugin add opencode-go-insights` / `github:Summist/...`.
- `package-lock.json` коммитим; `@opencode/plugin` фиксируем `^2.4.4`.
- Скриншоты не входят в архив npm; README ссылается на абсолютные raw-ссылки GitHub.
- Перед публикацией проверить, загружается ли `.tsx` напрямую в 2.4.4. Если нет — поставлять `dist/tui.js` (сборка через `tsc` или `tsup`, без обязательного Bun) и экспортировать его.
- `npm pack --dry-run`, двуязычный README со скриншотами, MIT.

## 5. Безопасность

- Ключ только на сервере; не в TUI, RPC, снимке или логах.
- Не логировать `Authorization`, ключ, email, `user_id`.
- CSV экспорта содержит email; разбирать только нужные колонки, не сохранять персональные данные.
- Ошибки разбора CSV не цитируют значения строки; только номер строки и имя колонки.
- Не отправлять данные никуда, кроме `opencode.ai`.
- Не отключать проверку TLS.
- Снимок на диск — без персональных данных.
- Скриншоты и документы не должны содержать персональные данные.

## 6. Тестирование

Модульные тесты:

- Запуск: `node --test` на Node 22.19+ с удалением типов; файлы `test/**/*.test.ts`; Bun не требуется.
- CSV-парсер: кавычки, CRLF, BOM, пропущенные поля, строки бесплатных моделей.
- Формулы потолков, запаса и связывающего окна на примерах A/B.
- Определение плана и калибровка на тестовых данных Go/Plus/unknown.
- Прогноз: обычный, нулевой темп, `projected > 100`, ограничение начала периода, граница UTC.
- Деньги: целые микроценты, округление.
- Локализация: все ключи в ru/en, склонения, форматы.
- График: масштабирование, динамическая ось Y, брайль/блоки/ASCII, эталонные значения для 40/80/120 колонок.
- Сопоставление ошибок 401/403/404/429/503/сеть/TLS.
- Схема и версия снимка.

CI:

- GitHub Actions, Node 22, матрица Ubuntu + Windows.
- `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, `npm pack --dry-run`.
- Тесты не требуют среды OpenCode и ключа.

Живая проверка (не в CI с ключом):

- схема и инварианты; не точные числа;
- печатать обезличенную сводку; без ключа и персональных данных.

Ручная проверка:

- карточка под MCP, клик, панель, полный экран, закрытие;
- обновление, язык, сохранение настроек;
- 80×24 и 120×40; тёмная, светлая и пользовательская тема;
- запасной ASCII-режим; нет ключа/401/403/429/503;
- ключа нет в логах; панель не открывается дважды.

## 7. Технические риски

| Риск | Влияние | Снижение |
|---|---|---|
| Ошибка 403 при экспорте у других пользователей | нет истории | лимиты и инструкция Usage Read; не ошибка |
| `/models` с ключом = 2 из 36 | неполные имена и лимиты | публичный каталог и соединение по id; запасной id |
| Определение плана ошибается | неверные доли | калибровка; принятие при ошибке ≤5%; `unknown`; главный показатель из API |
| Дни UTC и метка времени цикла | первый и последний день | подпись «приблизительно»; калибровка; допуск |
| TLS-инспекция | `fetch` падает | системный CA/`NODE_EXTRA_CA_CERTS`; тест среды; не отключать TLS |
| `session.panel` экспериментален | API меняется | запасной диалог; зафиксированная версия OpenCode; тесты |
| `.tsx` не загружается | плагин не стартует | сборка в `dist/tui.js`; проверить в Phase 1 |
| Брайль в шрифте | график квадратами | блоки/ASCII как запасной вариант; тест Cascadia |
| Слот боковой панели без ширины и прокрутки | карточка обрезана | flex/truncate; прототип; компактный режим |
| 429/503 | нет свежих данных | кеш, повтор с задержкой, `Retry-After` |
| Бесплатные модели без лимита | ложный «unknown» | стоимость 0 → бесплатная; метка |
| Extra Usage | «лимит достигнут» неточен | формулировка «ценность расхода исчерпана»; не «заблокирован» |
| Teams и мультиаккаунт | неверная история | вырезано в v0.1 |
| Тема без риск-токенов | нечитаемый статус | запасной акцент и текст |
| Дубли с другими плагинами | два блока | README: не ставить одновременно |
| README ru/en расходятся | устаревшая документация | обновлять оба в одном коммите; навык release |
| Скриншоты устарели или содержат персональные данные | ложное впечатление или утечка | снимать после стабилизации интерфейса; чистая демонстрационная сессия; список проверок релиза |
| Данные автора, прокси, Visual Studio | сломанные коммиты или чужой автор | только локальный конфиг; глобальный не трогать; резервная копия bundle; переписывание до push |

## 8. Что проверить в прототипе

1. Точные имена токенов `context.theme` для green/yellow/red/accent (`.400` и `["400"]`).
2. `session.panel` в боковом и полноэкранном режиме, `panel.width`, `panel.focus`, клик из `sidebar.content`.
3. Ширина `sidebar.content` и поведение при прокрутке и длинном MCP.
4. Загрузка `.tsx` в 2.4.4: исходники или сборка.
5. Брайлевские и блочные символы в Cascadia Code + Windows Terminal.
6. TLS и `fetch` в среде OpenCode/Bun.
7. Компоновка 80×24/120×40; строки RU/EN.
8. Сохранение в `context.storage.store`; реакция на смену темы.
