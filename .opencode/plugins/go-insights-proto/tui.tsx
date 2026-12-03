import type { RGBA } from "@opentui/core"
import { Plugin } from "@opencode/plugin/tui"
import type { PanelInput } from "@opencode/plugin/tui/context"

// Phase 1 spike: static data only. No key, network, package.json or dependencies.
// Debug: F5 toggles the probe block; F6 language; F7 ASCII; F8 open; F9 close; F12 fullscreen.
// "/usage" is reserved by OpenCode's built-in usage.show; the plugin uses /go-usage (alias /go).

const PANEL = "opencode-go-insights.panel"
const ID = "opencode-go-insights.proto"

type Lang = "en" | "ru"

const EN = {
  title: "Go usage",
  leftShort: "14% left",
  monthlyShort: "monthly",
  today: "Today",
  todayPct: "0.8%",
  todayValue: "0.8% · $0.83 · 323 req · 1.1M tok",
  mLabel: "M",
  wLabel: "W",
  fiveLabel: "5h",
  monthCountdown: "5d",
  weekCountdown: "4d",
  fiveCountdown: "4h",
  panelTitle: "Go usage · Go",
  binding: "monthly binds · limit ~Dec 7 (1 day before reset)",
  pace: "Safe pace 2.7%/day · 7-day 3.95%/day · cut ~32%",
  statusNear: "near",
  window: "WINDOW",
  used: "USED",
  left: "LEFT",
  reset: "RESET",
  month: "Monthly",
  week: "Weekly",
  five: "5-hour",
  monthShort: "Month",
  weekShort: "Week",
  fiveShort: "5h",
  resetMonth: "Dec 8 18:51",
  resetWeek: "Mon 03:00",
  resetFive: "18:53",
  chart: "CHART (cumulative, UTC days)",
  chartStart: "Nov 8",
  chartMid: "Nov 17",
  tabs: "[Month|30d|Daily]",
  usageLegend: "Usage",
  forecastLegend: "Forecast",
  limitLegend: "100%",
  what: "WHAT TO DO",
  whatLine: "Keep next 5 days under $2.69/day; 7-day average $3.95/day",
  models: "MODELS · BY SPEND",
  totalLabel: "TOTAL",
  total: "52,712 req · 10.77B tok · $86.21",
  footer: "Averaging 3.46%/day · 7-day 3.95% · safe 2.69% · updated 13:42",
  static: "Static data; Phase 4 adds refresh",
  refresh: "refresh",
  full: "full",
  close: "close",
}

const RU: typeof EN = {
  title: "Go usage",
  leftShort: "14% ост.",
  monthlyShort: "месяц",
  today: "Сегодня",
  todayPct: "0,8%",
  todayValue: "0,8% · $0.83 · 323 запр. · 1,1 млн ток.",
  mLabel: "М",
  wLabel: "Н",
  fiveLabel: "5ч",
  monthCountdown: "5д",
  weekCountdown: "4д",
  fiveCountdown: "4ч",
  panelTitle: "Go usage · Go",
  binding: "связывает месяц · лимит ~7 дек. (за 1 день до сброса)",
  pace: "Безопасно 2,7%/день · 7 дней 3,95%/день · срез ~32%",
  statusNear: "близко",
  window: "ОКНО",
  used: "ИСП.",
  left: "ОСТ.",
  reset: "СБРОС",
  month: "Месяц",
  week: "Неделя",
  five: "5-часовое",
  monthShort: "Мес.",
  weekShort: "Нед.",
  fiveShort: "5ч",
  resetMonth: "8 дек. 18:51",
  resetWeek: "Пн 03:00",
  resetFive: "18:53",
  chart: "ГРАФИК (накопительно, дни UTC)",
  chartStart: "8 нояб.",
  chartMid: "17 нояб.",
  tabs: "[Месяц|30д|День]",
  usageLegend: "Расход",
  forecastLegend: "Прогноз",
  limitLegend: "100%",
  what: "ЧТО ДЕЛАТЬ",
  whatLine: "Держать следующие 5 дней ниже $2.69/день; среднее за 7 дней $3.95/день",
  models: "МОДЕЛИ · ПО РАСХОДУ",
  totalLabel: "ИТОГО",
  total: "52 712 запр. · 10,77 млрд ток. · $86.21",
  footer: "Среднее 3,46%/день · 7 дней 3,95% · безопасно 2,69% · обновлено 13:42",
  static: "Статические данные; обновление в Phase 4",
  refresh: "обновить",
  full: "полный",
  close: "закрыть",
}

const DATA = {
  monthPct: 86,
  weekPct: 42,
  fivePct: 1,
  month: "86%",
  week: "42%",
  five: "1%",
  leftMonth: "14.0%",
  leftWeek: "29.0%",
  leftFive: "19.8%",
}

const CHART_POINTS = 26
const CHART_VALUES = Array.from({ length: CHART_POINTS }, (_, index) =>
  86 * Math.pow(index / (CHART_POINTS - 1), 1.12),
)
const CHART_MAX = 125
const FORECAST_DAYS = 5
const TOTAL_DAYS = CHART_POINTS - 1 + FORECAST_DAYS
const FORECAST_VALUES = Array.from({ length: FORECAST_DAYS + 1 }, (_, index) =>
  86 + (106.4 - 86) * (index / FORECAST_DAYS),
)

type ChartLine = {
  label: string
  actual: string
  forecast: string
  limit: boolean
}

function chartLines(width: number, rows: number, ascii: boolean): ChartLine[] {
  const gutter = 5
  const cols = Math.max(10, width - gutter)
  const height = Math.max(4, rows)
  const boundary = Math.round(((CHART_POINTS - 1) / TOTAL_DAYS) * (cols - 1))
  const limitRow = Math.round((1 - 100 / CHART_MAX) * (height - 1))
  const halfRow = Math.round((1 - 50 / CHART_MAX) * (height - 1))
  const xOf = (step: number) => Math.round((step / TOTAL_DAYS) * (cols - 1))
  const yOf = (value: number) => Math.round((1 - value / CHART_MAX) * (height * 4 - 1))
  const actualPoints = CHART_VALUES.map((value, index) => ({ x: xOf(index), y: yOf(value) }))
  const forecastPoints = FORECAST_VALUES.map((value, index) => ({
    x: xOf(CHART_POINTS - 1 + index),
    y: yOf(value),
  }))

  let actualRows: string[]
  let forecastRows: string[]

  if (ascii) {
    const actualGrid = Array.from({ length: height }, () => Array<string>(cols).fill(" "))
    const forecastGrid = Array.from({ length: height }, () => Array<string>(cols).fill(" "))
    const put = (grid: string[][], x: number, y: number, char: string) => {
      if (x < 0 || y < 0 || x >= cols || y >= height) return
      if (grid[y][x] === " ") grid[y][x] = char
    }
    const draw = (grid: string[][], points: { x: number; y: number }[], char: string) => {
      for (let index = 0; index < points.length - 1; index += 1) {
        const from = points[index]
        const to = points[index + 1]
        const steps = Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y), 1)
        for (let step = 0; step <= steps; step += 1) {
          const t = step / steps
          put(grid, Math.round(from.x + (to.x - from.x) * t), Math.round(from.y + (to.y - from.y) * t), "-")
        }
      }
      for (const point of points) put(grid, point.x, point.y, char)
    }
    draw(actualGrid, actualPoints, "#")
    draw(forecastGrid, forecastPoints, "+")
    actualRows = actualGrid.map((row) => row.join(""))
    forecastRows = forecastGrid.map((row) => row.join(""))
  } else {
    const bits = [
      [0x01, 0x08],
      [0x02, 0x10],
      [0x04, 0x20],
      [0x40, 0x80],
    ]
    const actualGrid = Array.from({ length: height }, () => Array<number>(cols).fill(0))
    const forecastGrid = Array.from({ length: height }, () => Array<number>(cols).fill(0))
    const dot = (grid: number[][], x: number, y: number) => {
      if (x < 0 || y < 0 || x >= cols * 2 || y >= height * 4) return
      grid[Math.floor(y / 4)][Math.floor(x / 2)] |= bits[y % 4][x % 2]
    }
    const draw = (grid: number[][], points: { x: number; y: number }[]) => {
      for (let index = 0; index < points.length - 1; index += 1) {
        const from = points[index]
        const to = points[index + 1]
        const steps = Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y), 1)
        for (let step = 0; step <= steps; step += 1) {
          const t = step / steps
          const x = Math.round(from.x + (to.x - from.x) * t)
          const y = Math.round(from.y + (to.y - from.y) * t)
          dot(grid, x, y)
          dot(grid, x + 1, y)
          dot(grid, x, y + 1)
          dot(grid, x + 1, y + 1)
        }
      }
    }
    draw(actualGrid, actualPoints)
    draw(forecastGrid, forecastPoints)
    actualRows = actualGrid.map((row) => row.map((cell) => String.fromCharCode(0x2800 + cell)).join(""))
    forecastRows = forecastGrid.map((row) => row.map((cell) => String.fromCharCode(0x2800 + cell)).join(""))
  }

  return Array.from({ length: height }, (_, row) => {
    const label = row === 0 ? "125% " : row === limitRow ? "100% " : row === halfRow ? " 50% " : row === height - 1 ? "  0% " : "     "
    if (row === limitRow) {
      return { label: "100% ", actual: (ascii ? "-" : "┄").repeat(cols), forecast: "", limit: true }
    }
    return {
      label,
      actual: actualRows[row].slice(0, boundary),
      forecast: forecastRows[row].slice(boundary),
      limit: false,
    }
  })
}

function rule(width: number) {
  return "─".repeat(Math.max(0, width))
}

type ProtoState = {
  lang: Lang
  ascii: boolean
  debug: boolean
  opens: number
}

export default Plugin.define({
  id: ID,
  setup(context) {
    const [state, update] = context.storage.memory("proto5", {
      initial: {
        lang: "en" as Lang,
        ascii: false,
        debug: false,
        opens: 0,
      },
    })

    const tr = (key: keyof typeof EN) => (state.lang === "ru" ? RU : EN)[key]
    const toggleLang = () =>
      update((draft) => {
        draft.lang = draft.lang === "en" ? "ru" : "en"
      })
    const toggleAscii = () =>
      update((draft) => {
        draft.ascii = !draft.ascii
      })
    const toggleDebug = () =>
      update((draft) => {
        draft.debug = !draft.debug
      })

    const openPanel = () => {
      if (context.ui.panel.current()?.name === PANEL) return
      update((draft) => {
        draft.opens += 1
      })
      context.ui.panel.open(PANEL)
    }

    context.keymap.layer(() => ({
      mode: "global",
      commands: [
        {
          id: `${ID}.open`,
          title: "Open Go usage",
          group: "Go",
          palette: true,
          bind: "f8",
          slash: { name: "go-usage", aliases: ["go"] },
          run: openPanel,
        },
        { id: `${ID}.debug`, title: "Go: toggle debug", group: "Go", bind: "f5", run: toggleDebug },
        { id: `${ID}.lang`, title: "Go: toggle language", group: "Go", bind: "f6", run: toggleLang },
        { id: `${ID}.ascii`, title: "Go: toggle ASCII", group: "Go", bind: "f7", run: toggleAscii },
        { id: `${ID}.close`, title: "Go: close panel", group: "Go", bind: "f9", run: () => context.ui.panel.close() },
        {
          id: `${ID}.fullscreen`,
          title: "Go: open fullscreen",
          group: "Go",
          bind: "f12",
          run: () => context.ui.panel.open(PANEL, { presentation: "fullscreen" }),
        },
      ],
    }))

    context.ui.slot({
      append: "sidebar.content",
      render: () => <Card context={context} state={state} tr={tr} openPanel={openPanel} />,
    })

    context.ui.slot({
      append: "session.panel",
      render: (panel) =>
        panel.name === PANEL ? (
          <Panel
            context={context}
            panel={panel}
            state={state}
            tr={tr}
            toggleLang={toggleLang}
            toggleAscii={toggleAscii}
            toggleDebug={toggleDebug}
          />
        ) : null,
    })
  },
})

function Meter(props: { value: number; width?: number; fill: RGBA; track: RGBA }) {
  const percent = Math.max(0, Math.min(100, props.value))
  return (
    <box
      width={props.width}
      flexGrow={props.width === undefined ? 1 : 0}
      flexShrink={props.width === undefined ? 1 : 0}
      minWidth={6}
      height={1}
      backgroundColor={props.track}
    >
      <box width={`${percent}%`} height={1} backgroundColor={props.fill} />
    </box>
  )
}

function Card(props: {
  context: Plugin.Context
  state: ProtoState
  tr: (key: keyof typeof EN) => string
  openPanel: () => void
}) {
  const theme = props.context.theme
  const row = (label: string, value: number, text: string, countdown: string, tone: RGBA) => (
    <box flexDirection="row" width="100%" height={1} gap={1}>
      <text width={3} fg={theme.text.muted} wrapMode="none">
        {label}
      </text>
      <Meter value={value} fill={theme.hue.accent[400]} track={theme.border.base} />
      <text width={4} fg={tone} wrapMode="none">
        {text.padStart(4)}
      </text>
      <text fg={theme.text.muted} wrapMode="none">
        · {countdown}
      </text>
    </box>
  )
  return (
    <box flexDirection="column" width="100%" onMouseUp={props.openPanel}>
      <box flexDirection="row" width="100%" height={1}>
        <text flexGrow={1} minWidth={0} wrapMode="none" truncate>
          <span style={{ fg: theme.hue.accent[400] }}>
            <b>{props.tr("title")}</b>
          </span>
          <span style={{ fg: theme.text.muted }}> · </span>
          <span style={{ fg: theme.text.feedback.warning.base }}>{props.tr("leftShort")}</span>
          <span style={{ fg: theme.text.muted }}> · {props.tr("monthlyShort")}</span>
        </text>
        <text fg={theme.text.muted}>›</text>
      </box>
      {row(props.tr("mLabel"), DATA.monthPct, DATA.month, props.tr("monthCountdown"), theme.text.feedback.warning.base)}
      {row(props.tr("wLabel"), DATA.weekPct, DATA.week, props.tr("weekCountdown"), theme.text.base)}
      {row(props.tr("fiveLabel"), DATA.fivePct, DATA.five, props.tr("fiveCountdown"), theme.text.base)}
      <box flexDirection="row" width="100%" height={1}>
        <text fg={theme.text.muted} wrapMode="none">
          {props.tr("today")}
        </text>
        <box flexGrow={1} />
        <text fg={theme.text.base} wrapMode="none">
          {props.tr("todayPct")}
        </text>
        <text fg={theme.text.muted} wrapMode="none">
          {" · $0.83"}
        </text>
      </box>
    </box>
  )
}

function Button(props: { label: string; color: RGBA; onPress: () => void }) {
  return (
    <box onMouseUp={props.onPress} flexShrink={0}>
      <text fg={props.color}>{props.label}</text>
    </box>
  )
}

function Panel(props: {
  context: Plugin.Context
  panel: PanelInput
  state: ProtoState
  tr: (key: keyof typeof EN) => string
  toggleLang: () => void
  toggleAscii: () => void
  toggleDebug: () => void
}) {
  const theme = props.context.theme
  const width = () => Math.max(1, Math.min(props.panel.width - 3, 96))
  const table = () => {
    const available = width()
    if (available >= 52) {
      const bar = Math.max(14, Math.min(56, available - 38))
      return {
        compact: false,
        window: 9,
        bar,
        used: 5,
        left: 7,
        reset: 13,
      }
    }
    return { compact: true, window: 6, bar: 10, used: 4, left: 5, reset: 0 }
  }
  const chartHeight = () => (width() < 60 ? 4 : width() < 90 ? 6 : 10)
  const leftText = (value: string) => (props.state.lang === "ru" ? value.replace(".", ",") : value)

  const refresh = () => props.context.ui.toast.show({ message: props.tr("static"), variant: "info" })

  props.context.keymap.layer(() => ({
    mode: "global",
    priority: 20,
    enabled: () => props.panel.focused,
    commands: [
      { id: `${ID}.close`, bind: "escape", run: props.panel.close },
      { id: `${ID}.fullscreen`, bind: "f", run: props.panel.toggleFullscreen },
      { id: `${ID}.focus`, bind: "g", run: props.panel.focus },
      { id: `${ID}.lang`, bind: "l", run: props.toggleLang },
      { id: `${ID}.ascii`, bind: "a", run: props.toggleAscii },
      { id: `${ID}.debug`, bind: "d", run: props.toggleDebug },
      { id: `${ID}.refresh`, bind: "r", run: refresh },
    ],
  }))

  const limitRow = (
    label: string,
    value: number,
    used: string,
    left: string,
    reset: string,
    binding: boolean,
  ) => {
    const sizes = table()
    return (
      <box flexDirection="row" width="100%" height={1} gap={1}>
        <text width={sizes.window} fg={binding ? theme.text.feedback.warning.base : theme.text.base} wrapMode="none">
          {label.slice(0, sizes.window).padEnd(sizes.window)}
        </text>
        <Meter value={value} width={sizes.bar} fill={theme.hue.accent[400]} track={theme.border.base} />
        <text width={sizes.used} fg={binding ? theme.text.feedback.warning.base : theme.text.base} wrapMode="none">
          {used.padStart(sizes.used)}
        </text>
        <text width={sizes.left} fg={theme.text.base} wrapMode="none">
          {left.padStart(sizes.left)}
        </text>
        {sizes.reset > 0 ? (
          <text width={sizes.reset} fg={theme.text.muted} wrapMode="none">
            {reset.padStart(sizes.reset)}
          </text>
        ) : null}
      </box>
    )
  }

  return (
    <box
      flexDirection="column"
      flexGrow={1}
      minWidth={0}
      minHeight={0}
      paddingLeft={1}
      paddingRight={1}
      width="100%"
      maxWidth={98}
      alignSelf="center"
    >
      <box flexDirection="row" width="100%" minWidth={0} gap={1} flexShrink={0}>
        <text fg={theme.text.base} wrapMode="none" truncate flexGrow={1} minWidth={0}>
          <b>{props.tr("panelTitle")}</b>
        </text>
        <Button label={props.tr("refresh")} color={theme.hue.accent[400]} onPress={refresh} />
        <Button label={props.state.lang === "en" ? "EN" : "RU"} color={theme.text.muted} onPress={props.toggleLang} />
        <Button label={props.tr("full")} color={theme.text.muted} onPress={props.panel.toggleFullscreen} />
        <Button label={props.tr("close")} color={theme.text.muted} onPress={props.panel.close} />
      </box>

      <text fg={theme.border.base} wrapMode="none">
        {rule(width())}
      </text>

      <scrollbox flexGrow={1} flexShrink={1} minHeight={0} focused={props.panel.focused}>
        <box flexDirection="column" width="100%">
          <text wrapMode="word">
            <span style={{ fg: theme.text.feedback.warning.base }}>{props.tr("leftShort")}</span>
            <span style={{ fg: theme.text.muted }}> · {props.tr("binding")}</span>
            <span style={{ fg: theme.text.feedback.warning.base }}> · {props.tr("statusNear")}</span>
          </text>
          <text fg={theme.text.muted} wrapMode="word">
            {props.tr("pace")}
          </text>

          <box flexDirection="row" width="100%" gap={1} paddingTop={1}>
            <text width={table().window} fg={theme.text.muted} wrapMode="none">
              {props.tr("window").slice(0, table().window).padEnd(table().window)}
            </text>
            <text width={table().bar} fg={theme.text.muted} wrapMode="none">
              {" ".repeat(table().bar)}
            </text>
            <text width={table().used} fg={theme.text.muted} wrapMode="none">
              {props.tr("used").slice(0, table().used).padStart(table().used)}
            </text>
            <text width={table().left} fg={theme.text.muted} wrapMode="none">
              {props.tr("left").slice(0, table().left).padStart(table().left)}
            </text>
            {table().reset > 0 ? (
              <text width={table().reset} fg={theme.text.muted} wrapMode="none">
                {props.tr("reset").slice(0, table().reset).padStart(table().reset)}
              </text>
            ) : null}
          </box>

          {limitRow(
            table().compact ? props.tr("monthShort") : props.tr("month"),
            DATA.monthPct,
            DATA.month,
            leftText(DATA.leftMonth),
            props.tr("resetMonth"),
            true,
          )}
          {limitRow(
            table().compact ? props.tr("weekShort") : props.tr("week"),
            DATA.weekPct,
            DATA.week,
            leftText(DATA.leftWeek),
            props.tr("resetWeek"),
            false,
          )}
          {limitRow(
            table().compact ? props.tr("fiveShort") : props.tr("five"),
            DATA.fivePct,
            DATA.five,
            leftText(DATA.leftFive),
            props.tr("resetFive"),
            false,
          )}

          <text fg={theme.text.base} wrapMode="none" paddingTop={1}>
            {props.tr("chart")}
          </text>
          <text fg={theme.text.muted} wrapMode="none">
            {props.tr("tabs")}
          </text>
          {chartLines(width(), chartHeight(), props.state.ascii).map((line) => (
            <text wrapMode="none">
              <span style={{ fg: theme.text.muted }}>{line.label}</span>
              {line.limit ? (
                <span style={{ fg: theme.border.base }}>{line.actual}</span>
              ) : (
                <>
                  <span style={{ fg: theme.hue.accent[400] }}>{line.actual}</span>
                  <span style={{ fg: theme.text.feedback.warning.base }}>{line.forecast}</span>
                </>
              )}
            </text>
          ))}
          <box flexDirection="row" width="100%" justifyContent="space-between">
            <text fg={theme.text.muted} wrapMode="none">
              {props.tr("chartStart")}
            </text>
            <text fg={theme.text.muted} wrapMode="none">
              {props.tr("chartMid")}
            </text>
            <text fg={theme.text.muted} wrapMode="none">
              {props.tr("resetMonth")}
            </text>
          </box>
          <box flexDirection="row" width="100%" gap={2} paddingTop={1}>
            <text wrapMode="none">
              <span style={{ fg: theme.hue.accent[400] }}>●</span>
              <span style={{ fg: theme.text.muted }}> {props.tr("usageLegend")}</span>
            </text>
            <text wrapMode="none">
              <span style={{ fg: theme.text.feedback.warning.base }}>●</span>
              <span style={{ fg: theme.text.muted }}> {props.tr("forecastLegend")}</span>
            </text>
            <text wrapMode="none">
              <span style={{ fg: theme.border.base }}>┄</span>
              <span style={{ fg: theme.text.muted }}> {props.tr("limitLegend")}</span>
            </text>
          </box>

          <text wrapMode="none" truncate paddingTop={1}>
            <span style={{ fg: theme.text.muted }}>{props.tr("today")} · UTC </span>
            <span style={{ fg: theme.text.base }}>{props.tr("todayValue")}</span>
          </text>

          <text wrapMode="word" paddingTop={1}>
            <span style={{ fg: theme.text.muted }}>{props.tr("what")} </span>
            <span style={{ fg: theme.text.base }}>{props.tr("whatLine")}</span>
          </text>

          <text fg={theme.text.muted} wrapMode="none" paddingTop={1}>
            {props.tr("models")}
          </text>
          <box flexDirection="row" width="100%">
            <text fg={theme.text.base} wrapMode="none" truncate flexGrow={1} minWidth={0}>
              DeepSeek V4.1 Flash 1017
            </text>
            <text fg={theme.text.muted} wrapMode="none">
              $86.21 / $100
            </text>
          </box>
          <box flexDirection="row" width="100%">
            <text fg={theme.text.base} wrapMode="none" truncate flexGrow={1} minWidth={0}>
              Iceman Contributor Free
            </text>
            <text fg={theme.text.muted} wrapMode="none">
              $0.00  [free]
            </text>
          </box>
          <box flexDirection="row" width="100%">
            <text fg={theme.text.base} wrapMode="none" truncate flexGrow={1} minWidth={0}>
              hy4-flash-free
            </text>
            <text fg={theme.text.muted} wrapMode="none">
              $0.00  [free]
            </text>
          </box>

          <box flexDirection="row" width="100%" paddingTop={1}>
            <text fg={theme.text.muted} wrapMode="none">
              {props.tr("totalLabel")}
            </text>
            <box flexGrow={1} />
            <text fg={theme.text.base} wrapMode="none">
              {props.tr("total")}
            </text>
          </box>

          {props.state.debug ? (
            <box flexDirection="column" paddingTop={1} backgroundColor={theme.background.raised.high} paddingLeft={1} paddingRight={1}>
              <text fg={theme.text.muted} wrapMode="none" truncate>
                panel w={props.panel.width} · {props.panel.presentation} · focused={String(props.panel.focused)} · opens={props.state.opens}
              </text>
              <text wrapMode="none" truncate>
                <span style={{ fg: theme.text.base }}>base </span>
                <span style={{ fg: theme.text.muted }}>muted </span>
                <span style={{ fg: theme.text.faint }}>faint </span>
                <span style={{ fg: theme.text.feedback.success.base }}>ok </span>
                <span style={{ fg: theme.text.feedback.warning.base }}>warn </span>
                <span style={{ fg: theme.text.feedback.error.base }}>err </span>
                <span style={{ fg: theme.hue.accent[400] }}>accent</span>
              </text>
              <text fg={theme.text.muted} wrapMode="none" truncate>
                blocks ░▒▓█ · braille ⠁⠃⠇⡇⣇⣿ · arrows ›↻⤢×⚙⚠
              </text>
              <text fg={theme.text.faint} wrapMode="none" truncate>
                lang={props.state.lang} ascii={String(props.state.ascii)} themeMode={props.context.themeMode}
              </text>
            </box>
          ) : null}
        </box>
      </scrollbox>

      <text fg={theme.border.base} wrapMode="none">
        {rule(width())}
      </text>
      <text fg={theme.text.muted} wrapMode="none" truncate>
        {props.tr("footer")}
      </text>
    </box>
  )
}
