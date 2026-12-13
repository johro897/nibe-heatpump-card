/**
 * Nibe Heat Pump Card
 * Status, flow schematic, controls, graphs, energy cost and health for a
 * Nibe heat pump exposed through the Home Assistant myUplink integration.
 */
const CARD_VERSION = '0.2.4';

const HOUR = 3600e3;
const HISTORY_TTL = 5 * 60e3;
/* hours shown: number of points the curve is averaged into */
const PERIODS = { 6: 72, 24: 96, 168: 168 };
const COP_DAYS = 180;
const MONTH_TTL = 30 * 60e3;
/* Yesterday's COP is compared with other days this close in temperature. */
const NORMAL_SPAN = 2.5;
const NORMAL_MIN_DAYS = 5;
const NORMAL_LIMIT = -0.15;
const HOT_WATER_LOW = 40;
const TIMELINE_HOURS = 6;

const ACTIVITY_ICONS = {
  heating: 'mdi:home-thermometer', hotwater: 'mdi:water-boiler', defrost: 'mdi:snowflake-melt',
  cooling: 'mdi:snowflake', idle: 'mdi:sleep', offline: 'mdi:cloud-off-outline', other: 'mdi:heat-pump',
};

/* key: [domain, ...object id suffixes after the pump prefix] */
const ENTITIES = {
  status: ['sensor', 'status'],
  priority: ['sensor', 'priority'],
  compressor_status: ['sensor', 'status_compressor'],
  compressor_hz: ['sensor', 'current_compressor_frequency'],
  degree_minutes: ['sensor', 'degree_minutes'],
  add_heat: ['sensor', 'int_elec_add_heat'],
  add_heat_power: ['sensor', 'power_internal_add_heat'],
  power: ['sensor', 'el_current_power_consumption'],
  pump_running: ['binary_sensor', 'pump_heating_medium_gp1'],
  pump_speed: ['sensor', 'heating_medium_pump_speed_gp1'],
  outdoor: ['sensor', 'current_outd_temp_bt1'],
  supply: ['sensor', 'supply_line_bt2'],
  supply_calc: ['sensor', 'calculated_supply_climate_system_1'],
  return: ['sensor', 'return_line_bt3'],
  exhaust_in: ['sensor', 'exhaust_air_bt20'],
  exhaust_out: ['sensor', 'extract_air_bt21'],
  hw_top: ['sensor', 'hot_water_top_bt7'],
  hw_charge: ['sensor', 'hot_water_charging_bt6'],
  hw_time: ['sensor', 'hot_water_amount'],
  fan_speed: ['sensor', 'exhaust_air_fan_speed'],
  airflow: ['sensor', 'value_air_velocity_sensor_bs1'],
  filter: ['sensor', 'decrease_from_reference_value'],
  starts: ['sensor', 'compressor_starter'],
  oper_time: ['sensor', 'oper_time'],
  year_in: ['sensor', '1_years_consumption'],
  year_out: ['sensor', '1_years_production'],
  alarm: ['binary_sensor', 'larm', 'alarm'],
  alarm_code: ['sensor', 'alarms'],
  connected: ['binary_sensor', 'uppkoppling', 'connectivity'],
  firmware: ['update', 'firmware'],
  heating_offset: ['number', 'heating_offset_climate_system_1'],
  comfort_mode: ['select', 'comfort_mode'],
  temporary_lux: ['select', 'temporary_lux'],
  ventilation: ['switch', 'increased_ventilation'],
  smart_control: ['switch', 'smart_control'],
  op_mode: ['select', 'op_mode'],
  max_add: ['select', 'set_max_electrical_add'],
};

const TRANSLATIONS = {
  en: {
    heating: 'Heating the house', hotwater: 'Making hot water', idle: 'Idle', cooling: 'Cooling',
    connected: 'Connected', disconnected: 'Disconnected', no_alarm: 'No alarms', alarm: 'Alarm', defrost: 'Defrosting',
    outdoor: 'Outdoors', hot_water: 'Hot water', about_min: 'about {n} min', power: 'Electric power', add_heat: 'additive step {v}',
    cost_today: 'Cost today', fan: 'Fan', flow: 'Flow', compressor: 'Compressor', air: 'air',
    recovered: '{v} recovered from exhaust air', radiators: 'Radiators and floor', supply_short: 'supply', return_short: 'return', pump: 'pump',
    controls: 'Controls', offset: 'Heating offset', lower: 'Lower', raise: 'Raise', extra_hw: 'Extra hot water',
    boost_vent: 'Increased ventilation', smart: 'Smart Control', on: 'On', off: 'Off', readonly: 'read only',
    op_line: 'Mode {mode}, max additive {max}', failed: 'Could not change the setting',
    dm: 'Degree minutes', catching_up: 'Catching up, {d} in 3 h', falling_behind: 'Falling behind, {d} in 3 h', steady: 'Steady',
    supply: 'Supply line', actual: 'actual', calculated: 'calculated', shaded: 'shaded = hot water', key_water: 'hot water', key_defrost: 'defrost', defrost_word: 'defrost', defrost_toggle: 'Defrost',
    energy: 'Energy and cost', days: '7 days', cop_yesterday: 'COP yesterday', cop_year: 'Nibe: 1 year {v}',
    add_today: 'Additive today', of_el: '{p} % of electricity', legend: 'kWh: blue electricity, orange additive. Green: COP (right axis)', period: 'Period', top: 'top (BT7)', charge: 'charge sensor (BT6)', dm_short: 'degree minutes', cop_vs: 'COP vs. outdoor temperature', cop_days: '{n} days', cop_empty: 'Needs at least two full days of data',
    no_contact: 'No contact', since: 'since {v}', stale: 'Values may be old', defrost_note: 'Normal, no heat right now', nth_today: 'no. {n} today',
    was_heating: 'Last: heated the house until {v}', was_hotwater: 'Last: made hot water until {v}', was_defrost: 'Last: defrosted until {v}', was_cooling: 'Last: cooled until {v}',
    supply_now: 'supply {v} (calculated {c})', tank: 'Tank {v}', timeline: 'Last {n} hours', now_word: 'now',
    all_good: 'Everything looks fine', warn_offline: 'The pump is not reporting, values may be old', warn_alarm: 'The pump has an alarm', warn_code: 'Alarm code {v}',
    warn_filter: 'Check the air filter', warn_hw: 'Little hot water ({v})', warn_cop: 'Yesterday\'s COP was {p} % below normal', warn_fw: 'New firmware available',
    normal_line: 'Yesterday {v}, normal at {t} is {n}', this_month: 'This month', last_month: 'Last month', from_day: 'from {v}', add_share: 'additive {p} %', no_price: 'price missing for part', fan_excluded: 'Energy and cost do not include the exhaust fan.',
    ed_price_stats: 'Price sensor with long-term statistics (if not the one above)',
    health: 'Pump health', filter: 'Filter', filter_check: 'Check filter', ok: 'OK', avg7: '7-day average {v}', now: 'now {v}',
    starts: 'Compressor starts', defrosts: 'Defrosts today', today: '{n} today', per_start: 'average {h} h per start',
    alarm_code: 'Alarm code', oper_time: 'Operating time', firmware: 'Firmware', current: 'Up to date', update: 'Update available',
    no_data: 'No data', not_found: 'No Nibe entities found. Set the entity prefix in the card editor.',
    ed_prefix: 'Entity prefix (empty = detect)', ed_price: 'Electricity price sensor', ed_addon: 'Grid fee and tax per kWh',
    ed_currency: 'Currency', ed_filter: 'Filter warning at (%)', ed_entities: 'Entity overrides', ed_layout: 'Layout', layout_auto: 'Automatic', layout_wide: 'Full page (three columns)', layout_standard: 'Two columns', layout_column: 'One column',
    el: 'Electricity', heat: 'Heat', additive: 'Additive', cost: 'Cost', cop: 'COP',
  },
  sv: {
    heating: 'Värmer huset', hotwater: 'Gör varmvatten', idle: 'Vilar', cooling: 'Kyler',
    connected: 'Ansluten', disconnected: 'Frånkopplad', no_alarm: 'Inga larm', alarm: 'Larm', defrost: 'Avfrostar',
    outdoor: 'Ute', hot_water: 'Varmvatten', about_min: 'ca {n} min', power: 'Eleffekt', add_heat: 'tillsatssteg {v}',
    cost_today: 'Kostnad i dag', fan: 'Fläkt', flow: 'Flöde', compressor: 'Kompressor', air: 'luft',
    recovered: '{v} återvunnet ur frånluften', radiators: 'Element och golv', supply_short: 'fram', return_short: 'retur', pump: 'pump',
    controls: 'Styrning', offset: 'Värmeoffset', lower: 'Sänk', raise: 'Höj', extra_hw: 'Extra varmvatten',
    boost_vent: 'Forcerad ventilation', smart: 'Smart Control', on: 'På', off: 'Av', readonly: 'visas bara',
    op_line: 'Driftläge {mode}, max tillsats {max}', failed: 'Det gick inte att ändra inställningen',
    dm: 'Gradminuter', catching_up: 'Hämtar in, {d} på 3 h', falling_behind: 'Halkar efter, {d} på 3 h', steady: 'Stabilt',
    supply: 'Framledning', actual: 'faktisk', calculated: 'beräknad', shaded: 'skuggat = varmvatten', key_water: 'varmvatten', key_defrost: 'avfrostning', defrost_word: 'avfrostning', defrost_toggle: 'Avfrostning',
    energy: 'Energi och kostnad', days: '7 dygn', cop_yesterday: 'Värmefaktor i går', cop_year: 'Nibe: 1 år {v}',
    add_today: 'Tillsats i dag', of_el: '{p} % av elen', legend: 'kWh: blå el, orange tillsats. Grön: värmefaktor (höger axel)', period: 'Period', top: 'topp (BT7)', charge: 'laddgivare (BT6)', dm_short: 'gradminuter', cop_vs: 'Värmefaktor mot utetemperatur', cop_days: '{n} dygn', cop_empty: 'Behöver minst två hela dygn med data',
    no_contact: 'Ingen kontakt', since: 'sedan {v}', stale: 'Värdena kan vara gamla', defrost_note: 'Normalt, ingen värme just nu', nth_today: 'nr {n} i dag',
    was_heating: 'Senast: värmde huset till {v}', was_hotwater: 'Senast: gjorde varmvatten till {v}', was_defrost: 'Senast: avfrostade till {v}', was_cooling: 'Senast: kylde till {v}',
    supply_now: 'fram {v} (beräknad {c})', tank: 'Tanken {v}', timeline: 'Senaste {n} timmarna', now_word: 'nu',
    all_good: 'Allt ser bra ut', warn_offline: 'Pumpen rapporterar inte, värdena kan vara gamla', warn_alarm: 'Pumpen larmar', warn_code: 'Larmkod {v}',
    warn_filter: 'Kontrollera luftfiltret', warn_hw: 'Lite varmvatten ({v})', warn_cop: 'Värmefaktorn i går var {p} % under det normala', warn_fw: 'Ny programvara finns',
    normal_line: 'I går {v}, normalt vid {t} är {n}', this_month: 'Denna månad', last_month: 'Förra månaden', from_day: 'från {v}', add_share: 'tillsats {p} %', no_price: 'pris saknas för en del', fan_excluded: 'El och kostnad omfattar inte frånluftsfläkten.',
    ed_price_stats: 'Prissensor med långtidsstatistik (om inte samma som ovan)',
    health: 'Pumpens hälsa', filter: 'Filter', filter_check: 'Kontrollera filtret', ok: 'OK', avg7: 'snitt 7 dygn {v}', now: 'nu {v}',
    starts: 'Kompressorstarter', defrosts: 'Avfrostningar i dag', today: '{n} i dag', per_start: 'snitt {h} h per start',
    alarm_code: 'Larmkod', oper_time: 'Drifttid', firmware: 'Programvara', current: 'Aktuell', update: 'Uppdatering finns',
    no_data: 'Data saknas', not_found: 'Hittar inga Nibe-entiteter. Ange entitetsprefix i kortets editor.',
    ed_prefix: 'Entitetsprefix (tomt = sök upp)', ed_price: 'Sensor för elpris', ed_addon: 'Nätavgift och skatt per kWh',
    ed_currency: 'Valuta', ed_filter: 'Filtervarning vid (%)', ed_entities: 'Egna entiteter', ed_layout: 'Layout', layout_auto: 'Automatisk', layout_wide: 'Helsida (tre kolumner)', layout_standard: 'Två kolumner', layout_column: 'En kolumn',
    el: 'El', heat: 'Värme', additive: 'Tillsats', cost: 'Kostnad', cop: 'Värmefaktor',
  },
};

/* Values the integration reports in English, shown translated. */
const OPTION_LABELS = {
  sv: {
    economy: 'Spar', normal: 'Normal', luxury: 'Lyx', lux: 'Lyx', off: 'Av', 'one-time increase': 'En gång', '3 hr': '3 h', '6 hr': '6 h', '12 hr': '12 h',
    auto: 'auto', manual: 'manuellt', 'add. heat only': 'endast tillsats',
  },
};

const langOf = (hass) => (String(hass?.locale?.language || hass?.language || 'en').startsWith('sv') ? 'sv' : 'en');
const tr = (lang, key, vars = {}) =>
  Object.entries(vars).reduce((s, [k, v]) => s.replace(`{${k}}`, v), TRANSLATIONS[lang][key] ?? TRANSLATIONS.en[key] ?? key);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (v) => {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};
const startOfDay = (ms, back = 0) => {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - back);
  return d.getTime();
};

/* Last numeric value recorded at or before `time`, or null. */
function valueAt(series, time) {
  let found = null;
  for (const [t, v] of series || []) {
    if (t > time) break;
    found = v;
  }
  return num(found);
}

/*
 * A "_past_hour" sensor holds the total of the previous hour, so the total for
 * the hour starting at `hourStart` is read late in the following hour.
 */
function hourTotal(series, hourStart, now) {
  if (now < hourStart + HOUR * 1.25) return null;
  return valueAt(series, Math.min(hourStart + HOUR * 1.75, now));
}

/* Time-weighted average of a step series in `count` buckets. */
function resample(series, t0, span, count) {
  const points = [];
  const width = span / count;
  for (let i = 0; i < count; i++) {
    let total = 0;
    let n = 0;
    for (let k = 0; k < 4; k++) {
      const v = valueAt(series, t0 + width * (i + (k + 0.5) / 4));
      if (v !== null) { total += v; n++; }
    }
    if (n) points.push([t0 + width * (i + 0.5), total / n]);
  }
  return points;
}

/* Monotone cubic curve: smooth, without overshooting the measured values. */
function smoothPath(pts) {
  const f = (v) => v.toFixed(1);
  if (!pts.length) return '';
  const slope = pts.slice(1).map((p, i) => (p[1] - pts[i][1]) / (p[0] - pts[i][0] || 1));
  const tangent = pts.map((_, i) => {
    const a = slope[i - 1];
    const b = slope[i];
    if (a === undefined) return b ?? 0;
    if (b === undefined) return a;
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const h = (x1 - x0) / 3;
    d += `C${f(x0 + h)} ${f(y0 + tangent[i - 1] * h)} ${f(x1 - h)} ${f(y1 - tangent[i] * h)} ${f(x1)} ${f(y1)}`;
  }
  return d;
}

class NibeHeatpumpCard extends HTMLElement {
  static getConfigElement() {
    return document.createElement('nibe-heatpump-card-editor');
  }

  static getStubConfig() {
    return {};
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._history = {};
    this._statistics = {};
    this._month = {};
    this._monthAt = 0;
    this._period = 24;
    this._showDefrost = true;
    this._fetchedAt = 0;
    this.shadowRoot.addEventListener('click', (ev) => this._onClick(ev));
    for (const type of ['pointermove', 'pointerdown']) this.shadowRoot.addEventListener(type, (ev) => this._onHover(ev));
    this.shadowRoot.addEventListener('pointerout', (ev) => this._onLeave(ev));
    this.shadowRoot.addEventListener('keydown', (ev) => {
      if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.getAttribute?.('role') === 'button' && ev.target.dataset.action) {
        ev.preventDefault();
        this._onClick(ev);
      }
    });
    this._charts = {};
    this.shadowRoot.addEventListener('change', (ev) => this._onChange(ev));
    this.shadowRoot.addEventListener('focusout', () => setTimeout(() => this._pendingRender && this._render(), 0));
  }

  setConfig(config) {
    if (!config) throw new Error('Invalid configuration');
    this._config = { ...config };
    this._ids = null;
    this._key = null;
    this._history = {};
    this._fetchedAt = 0;
    this._monthAt = 0;
    this._month = {};
    if (this._hass) this.hass = this._hass;
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) return;
    const count = Object.keys(hass.states).length;
    if (!this._ids || count !== this._stateCount) {
      this._stateCount = count;
      this._ids = this._resolve();
    }
    const key = langOf(hass) + Object.values(this._ids).flat().map((id) => {
      const s = hass.states[id];
      return s ? `${s.state}|${s.last_updated}` : '-';
    }).join(';');
    if (Date.now() - this._fetchedAt > HISTORY_TTL) this._fetchHistory();
    if (key === this._key) return;
    this._key = key;
    this._render();
  }

  getCardSize() {
    return 20;
  }

  getGridOptions() {
    return { columns: 'full' };
  }

  /* ---------- entity discovery ---------- */

  _resolve() {
    const states = this._hass.states;
    const all = Object.keys(states);
    let prefix = String(this._config.prefix || '').trim();
    if (!prefix) {
      const hit = all.find((id) => /^sensor\..+_degree_minutes$/.test(id));
      if (hit) prefix = hit.slice('sensor.'.length, -'_degree_minutes'.length);
    }
    const find = (domain, suffix) => {
      const exact = `${domain}.${prefix}_${suffix}`;
      if (states[exact]) return exact;
      // Entities placed in an area can carry the area name before the prefix.
      return all.find((id) => id.startsWith(`${domain}.`) && id.endsWith(`_${prefix}_${suffix}`));
    };
    const ids = {};
    const overrides = this._config.entities || {};
    for (const [key, [domain, ...suffixes]] of Object.entries(ENTITIES)) {
      ids[key] = overrides[key] || (prefix && suffixes.map((s) => find(domain, s)).find(Boolean)) || '';
    }
    ids.price = this._config.price_entity || '';
    const hourly = prefix
      ? all.filter((id) => id.startsWith('sensor.') && id.includes(`${prefix}_`) && id.endsWith('_past_hour'))
      : [];
    ids.el_add = hourly.filter((id) => id.includes('used_by_additional_heater'));
    ids.el_out = hourly.filter((id) => !ids.el_add.includes(id) && id.includes('produced'));
    ids.el_in = hourly.filter((id) => !ids.el_add.includes(id) && !ids.el_out.includes(id) && /(^|_)used(_|$)/.test(id));
    return ids;
  }

  /* ---------- state helpers ---------- */

  _state(key) {
    const s = this._hass.states[this._ids[key]];
    return s && s.state !== 'unavailable' && s.state !== 'unknown' ? s : null;
  }

  _num(key) {
    return num(this._state(key)?.state);
  }

  _t(key, vars) {
    return tr(langOf(this._hass), key, vars);
  }

  _fmt(value, decimals = 0) {
    if (value === null || value === undefined) return '—';
    return value.toLocaleString(langOf(this._hass) === 'sv' ? 'sv-SE' : 'en-GB', {
      minimumFractionDigits: decimals, maximumFractionDigits: decimals,
    });
  }

  _val(key, decimals = 0, unit = '') {
    const v = this._num(key);
    return v === null ? '—' : this._fmt(v, decimals) + unit;
  }

  _option(value) {
    // The integration puts invisible soft hyphens (U+00AD) in some options.
    const label = OPTION_LABELS[langOf(this._hass)]?.[String(value).replace(/\u00ad/g, '').toLowerCase()];
    return label || value;
  }

  /* ---------- history ---------- */

  async _history_query(ids, start) {
    if (!ids.length) return {};
    const result = await this._hass.callWS({
      type: 'history/history_during_period',
      start_time: new Date(start).toISOString(),
      end_time: new Date().toISOString(),
      entity_ids: ids,
      minimal_response: true,
      no_attributes: true,
      significant_changes_only: false,
    });
    const out = {};
    for (const [id, rows] of Object.entries(result || {})) {
      out[id] = rows.map((r) => [(r.lu ?? r.lc) * 1000, r.s]);
    }
    return out;
  }

  async _fetchHistory() {
    if (!this._hass.callWS) return;
    this._fetchedAt = Date.now();
    const ids = this._ids;
    const now = Date.now();
    const short = [ids.degree_minutes, ids.supply, ids.supply_calc, ids.priority, ids.status, ids.starts,
      ids.outdoor, ids.hw_top, ids.hw_charge].filter(Boolean);
    const long = [...ids.el_in, ...ids.el_out, ...ids.el_add, ids.price, ids.filter].filter(Boolean);
    const period = this._period;
    this._fetchStatistics();
    this._fetchMonth();
    try {
      const [day, week] = await Promise.all([
        this._history_query(short, Math.min(now - period * HOUR, startOfDay(now))),
        this._history_query(long, startOfDay(now, 7)),
      ]);
      // A slower answer for a period that is no longer selected is dropped.
      if (period !== this._period) return;
      this._history = { ...day, ...week };
      this._render();
    } catch (err) {
      console.warn('nibe-heatpump-card: history request failed', err);
    }
  }

  /* Long-term statistics reach further back than the recorder history. */
  async _fetchStatistics() {
    const ids = this._ids;
    const wanted = [...Object.values(this._copSensors()).flat(), ids.outdoor].filter(Boolean);
    if (!ids.el_in.length || !ids.el_out.length || !ids.outdoor) return;
    try {
      this._statistics = await this._hass.callWS({
        type: 'recorder/statistics_during_period',
        start_time: new Date(startOfDay(Date.now(), COP_DAYS)).toISOString(),
        end_time: new Date(startOfDay(Date.now())).toISOString(),
        statistic_ids: wanted,
        period: 'day',
        types: ['mean', 'change'],
      }) || {};
      this._render();
    } catch (err) {
      console.warn('nibe-heatpump-card: statistics request failed', err);
    }
  }

  /* Hourly statistics for the previous and the current month. */
  async _fetchMonth() {
    if (Date.now() - this._monthAt < MONTH_TTL) return;
    const sensors = this._copSensors();
    const energy = [...sensors.used, ...sensors.add];
    if (!energy.length) return;
    this._monthAt = Date.now();
    const price = this._config.price_statistics_entity || this._ids.price;
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setMonth(start.getMonth() - 1, 1);
    try {
      this._month = await this._hass.callWS({
        type: 'recorder/statistics_during_period',
        start_time: start.toISOString(),
        end_time: new Date().toISOString(),
        statistic_ids: [...energy, price].filter(Boolean),
        period: 'hour',
        // Price sensors with state_class "total" have no mean, only the last value.
        types: ['mean', 'state', 'change'],
      }) || {};
      this._render();
    } catch (err) {
      this._monthAt = 0;
      console.warn('nibe-heatpump-card: monthly statistics request failed', err);
    }
  }

  /* [previous, current] month as {start, first, kwh, add, cost, priced}, or null without data. */
  _months() {
    const sensors = this._copSensors();
    const priceId = this._config.price_statistics_entity || this._ids.price;
    const priceUnit = this._hass.states[priceId]?.attributes?.unit_of_measurement || '';
    const priceScale = /^(öre|ore|c|¢)/i.test(priceUnit) ? 0.01 : 1;
    const addon = num(this._config.price_addon) ?? 0;
    const price = new Map((this._month[priceId] || []).map((r) => [new Date(r.start).getTime(), num(r.mean ?? r.state)]));
    const current = new Date();
    current.setHours(0, 0, 0, 0);
    current.setDate(1);
    const previous = new Date(current);
    previous.setMonth(previous.getMonth() - 1);
    const months = [previous, current].map((d) => ({ start: d.getTime(), first: null, kwh: 0, add: 0, cost: 0, priced: 0 }));
    for (const [list, isAdd] of [[sensors.used, false], [sensors.add, true]]) {
      for (const id of list) {
        const unit = this._hass.states[id]?.attributes?.unit_of_measurement;
        const scale = unit === 'Wh' ? 0.001 : unit === 'MWh' ? 1000 : 1;
        for (const row of this._month[id] || []) {
          const change = num(row.change);
          if (change === null) continue;
          const t = new Date(row.start).getTime();
          const month = t >= months[1].start ? months[1] : t >= months[0].start ? months[0] : null;
          if (!month) continue;
          const kwh = change * scale;
          month.first = month.first === null ? t : Math.min(month.first, t);
          month.kwh += kwh;
          if (isAdd) month.add += kwh;
          const hourPrice = price.get(t);
          if (hourPrice !== undefined && hourPrice !== null) {
            month.cost += kwh * (hourPrice * priceScale + addon);
            month.priced += kwh;
          }
        }
      }
    }
    return months.map((m) => (m.first === null ? null : m));
  }

  /* Yesterday's COP against the usual value at that outdoor temperature. */
  _copNormal() {
    const points = this._copPoints();
    const day = points.find((p) => p.start === startOfDay(Date.now(), 1));
    if (!day) return null;
    const similar = points.filter((p) => p !== day && Math.abs(p.temp - day.temp) <= NORMAL_SPAN).map((p) => p.cop).sort((a, b) => a - b);
    if (similar.length < NORMAL_MIN_DAYS) return null;
    const mid = similar.length >> 1;
    const normal = similar.length % 2 ? similar[mid] : (similar[mid - 1] + similar[mid]) / 2;
    return { day, normal, diff: day.cop / normal - 1 };
  }

  /* Filter value, its 7 day samples and whether the 24 h average is over the limit. */
  _filterState() {
    const value = this._num('filter');
    if (value === null) return null;
    const limit = num(this._config.filter_limit);
    const now = Date.now();
    const average = (hours, step) => {
      const list = [];
      for (let h = 0; h < hours; h += step) {
        const v = valueAt(this._history[this._ids.filter], now - h * HOUR);
        if (v !== null) list.push(v);
      }
      return list.length ? list.reduce((a, b) => a + b, 0) / list.length : null;
    };
    // The momentary value jumps with the air flow, so the warning uses 24 h.
    const day = average(24, 1) ?? value;
    return { value, limit, day, week: average(7 * 24, 6), warn: limit !== null && day >= limit };
  }

  /* What the owner should look at, as [text, entity key]. */
  _warnings() {
    const list = [];
    if (this._state('connected')?.state === 'off' || !this._state('status')) list.push([this._t('warn_offline'), 'connected']);
    const code = this._num('alarm_code');
    if (this._state('alarm')?.state === 'on') list.push([this._t('warn_alarm'), 'alarm']);
    else if (code && code !== 183) list.push([this._t('warn_code', { v: code }), 'alarm_code']);
    if (this._filterState()?.warn) list.push([this._t('warn_filter'), 'filter']);
    const top = this._num('hw_top');
    if (top !== null && top < HOT_WATER_LOW) list.push([this._t('warn_hw', { v: `${this._fmt(top, 1)}°` }), 'hw_top']);
    const cop = this._copNormal();
    if (cop && cop.diff <= NORMAL_LIMIT) list.push([this._t('warn_cop', { p: this._fmt(-cop.diff * 100) }), 'outdoor']);
    if (this._state('firmware')?.state === 'on') list.push([this._t('warn_fw'), 'firmware']);
    return list;
  }

  /*
   * "_past_hour" sensors give useless long-term statistics, so whole days are
   * taken from the matching "_current_hour" sensors.
   */
  _copSensors() {
    const current = (list) => list.map((id) => id.replace(/_past_hour$/, '_current_hour')).filter((id) => this._hass.states[id]);
    return { used: current(this._ids.el_in), add: current(this._ids.el_add), out: current(this._ids.el_out) };
  }

  /* One {start, temp, cop} per full day. */
  _copPoints() {
    const sensors = this._copSensors();
    const groups = [['in', [...sensors.used, ...sensors.add]], ['out', sensors.out], ['temp', [this._ids.outdoor]]];
    const byDay = {};
    for (const [group, list] of groups) {
      for (const id of list) {
        const unit = this._hass.states[id]?.attributes?.unit_of_measurement;
        const scale = unit === 'Wh' ? 0.001 : unit === 'MWh' ? 1000 : 1;
        for (const row of this._statistics[id] || []) {
          const value = num(group === 'temp' ? row.mean : row.change);
          if (value === null) continue;
          const day = (byDay[startOfDay(new Date(row.start).getTime())] ??= { in: 0, out: 0, temp: null, n: 0 });
          if (group === 'temp') day.temp = value;
          else { day[group] += value * scale; day.n++; }
        }
      }
    }
    // Sensors for unused functions (pool, cooling) may have no statistics at all.
    const expected = [...sensors.used, ...sensors.add, ...sensors.out].filter((id) => this._statistics[id]?.length).length;
    return Object.entries(byDay)
      .filter(([, d]) => d.temp !== null && d.n === expected && d.in > 1)
      .map(([start, d]) => ({ start: Number(start), temp: d.temp, cop: d.out / d.in }));
  }

  _energyDays() {
    const now = Date.now();
    const ids = this._ids;
    const addon = num(this._config.price_addon) ?? 0;
    const priceUnit = this._hass.states[ids.price]?.attributes?.unit_of_measurement || '';
    const priceScale = /^(öre|ore|c|¢)/i.test(priceUnit) ? 0.01 : 1;
    const sum = (list, hourStart) => {
      let total = null;
      for (const id of list) {
        const v = hourTotal(this._history[id], hourStart, now);
        if (v === null) continue;
        const unit = this._hass.states[id]?.attributes?.unit_of_measurement;
        total = (total ?? 0) + v * (unit === 'Wh' ? 0.001 : unit === 'MWh' ? 1000 : 1);
      }
      return total;
    };
    const days = [];
    for (let back = 6; back >= 0; back--) {
      const start = startOfDay(now, back);
      const end = back ? startOfDay(now, back - 1) : now;
      const day = { start, in: null, out: null, add: null, cost: null, addCost: null };
      for (let t = start; t < end; t += HOUR) {
        const used = sum(ids.el_in, t);
        const out = sum(ids.el_out, t);
        const add = sum(ids.el_add, t);
        // The "used" sensors exclude the additive heater.
        const total = used === null && add === null ? null : (used ?? 0) + (add ?? 0);
        if (total !== null) day.in = (day.in ?? 0) + total;
        if (out !== null) day.out = (day.out ?? 0) + out;
        if (add !== null) day.add = (day.add ?? 0) + add;
        // The price can change every quarter, so average the four of the hour.
        const quarters = [1, 3, 5, 7].map((q) => valueAt(this._history[ids.price], Math.min(t + (q * HOUR) / 8, now))).filter((v) => v !== null);
        const price = quarters.length ? quarters.reduce((a, b) => a + b, 0) / quarters.length : null;
        if (price !== null && total !== null) day.cost = (day.cost ?? 0) + total * (price * priceScale + addon);
        if (price !== null && add !== null) day.addCost = (day.addCost ?? 0) + add * (price * priceScale + addon);
      }
      days.push(day);
    }
    return days;
  }

  /* ---------- controls ---------- */

  async _call(domain, service, data) {
    try {
      this._error = '';
      await this._hass.callService(domain, service, data);
    } catch (err) {
      console.warn('nibe-heatpump-card: service call failed', err);
      this._error = this._t('failed');
      this._offset = null;
      this._render();
    }
  }

  _onClick(ev) {
    const btn = ev.composedPath().find((el) => el.dataset?.action);
    if (!btn) return;
    const { action, key, value } = btn.dataset;
    const entity_id = this._ids[key];
    if (action === 'defrost') {
      this._showDefrost = !this._showDefrost;
      this._render();
      return;
    }
    if (action === 'period') {
      this._period = Number(value);
      this._hover = null;
      this._history = {};
      this._render();
      this._fetchHistory();
      return;
    }
    if (action === 'offset') {
      const s = this._state(key);
      if (!s) return;
      const min = num(s.attributes.min) ?? -10;
      const max = num(s.attributes.max) ?? 10;
      this._offset = Math.min(max, Math.max(min, (this._offset ?? Number(s.state)) + Number(value)));
      clearTimeout(this._offsetTimer);
      // Collect rapid presses into one cloud call.
      this._offsetTimer = setTimeout(async () => {
        const target = this._offset;
        await this._call('number', 'set_value', { entity_id, value: target });
        setTimeout(() => {
          if (this._offset === target) {
            this._offset = null;
            this._render();
          }
        }, 30000);
      }, 900);
      this._render();
    } else if (action === 'select') {
      this._call('select', 'select_option', { entity_id, option: value });
    } else if (action === 'toggle') {
      this._call('switch', 'toggle', { entity_id });
    } else if (action === 'info') {
      this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: entity_id } }));
    }
  }

  _onChange(ev) {
    const el = ev.target;
    if (el.tagName !== 'SELECT') return;
    this._call('select', 'select_option', { entity_id: this._ids[el.dataset.key], option: el.value });
    el.blur();
  }

  /* ---------- hover ---------- */

  _onHover(ev) {
    const plot = ev.composedPath().find((el) => el.dataset?.chart);
    if (!plot) return;
    const box = plot.getBoundingClientRect();
    if (!box.width) return;
    this._hover = { chart: plot.dataset.chart, at: Math.min(1, Math.max(0, (ev.clientX - box.left) / box.width)) };
    this._drawHover();
  }

  _onLeave(ev) {
    const plot = ev.composedPath().find((el) => el.dataset?.chart);
    // Keep the value on screen after a finger is lifted.
    if (!plot || ev.pointerType === 'touch' || plot.contains(ev.relatedTarget)) return;
    this._hover = null;
    this._drawHover();
  }

  _drawHover() {
    this.shadowRoot.querySelectorAll('.tip, .cursor').forEach((el) => { el.hidden = true; });
    if (!this._hover) return;
    const chart = this._charts[this._hover.chart];
    const plot = this.shadowRoot.querySelector(`[data-chart="${this._hover.chart}"]`);
    if (!chart || !plot) return;
    const { position, lines } = chart.read(this._hover.at);
    const tip = plot.querySelector('.tip');
    const cursor = plot.querySelector('.cursor');
    tip.innerHTML = lines.map((l) => `<div>${esc(l)}</div>`).join('');
    cursor.style.left = `${position * 100}%`;
    tip.style.left = `${position * 100}%`;
    tip.style.transform = `translateX(-${position * 100}%)`;
    tip.hidden = false;
    cursor.hidden = false;
  }

  /* ---------- rendering ---------- */

  _render() {
    if (!this._hass || !this._ids) return;
    // Redrawing would close an open dropdown.
    if (this.shadowRoot.activeElement?.tagName === 'SELECT') {
      this._pendingRender = true;
      return;
    }
    this._pendingRender = false;
    if (!this._ids.degree_minutes && !this._ids.status) {
      this.shadowRoot.innerHTML = `<ha-card><div style="padding:16px">${esc(this._t('not_found'))}</div></ha-card>`;
      return;
    }
    const days = this._energyDays();
    const layout = ['wide', 'standard', 'column'].includes(this._config.layout) ? this._config.layout : 'auto';
    this.shadowRoot.innerHTML = `<style>${STYLE}</style><div class="grid layout-${layout}">
      ${this._renderStatus(days)}${this._renderFlow()}${this._renderControls()}
      ${this._renderDegreeMinutes()}${this._renderSupply()}${this._renderHotWater()}
      ${this._renderEnergy(days)}${this._renderCop()}${this._renderHealth()}</div>`;
    this._drawHover();
  }

  _tile(label, value, sub, key) {
    return `<button class="tile" data-action="info" data-key="${key}"><span class="muted">${esc(label)}</span>
      <span class="big">${esc(value)}</span><span class="muted">${esc(sub)}</span></button>`;
  }

  _renderSummary() {
    const warnings = this._warnings();
    if (!warnings.length) return `<div class="summary good">✓ ${esc(this._t('all_good'))}</div>`;
    return `<div class="summary">${warnings.map(([text, key]) => `<button class="ctl alert" data-action="info" data-key="${key}">! ${esc(text)}</button>`).join('')}</div>`;
  }

  /* What the pump is doing, from its status and priority. */
  _activity(status, priority) {
    const gone = (v) => !v || v === 'unavailable' || v === 'unknown';
    // While defrosting the priority reads "Off", so the status wins.
    if (String(status).toLowerCase() === 'defrosting') return 'defrost';
    const value = gone(priority) ? status : priority;
    if (gone(value)) return 'offline';
    const low = String(value).toLowerCase();
    return low.includes('water') ? 'hotwater' : low.includes('heat') ? 'heating'
      : low.includes('cool') ? 'cooling' : low === 'off' ? 'idle' : 'other';
  }

  /* [start, activity] for each change in the recorded history, ending with the current one. */
  _activityLog(current) {
    const status = this._history[this._ids.status] || [];
    const priority = this._history[this._ids.priority] || [];
    const times = [...status, ...priority].map(([t]) => t).sort((a, b) => a - b);
    const last = (series, time) => {
      let found;
      for (const [t, v] of series) {
        if (t > time) break;
        found = v;
      }
      return found;
    };
    const log = [];
    for (const t of times) {
      const activity = this._activity(last(status, t), last(priority, t));
      if (log[log.length - 1]?.[1] !== activity) log.push([t, activity]);
    }
    // The state can be newer than the fetched history.
    if (log.length && log[log.length - 1][1] !== current) {
      const id = current === 'defrost' ? this._ids.status : this._ids.priority || this._ids.status;
      const changed = Date.parse(this._hass.states[id]?.last_changed);
      log.push([Number.isFinite(changed) ? Math.max(changed, log[log.length - 1][0]) : Date.now(), current]);
    }
    return log;
  }

  _clock(time) {
    return new Date(time).toLocaleTimeString(langOf(this._hass) === 'sv' ? 'sv-SE' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
  }

  _defrostsToday() {
    const midnight = startOfDay(Date.now());
    let count = 0;
    let last = '';
    for (const [t, v] of this._history[this._ids.status] || []) {
      if (v === 'unavailable' || v === 'unknown') continue;
      if (v === 'Defrosting' && last !== v && t >= midnight) count++;
      last = v;
    }
    return count;
  }

  _activityName(activity) {
    if (activity === 'offline') return this._t('no_contact');
    if (activity === 'other') return this._state('priority')?.state || this._state('status')?.state || '—';
    return this._t(activity);
  }

  _renderBanner() {
    const offline = this._state('connected')?.state === 'off';
    const activity = offline ? 'offline' : this._activity(this._state('status')?.state, this._state('priority')?.state);
    const log = this._activityLog(activity);
    const now = Date.now();
    // The first entry started before the history did, so its start is unknown.
    const since = log.length > 1 ? log[log.length - 1][0] : null;
    const previous = log.length > 1 ? log[log.length - 2] : null;

    const detail = [];
    const hz = this._num('compressor_hz');
    const supply = this._num('supply');
    const calc = this._num('supply_calc');
    const top = this._num('hw_top');
    const degrees = (v) => `${this._fmt(v, 1)}°`;
    if (activity === 'heating' || activity === 'cooling' || activity === 'other') {
      if (hz) detail.push(`${this._t('compressor')} ${this._fmt(hz)} Hz`);
      if (supply !== null && calc !== null) detail.push(this._t('supply_now', { v: degrees(supply), c: degrees(calc) }));
    } else if (activity === 'hotwater') {
      if (top !== null) detail.push(this._t('tank', { v: degrees(top) }));
      if (hz) detail.push(`${this._t('compressor')} ${this._fmt(hz)} Hz`);
    } else if (activity === 'defrost') {
      detail.push(this._t('defrost_note'));
      const count = this._defrostsToday();
      if (count) detail.push(this._t('nth_today', { n: this._fmt(count) }));
    } else if (activity === 'idle' && previous && ['heating', 'hotwater', 'defrost', 'cooling'].includes(previous[1])) {
      detail.push(this._t(`was_${previous[1]}`, { v: this._clock(since) }));
    } else if (activity === 'offline') {
      detail.push(this._t('stale'));
    }
    const chips = [];
    const lux = this._state('temporary_lux')?.state;
    if (lux && lux.toLowerCase() !== 'off') chips.push(this._t('extra_hw'));
    if (this._state('ventilation')?.state === 'on') chips.push(this._t('boost_vent'));

    let duration = '';
    if (since !== null) {
      const minutes = Math.max(0, Math.round((now - since) / 60e3));
      duration = minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
    }
    return `<div class="banner act-${activity}" role="button" tabindex="0" data-action="info" data-key="${this._ids.priority && activity !== 'defrost' ? 'priority' : 'status'}">
        <ha-icon icon="${ACTIVITY_ICONS[activity]}"></ha-icon>
        <div class="what"><div class="name">${esc(this._activityName(activity))}</div>
          <div class="detail">${esc(detail.join(' · '))}</div>
          ${chips.length ? `<div class="chips">${chips.map((c) => `<span>${esc(c)}</span>`).join('')}</div>` : ''}</div>
        ${since === null ? '' : `<div class="when"><span>${esc(this._t('since', { v: this._clock(since) }))}</span> <span>${esc(duration)}</span></div>`}
      </div>${this._renderTimeline(log, now)}`;
  }

  _renderTimeline(log, now) {
    const t0 = now - TIMELINE_HOURS * HOUR;
    const parts = log.map(([start, activity], i) => ({ activity, a: Math.max(start, t0), b: log[i + 1]?.[0] ?? now }))
      .filter((p) => p.b > p.a);
    if (!parts.length) return '';
    const x = (t) => ((t - t0) / (now - t0)) * 100;
    const bars = parts.map((p) => `<span class="act-${p.activity}" style="left:${x(p.a).toFixed(2)}%;width:${(x(p.b) - x(p.a)).toFixed(2)}%" title="${esc(`${this._activityName(p.activity)} ${this._clock(p.a)}–${this._clock(p.b)}`)}"></span>`).join('');
    const used = [...new Set(parts.map((p) => p.activity))];
    return `<div class="timeline" role="img" aria-label="${esc(this._t('timeline', { n: TIMELINE_HOURS }))}">${bars}</div>
      <div class="scale muted"><span>−${TIMELINE_HOURS} h</span>
        <span class="legend">${used.map((a) => `<span><i class="act-${a}"></i>${esc(this._activityName(a))}</span>`).join('')}</span>
        <span>${esc(this._t('now_word'))}</span></div>`;
  }

  _renderStatus(days) {
    const raw = this._state('status')?.state || '';
    const defrosting = raw.toLowerCase() === 'defrosting';
    const connected = this._state('connected')?.state;
    const alarm = this._state('alarm')?.state === 'on';
    const code = this._num('alarm_code');
    const badge = alarm ? `<span class="bad">${esc(this._t('alarm'))}${code ? ` ${code}` : ''}</span>`
      : code === 183 && !defrosting ? `<span>${esc(this._t('defrost'))}</span>`
        : this._state('alarm') ? `<span class="good">${esc(this._t('no_alarm'))}</span>` : '';
    const minutes = this._num('hw_time');
    const today = days[days.length - 1];
    const currency = this._config.currency || 'kr';
    // The power sensor keeps its last step after the heater has switched off.
    const addPower = this._state('add_heat')?.state === 'Active' ? this._num('add_heat_power') : null;
    return `<ha-card class="wide status">${this._renderBanner()}<div class="health-line">${this._renderSummary()}
        <span class="muted">${connected ? esc(this._t(connected === 'on' ? 'connected' : 'disconnected')) : ''} ${badge}</span>
      </div><div class="tiles">
      ${this._tile(this._t('outdoor'), this._val('outdoor', 1, '°'), '', 'outdoor')}
      ${this._tile(this._t('hot_water'), this._val('hw_top', 1, '°'), minutes === null ? '' : this._t('about_min', { n: this._fmt(minutes) }), 'hw_top')}
      ${this._tile(this._t('power'), this._val('power', 2, ' kW'), addPower === null ? '' : this._t('add_heat', { v: `${this._fmt(addPower, 1)} kW` }), 'power')}
      ${this._tile(this._t('cost_today'), today.cost === null ? '—' : `${this._fmt(today.cost)} ${currency}`, today.in === null ? '' : `${this._fmt(today.in, 1)} kWh`, 'price')}
      ${this._tile(this._t('fan'), this._val('fan_speed', 0, ' %'), this._val('airflow', 0, ' m³/h'), 'fan_speed')}
    </div></ha-card>`;
  }

  /* A clickable area in the schematic with up to two lines of text. */
  _hot(key, x, y, width, lines, anchor = 'middle') {
    const tx = anchor === 'start' ? x + 4 : anchor === 'end' ? x + width - 4 : x + width / 2;
    const top = y + (lines.length > 1 ? 18 : 27);
    return `<g class="hot" role="button" tabindex="0" data-action="info" data-key="${key}">
      <rect x="${x}" y="${y}" width="${width}" height="44" rx="6"/>
      ${lines.map(([value, cls], i) => `<text x="${tx}" y="${top + i * 17}" class="${cls || ''}" text-anchor="${anchor}">${esc(value)}</text>`).join('')}</g>`;
  }

  _renderFlow() {
    const inT = this._num('exhaust_in');
    const outT = this._num('exhaust_out');
    const calc = this._num('supply_calc');
    return `<ha-card class="flow"><div class="head">${esc(this._t('flow'))}</div>
      <svg viewBox="0 0 300 294" role="group" aria-label="${esc(this._t('flow'))}">
        <g class="box"><rect x="70" y="8" width="160" height="92" rx="8"/><rect x="100" y="118" width="100" height="108" rx="24"/><rect x="70" y="250" width="160" height="34" rx="8"/></g>
        <path class="warm" d="M70 54H30V267H70"/><path class="cold" d="M230 267H270V54H230"/>
        ${this._hot('compressor_hz', 74, 10, 152, [[this._t('compressor')], [this._val('compressor_hz', 0, ' Hz')]])}
        ${this._hot('exhaust_in', 74, 54, 70, [[this._t('air'), 'sub'], [this._val('exhaust_in', 1, '°')]])}
        <text x="150" y="86" text-anchor="middle" class="sub">→</text>
        ${this._hot('exhaust_out', 156, 54, 70, [[this._t('air'), 'sub'], [this._val('exhaust_out', 1, '°')]])}
        ${inT === null || outT === null ? '' : `<text x="150" y="114" class="sub" text-anchor="middle">${esc(this._t('recovered', { v: `${this._fmt(inT - outT)}°` }))}</text>`}
        ${this._hot('hw_top', 106, 124, 88, [[this._val('hw_top', 1, '°')]])}
        <text x="150" y="176" class="sub" text-anchor="middle">${esc(this._t('hot_water').toLowerCase())}</text>
        ${this._hot('hw_charge', 106, 182, 88, [[this._val('hw_charge', 1, '°')]])}
        ${this._hot('supply', 34, 120, 62, [[this._t('supply_short'), 'sub'], [this._val('supply', 1, '°')]], 'start')}
        ${calc === null ? '' : this._hot('supply_calc', 34, 164, 62, [[`(${this._fmt(calc, 1)}°)`, 'sub']], 'start')}
        ${this._hot('return', 204, 120, 62, [[this._t('return_short'), 'sub'], [this._val('return', 1, '°')]], 'end')}
        ${this._hot('pump_speed', 34, 210, 62, [[this._t('pump'), 'sub'], [this._val('pump_speed', 0, ' %'), 'sub']], 'start')}
        <text x="150" y="271" text-anchor="middle">${esc(this._t('radiators'))}</text>
      </svg></ha-card>`;
  }

  _renderMonths() {
    const currency = this._config.currency || 'kr';
    const locale = langOf(this._hass) === 'sv' ? 'sv-SE' : 'en-GB';
    const [previous, current] = this._months();
    return [[current, 'this_month'], [previous, 'last_month']].filter(([m]) => m).map(([m, label]) => {
      const detail = [`${this._fmt(m.kwh)} kWh`];
      if (m.kwh) detail.push(this._t('add_share', { p: this._fmt((m.add / m.kwh) * 100) }));
      // Data can start part way into a month.
      if (m.first - m.start > 48 * HOUR) detail.push(this._t('from_day', { v: new Date(m.first).toLocaleDateString(locale, { day: 'numeric', month: 'short' }) }));
      const partial = m.priced > 0 && m.priced < m.kwh * 0.95;
      if (partial) detail.push(this._t('no_price'));
      return this._row(this._t(label), `<span class="stack"><span class="big">${m.priced ? `${esc(this._fmt(m.cost))} ${esc(currency)}` : '—'}</span>
        <span class="muted">${esc(detail.join(', '))}</span></span>`);
    }).join('');
  }

  _renderCop() {
    const points = this._copPoints().sort((a, b) => a.temp - b.temp);
    const head = `<div class="head"><span>${esc(this._t('cop_vs'))}</span><span class="muted">${points.length ? esc(this._t('cop_days', { n: points.length })) : ''}</span></div>`;
    if (points.length < 2) return `<ha-card class="copcard">${head}<div class="muted empty">${esc(this._t('cop_empty'))}</div></ha-card>`;
    const low = Math.floor(points[0].temp / 5) * 5;
    const high = Math.max(low + 5, Math.ceil(points[points.length - 1].temp / 5) * 5);
    const top = Math.max(2, Math.ceil(Math.max(...points.map((p) => p.cop))));
    const x = (t) => 26 + ((t - low) / (high - low)) * 260;
    const y = (c) => 130 - (c / top) * 120;
    const yAxis = [0, 0.5, 1].map((f) => `<line class="gridline" x1="26" x2="286" y1="${y(top * f)}" y2="${y(top * f)}"/>
      <text class="sub" x="22" y="${y(top * f) + 3}" text-anchor="end">${esc(this._fmt(top * f, top % 2 ? 1 : 0))}</text>`).join('');
    const xAxis = [low, (low + high) / 2, high].map((t) =>
      `<text class="sub" x="${x(t)}" y="146" text-anchor="middle">${esc(this._fmt(t, t % 1 ? 1 : 0))}°</text>`).join('');
    this._charts.copscatter = {
      read: (at) => {
        const p = points.reduce((a, b) => (Math.abs(x(b.temp) - at * 300) < Math.abs(x(a.temp) - at * 300) ? b : a));
        return {
          position: x(p.temp) / 300,
          lines: [
            new Date(p.start).toLocaleDateString(langOf(this._hass), { day: 'numeric', month: 'short' }),
            `${this._t('outdoor')}: ${this._fmt(p.temp, 1)}°`, `${this._t('cop')}: ${this._fmt(p.cop, 1)}`,
          ],
        };
      },
    };
    const normal = this._copNormal();
    const note = normal ? `<div class="${normal.diff <= NORMAL_LIMIT ? 'warn' : 'muted'}">${esc(this._t('normal_line', {
      v: this._fmt(normal.day.cop, 1), t: `${this._fmt(normal.day.temp)}°`, n: this._fmt(normal.normal, 1),
    }))}</div>` : '';
    return `<ha-card class="copcard">${head}${note}<div class="plot days" data-chart="copscatter">
      <svg viewBox="0 0 300 150" role="img" aria-label="${esc(this._t('cop_vs'))}">${yAxis}${xAxis}
        ${points.map((p) => `<circle class="copdot${p.start === normal?.day.start ? ' latest' : ''}" cx="${x(p.temp).toFixed(1)}" cy="${y(p.cop).toFixed(1)}" r="${p.start === normal?.day.start ? 5 : 3}"/>`).join('')}</svg>
      <div class="cursor" hidden></div><div class="tip" hidden></div></div></ha-card>`;
  }

  _row(label, content, key) {
    const attrs = key ? ` role="button" tabindex="0" data-action="info" data-key="${key}"` : '';
    return `<div class="row"${attrs}><span>${esc(label)}</span><span class="right">${content}</span></div>`;
  }

  _renderControls() {
    const rows = [];
    const offset = this._state('heating_offset');
    if (offset) {
      rows.push(this._row(this._t('offset'), `<button class="ctl" data-action="offset" data-key="heating_offset" data-value="-1" aria-label="${esc(this._t('lower'))}">−</button>
        <b>${esc(this._fmt(this._offset ?? Number(offset.state)))}</b>
        <button class="ctl" data-action="offset" data-key="heating_offset" data-value="1" aria-label="${esc(this._t('raise'))}">+</button>`));
    }
    const comfort = this._state('comfort_mode');
    if (comfort) {
      rows.push(this._row(this._t('hot_water'), (comfort.attributes.options || []).map((o) =>
        `<button class="ctl${o === comfort.state ? ' active' : ''}" aria-pressed="${o === comfort.state}" data-action="select" data-key="comfort_mode" data-value="${esc(o)}">${esc(this._option(o))}</button>`).join('')));
    }
    const lux = this._state('temporary_lux');
    if (lux) {
      rows.push(this._row(this._t('extra_hw'), `<select data-key="temporary_lux" aria-label="${esc(this._t('extra_hw'))}">${(lux.attributes.options || []).map((o) =>
        `<option value="${esc(o)}"${o === lux.state ? ' selected' : ''}>${esc(this._option(o))}</option>`).join('')}</select>`));
    }
    for (const [key, label] of [['ventilation', 'boost_vent'], ['smart_control', 'smart']]) {
      const s = this._state(key);
      if (!s) continue;
      const on = s.state === 'on';
      rows.push(this._row(this._t(label), `<button class="ctl${on ? ' active' : ''}" aria-pressed="${on}" data-action="toggle" data-key="${key}">${esc(this._t(on ? 'on' : 'off'))}</button>`));
    }
    const mode = this._state('op_mode')?.state;
    const max = this._state('max_add')?.state;
    if (mode || max) {
      rows.push(`<div class="row muted"><span>${esc(this._t('op_line', { mode: mode ? this._option(mode) : '—', max: max ?? '—' }))}</span><span>${esc(this._t('readonly'))}</span></div>`);
    }
    return `<ha-card class="controls"><div class="head">${esc(this._t('controls'))}</div>${rows.join('')}
      ${this._error ? `<div class="bad" role="alert">${esc(this._error)}</div>` : ''}</ha-card>`;
  }

  _periodButtons() {
    return `<span class="periods" role="group" aria-label="${esc(this._t('period'))}">${Object.keys(PERIODS).map((h) =>
      `<button class="ctl${Number(h) === this._period ? ' active' : ''}" aria-pressed="${Number(h) === this._period}" data-action="period" data-value="${h}">${h === '168' ? '7 d' : `${h} h`}</button>`).join('')}</span>`;
  }

  /* Smoothed chart of the selected period. `lines` are [series, css class, name, {axis, unit, decimals}]. */
  _chart(id, lines, { threshold, shade, defrost, label }) {
    const hours = this._period;
    const span = hours * HOUR;
    const t0 = Date.now() - span;
    const series = lines.map(([raw, cls, name, opts = {}]) => ({
      cls, name, right: opts.axis === 'right', unit: opts.unit || '', decimals: opts.decimals || 0,
      points: resample(raw, t0, span, PERIODS[hours]),
    }));
    if (!series.some((l) => l.points.length)) return `<div class="muted empty">${esc(this._t('no_data'))}</div>`;
    const domain = (right) => {
      const values = series.filter((l) => l.right === right).flatMap((l) => l.points.map((p) => p[1]));
      if (!values.length) return null;
      if (!right && threshold !== undefined) values.push(threshold);
      let min = Math.floor(Math.min(...values)) || 0;
      let max = Math.ceil(Math.max(...values)) || 0;
      if (max - min < 2) { max += 1; min -= 1; }
      return { min, max, y: (v) => 4 + ((max - v) / (max - min)) * 132 };
    };
    const left = domain(false) || domain(true);
    const right = domain(true);
    const x = (t) => ((t - t0) / span) * 1000;
    const paths = series.map((l) => {
      const scale = l.right ? right : left;
      return `<path class="${l.cls}" d="${smoothPath(l.points.map(([t, v]) => [x(t), scale.y(v)]))}"/>`;
    }).join('');
    const rects = (periods, cls) => (periods || []).filter(([, b]) => b > t0).map(([a, b]) =>
      `<rect class="${cls}" x="${x(Math.max(a, t0)).toFixed(1)}" y="0" width="${Math.max(1, x(b) - x(Math.max(a, t0))).toFixed(1)}" height="140"/>`).join('');
    const bands = rects(shade, 'shade') + rects(defrost, 'defrost');
    const grid = [4, 70, 136].map((y) => `<line class="gridline" x1="0" x2="1000" y1="${y}" y2="${y}"/>`).join('');
    const limit = threshold === undefined ? '' : `<line class="limit" x1="0" x2="1000" y1="${left.y(threshold)}" y2="${left.y(threshold)}"/>`;
    const axis = (d, cls) => `<div class="yaxis ${cls} muted">${[d.max, (d.max + d.min) / 2, d.min].map((v) => `<span>${esc(this._fmt(v))}</span>`).join('')}</div>`;
    const locale = langOf(this._hass) === 'sv' ? 'sv-SE' : 'en-GB';
    this._charts[id] = {
      read: (at) => {
        const t = t0 + at * span;
        const time = new Date(t).toLocaleString(locale, { ...(hours > 24 ? { weekday: 'short' } : {}), hour: '2-digit', minute: '2-digit' });
        const within = (periods) => (periods || []).some(([a, b]) => t >= a && t < b);
        // Show the recorded value, not the averaged curve.
        const rows = lines.map(([raw], i) => {
          const v = valueAt(raw, t);
          return `${series[i].name}: ${v === null ? '—' : this._fmt(v, series[i].decimals) + series[i].unit}`;
        });
        const marks = [within(shade) && this._t('hot_water').toLowerCase(), within(defrost) && this._t('defrost_word')].filter(Boolean);
        return { position: at, lines: [[time, ...marks].join(', '), ...rows] };
      },
    };
    const ticks = hours > 24 ? ['−7 d', `−${this._fmt(3.5, 1)} d`, '0'] : [`−${hours} h`, `−${hours / 2} h`, '0'];
    return `<div class="chart${right ? ' dual' : ''}">${axis(left, 'left')}
      <div class="plot" data-chart="${id}"><svg viewBox="0 0 1000 140" preserveAspectRatio="none" role="img" aria-label="${esc(label)}">${bands}${grid}${limit}${paths}</svg>
        <div class="cursor" hidden></div><div class="tip" hidden></div></div>
      ${right ? axis(right, 'outaxis') : ''}
      <div class="xaxis muted">${ticks.map((t) => `<span>${esc(t)}</span>`).join('')}</div></div>`;
  }

  /* [start, end] of the stretches where `key` matched, within the shown period. */
  _periodsWhere(key, matches) {
    const series = this._history[this._ids[key]] || [];
    const periods = [];
    series.forEach(([t, v], i) => {
      if (matches(String(v).toLowerCase())) periods.push([t, series[i + 1]?.[0] ?? Date.now()]);
    });
    return periods.filter(([, end]) => end > Date.now() - this._period * HOUR);
  }

  _hotWaterPeriods() {
    return this._periodsWhere(this._ids.priority ? 'priority' : 'status', (v) => v.includes('water'));
  }

  /* Over a week the many short defrosts would grey out the whole chart. */
  _defrostPeriods() {
    return this._showDefrost && this._period <= 24 ? this._periodsWhere('status', (v) => v === 'defrosting') : [];
  }

  _defrostButton() {
    if (this._period > 24) return '';
    return `<button class="ctl${this._showDefrost ? ' active' : ''}" aria-pressed="${this._showDefrost}" data-action="defrost">${esc(this._t('defrost_toggle'))}</button>`;
  }

  _shadeKey(water) {
    const keys = [];
    if (water) keys.push(`<i class="key waterkey"></i>${esc(this._t('key_water'))}`);
    if (this._showDefrost && this._period <= 24) keys.push(`<i class="key defrostkey"></i>${esc(this._t('key_defrost'))}`);
    return keys.join(' ');
  }

  _renderDegreeMinutes() {
    const series = this._history[this._ids.degree_minutes];
    const current = this._num('degree_minutes');
    const earlier = valueAt(series, Date.now() - 3 * HOUR);
    let trend = '';
    if (current !== null && earlier !== null) {
      const diff = Math.round(current - earlier);
      trend = Math.abs(diff) < 10 ? `<span class="muted">${esc(this._t('steady'))}</span>`
        : `<span class="${diff > 0 ? 'good' : 'warn'}">${esc(this._t(diff > 0 ? 'catching_up' : 'falling_behind', { d: `${diff > 0 ? '+' : ''}${this._fmt(diff)}` }))}</span>`;
    }
    return `<ha-card class="wide dmcard"><div class="head"><span>${esc(this._t('dm'))} <button class="link big" data-action="info" data-key="degree_minutes">${esc(this._val('degree_minutes'))}</button></span>${trend}</div>
      <div class="subhead"><span class="muted"><i class="key dmkey"></i>${esc(this._t('dm_short'))} <i class="key outkey"></i>${esc(this._t('outdoor').toLowerCase())} °C ${this._shadeKey(false)}</span><span class="tools">${this._defrostButton()}${this._periodButtons()}</span></div>
      ${this._chart('dm', [
        [series, 'dm', this._t('dm')],
        [this._history[this._ids.outdoor], 'outline', this._t('outdoor'), { axis: 'right', unit: '°', decimals: 1 }],
      ], { threshold: -700, defrost: this._defrostPeriods(), label: this._t('dm') })}</ha-card>`;
  }

  _renderSupply() {
    const head = (key, label) => `<button class="link big" data-action="info" data-key="${key}">${esc(this._val(key, 1, '°'))}</button> <span class="muted">${esc(this._t(label))}</span>`;
    return `<ha-card class="wide supplycard"><div class="head"><span>${esc(this._t('supply'))}
        ${head('supply', 'actual')} ${head('supply_calc', 'calculated')}</span>
        </div>
      <div class="subhead"><span class="muted">${this._shadeKey(true)}</span><span class="tools">${this._defrostButton()}${this._periodButtons()}</span></div>
      ${this._chart('supply', [
        [this._history[this._ids.supply], 'actual', this._t('actual'), { unit: '°', decimals: 1 }],
        [this._history[this._ids.supply_calc], 'calc', this._t('calculated'), { unit: '°', decimals: 1 }],
      ], { shade: this._hotWaterPeriods(), defrost: this._defrostPeriods(), label: this._t('supply') })}</ha-card>`;
  }

  _renderHotWater() {
    if (!this._ids.hw_top && !this._ids.hw_charge) return '';
    const head = (key, label) => `<button class="link big" data-action="info" data-key="${key}">${esc(this._val(key, 1, '°'))}</button> <span class="muted">${esc(this._t(label))}</span>`;
    return `<ha-card class="wide hwcard"><div class="head"><span>${esc(this._t('hot_water'))}
        ${head('hw_top', 'top')} ${head('hw_charge', 'charge')}</span></div>
      <div class="subhead"><span class="muted">${esc(this._t('shaded'))}</span>${this._periodButtons()}</div>
      ${this._chart('hw', [
        [this._history[this._ids.hw_top], 'actual', this._t('top'), { unit: '°', decimals: 1 }],
        [this._history[this._ids.hw_charge], 'calc', this._t('charge'), { unit: '°', decimals: 1 }],
      ], { shade: this._hotWaterPeriods(), label: this._t('hot_water') })}</ha-card>`;
  }

  _renderEnergy(days) {
    const today = days[days.length - 1];
    const yesterday = days[days.length - 2];
    const cop = (d) => (d.in && d.out !== null ? d.out / d.in : null);
    const yearIn = this._num('year_in');
    const yearOut = this._num('year_out');
    const currency = this._config.currency || 'kr';
    const addSub = [];
    if (today.add !== null && today.in) addSub.push(this._t('of_el', { p: this._fmt((today.add / today.in) * 100) }));
    if (today.addCost !== null) addSub.push(`${this._fmt(today.addCost)} ${currency}`);

    const nice = (v) => {
      const step = 10 ** Math.floor(Math.log10(v));
      return [1, 2, 4, 5, 10].map((f) => f * step).find((n) => n >= v);
    };
    const maxIn = nice(Math.max(1, ...days.map((d) => d.in ?? 0)));
    const maxCop = nice(Math.max(1, ...days.map((d) => cop(d) ?? 0)));
    const axes = [0, 0.5, 1].map((f) => {
      const y = 90 - f * 76;
      return `<line class="gridline" x1="30" x2="276" y1="${y}" y2="${y}"/>
        <text class="sub" x="26" y="${y + 3}" text-anchor="end">${esc(this._fmt(maxIn * f, maxIn < 4 ? 1 : 0))}</text>
        <text class="sub coptext" x="280" y="${y + 3}">${esc(this._fmt(maxCop * f, maxCop < 4 ? 1 : 0))}</text>`;
    }).join('');
    const bars = days.map((d, i) => {
      const x = 34 + i * 35;
      const total = ((d.in ?? 0) / maxIn) * 76;
      const add = Math.min(total, ((d.add ?? 0) / maxIn) * 76);
      const day = new Date(d.start).toLocaleDateString(langOf(this._hass), { weekday: 'short' });
      return `<rect class="el" x="${x}" y="${90 - total + add}" width="22" height="${total - add}"/>
        <rect class="add" x="${x}" y="${90 - total}" width="22" height="${add}"/>
        <text class="sub" x="${x + 11}" y="106" text-anchor="middle">${esc(day)}</text>`;
    }).join('');
    const dots = days.map((d, i) => (cop(d) === null ? null : [45 + i * 35, 90 - (cop(d) / maxCop) * 76])).filter(Boolean);
    const line = dots.length ? `<path class="cop" d="M${dots.map((p) => p.join(' ')).join('L')}"/>
      ${dots.map(([x, y]) => `<circle class="copdot" cx="${x}" cy="${y}" r="3"/>`).join('')}` : '';

    const kwh = (v) => (v === null ? '—' : `${this._fmt(v, 1)} kWh`);
    this._charts.energy = {
      read: (at) => {
        const i = Math.min(days.length - 1, Math.max(0, Math.floor((at * 300 - 27.5) / 35)));
        const d = days[i];
        return {
          position: (45 + i * 35) / 300,
          lines: [
            new Date(d.start).toLocaleDateString(langOf(this._hass), { weekday: 'long', day: 'numeric', month: 'short' }),
            `${this._t('el')}: ${kwh(d.in)}`, `${this._t('additive')}: ${kwh(d.add)}`, `${this._t('heat')}: ${kwh(d.out)}`,
            `${this._t('cop')}: ${this._fmt(cop(d), 1)}`,
            `${this._t('cost')}: ${d.cost === null ? '—' : `${this._fmt(d.cost)} ${currency}`}`,
          ],
        };
      },
    };

    return `<ha-card class="energy"><div class="head"><span>${esc(this._t('energy'))}</span><span class="muted">${esc(this._t('days'))}</span></div>
      <div class="tiles">
        ${this._tile(this._t('cop_yesterday'), this._fmt(cop(yesterday), 1), yearIn && yearOut !== null ? this._t('cop_year', { v: this._fmt(yearOut / yearIn, 1) }) : '', 'year_out')}
        ${this._tile(this._t('add_today'), today.add === null ? '—' : `${this._fmt(today.add, 1)} kWh`, addSub.join(', '), 'add_heat')}
      </div>
      <div class="plot days" data-chart="energy"><svg viewBox="0 0 300 110" role="img" aria-label="${esc(this._t('energy'))}">${axes}${bars}${line}</svg>
        <div class="cursor" hidden></div><div class="tip" hidden></div></div>
      <div class="muted">${esc(this._t('legend'))}</div>${this._renderMonths()}
      <div class="muted">${esc(this._t('fan_excluded'))}</div></ha-card>`;
  }

  _renderHealth() {
    const rows = [];
    const filter = this._filterState();
    if (filter) {
      const status = filter.limit === null ? '' : `${this._t(filter.warn ? 'filter_check' : 'ok')}, `;
      const detail = [this._t('now', { v: `${this._fmt(filter.value, 1)} %` }),
        filter.week === null ? '' : this._t('avg7', { v: `${this._fmt(filter.week, 1)} %` })].filter(Boolean).join(', ');
      rows.push(this._row(this._t('filter'), `<span class="stack"><span class="${filter.warn ? 'bad' : ''}">${esc(status + this._fmt(filter.day, 1))} %</span>
        <span class="muted">${esc(detail)}</span></span>`, 'filter'));
    }
    const starts = this._num('starts');
    if (starts !== null) {
      const atMidnight = valueAt(this._history[this._ids.starts], startOfDay(Date.now()));
      const hours = this._num('oper_time');
      rows.push(this._row(this._t('starts'), `<span class="stack"><span>${esc(atMidnight === null ? this._fmt(starts) : this._t('today', { n: this._fmt(starts - atMidnight) }))}</span>
        <span class="muted">${hours !== null && starts ? esc(this._t('per_start', { h: this._fmt(hours / starts, 1) })) : ''}</span></span>`, 'starts'));
    }
    const log = this._history[this._ids.status];
    if (log?.length) {
      const count = this._defrostsToday();
      rows.push(this._row(this._t('defrosts'), esc(this._fmt(count)), 'status'));
    }
    const code = this._num('alarm_code');
    if (code !== null) rows.push(this._row(this._t('alarm_code'), esc(code === 183 ? `183 (${this._t('defrost')})` : String(code)), 'alarm_code'));
    if (this._num('oper_time') !== null) rows.push(this._row(this._t('oper_time'), esc(this._val('oper_time', 0, ' h')), 'oper_time'));
    const fw = this._state('firmware');
    if (fw) rows.push(this._row(this._t('firmware'), esc(this._t(fw.state === 'on' ? 'update' : 'current')), 'firmware'));
    return `<ha-card class="health"><div class="head">${esc(this._t('health'))}</div>${rows.join('')}</ha-card>`;
  }
}

const STYLE = `
  :host { display:block; container-type:inline-size; }
  .grid { display:grid; grid-template-columns:minmax(0,1fr); gap:var(--ha-view-sections-row-gap,8px); }
  .layout-standard { max-width:1200px; margin:0 auto; }
  .layout-column { max-width:600px; margin:0 auto; }
  @container (min-width:680px) { .grid:not(.layout-column) { grid-template-columns:repeat(2,minmax(0,1fr)); } }
  @container (min-width:1300px) { .layout-auto { grid-template-columns:repeat(3,minmax(0,1fr)) !important; grid-template-areas:'status status status' 'flow dm dm' 'flow supply supply' 'controls hw hw' 'energy copc health'; } }
  @container (min-width:900px) { .layout-wide { grid-template-columns:repeat(3,minmax(0,1fr)) !important; grid-template-areas:'status status status' 'flow dm dm' 'flow supply supply' 'controls hw hw' 'energy copc health'; } }
  ha-card { padding:12px 16px; min-width:0; }
  .wide { grid-column:1 / -1; }
  @container (min-width:1300px) { .grid.layout-auto > * { grid-area:var(--area); } }
  @container (min-width:900px) { .grid.layout-wide > * { grid-area:var(--area); } }
  .status { --area:status; } .flow { --area:flow; } .dmcard { --area:dm; } .supplycard { --area:supply; }
  .controls { --area:controls; } .energy { --area:energy; } .health { --area:health; } .hwcard { --area:hw; } .copcard { --area:copc; }
  @container (min-width:680px) { .copcard { grid-column:1 / -1; } }
  .flow { display:flex; flex-direction:column; } .flow svg { max-width:520px; margin:auto; }
  .hot, .row[role="button"] { cursor:pointer; }
  .hot rect { fill:transparent; } .hot:hover rect, .hot:focus-visible rect { fill:var(--divider-color); fill-opacity:.4; }
  .link { border:0; padding:0; min-height:44px; min-width:44px; }
  .chart { display:grid; grid-template-columns:auto minmax(0,1fr); gap:2px 8px; }
  .chart.dual { grid-template-columns:auto minmax(0,1fr) auto; }
  .subhead { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px; }
  .periods { display:flex; gap:4px; }
  .tools { display:flex; flex-wrap:wrap; justify-content:flex-end; gap:12px; margin-left:auto; }
  .defrost { fill:var(--primary-color); fill-opacity:.22; }
  .waterkey, .defrostkey { height:10px; border-radius:2px; }
  .waterkey { background:var(--secondary-text-color); opacity:.4; } .defrostkey { background:var(--primary-color); opacity:.5; }
  .key { display:inline-block; width:10px; height:3px; margin:0 4px; vertical-align:middle; }
  .dmkey { background:var(--primary-color); } .outkey { background:var(--success-color); }
  .gridline { stroke:var(--divider-color); stroke-width:1; }
  .outline { fill:none; stroke-width:2; stroke:var(--success-color); }
  svg text.coptext { fill:var(--success-color); }
  .yaxis { display:flex; flex-direction:column; justify-content:space-between; text-align:right; min-width:28px; }
  .yaxis.outaxis { text-align:left; color:var(--success-color); }
  .xaxis { grid-column:2; display:flex; justify-content:space-between; }
  .plot { position:relative; touch-action:pan-y; }
  .chart .plot svg { height:150px; }
  .chart path, .chart line { vector-effect:non-scaling-stroke; }
  .days { max-width:520px; margin:0 auto; }
  .cursor { position:absolute; top:0; bottom:0; width:1px; background:var(--secondary-text-color); pointer-events:none; }
  .tip { position:absolute; top:0; z-index:1; white-space:nowrap; pointer-events:none; font-size:12px; padding:4px 8px; border-radius:8px;
    background:var(--card-background-color); border:1px solid var(--divider-color); }
  [hidden] { display:none; }
  .head { display:flex; flex-wrap:wrap; justify-content:space-between; gap:8px; align-items:baseline; font-weight:500; margin-bottom:8px; }
  .muted { color:var(--secondary-text-color); font-size:12px; font-weight:400; }
  .big { font-size:22px; font-weight:500; line-height:1.3; }
  .good { color:var(--success-color); } .warn { color:var(--warning-color); } .bad { color:var(--error-color); }
  .tiles { display:grid; grid-template-columns:repeat(auto-fit,minmax(110px,1fr)); gap:8px; }
  button, select { font:inherit; color:var(--primary-text-color); background:none; cursor:pointer; }
  .tile { display:flex; flex-direction:column; align-items:flex-start; text-align:left; border:0; padding:0; min-height:44px; }
  .row { display:flex; justify-content:space-between; align-items:center; gap:8px; min-height:48px; border-top:1px solid var(--divider-color); }
  .right { display:flex; flex-wrap:wrap; justify-content:flex-end; align-items:center; gap:6px; }
  .stack { display:flex; flex-direction:column; align-items:flex-end; }
  .ctl, select { min-width:44px; min-height:44px; border:1px solid var(--divider-color); border-radius:8px; padding:0 10px; }
  select { background:var(--card-background-color); }
  .ctl.active { border-color:var(--primary-color); color:var(--primary-color); font-weight:500; }
  svg { width:100%; display:block; }
  svg text { fill:var(--primary-text-color); font-size:12px; }
  svg text.sub { fill:var(--secondary-text-color); font-size:11px; }
  .box rect { fill:none; stroke:var(--divider-color); stroke-width:1.5; }
  .warm, .cold, .dm, .actual, .calc, .cop { fill:none; stroke-width:2; }
  .warm { stroke:var(--error-color); }
  .cold, .actual { stroke:var(--info-color); }
  .dm { stroke:var(--primary-color); }
  .calc { stroke:var(--warning-color); stroke-dasharray:5 3; }
  .limit { stroke:var(--error-color); stroke-dasharray:4 3; }
  .shade { fill:var(--secondary-text-color); fill-opacity:.15; }
  .el { fill:var(--info-color); } .add { fill:var(--warning-color); }
  .cop { stroke:var(--success-color); } .copdot { fill:var(--success-color); }
  .empty { padding:24px 0; text-align:center; }
  .health-line { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:6px; margin:8px 0; }
  .summary { display:flex; flex-wrap:wrap; gap:6px; align-items:center; }
  .act-heating { --act:var(--warning-color); } .act-hotwater { --act:var(--error-color); }
  .act-defrost { --act:var(--info-color); } .act-cooling { --act:var(--primary-color); }
  .act-idle, .act-offline { --act:var(--secondary-text-color); } .act-other { --act:var(--success-color); }
  .banner { display:flex; align-items:center; gap:14px; min-height:64px; padding:10px 14px; border-radius:12px; cursor:pointer;
    border:1px solid var(--act); background:color-mix(in srgb, var(--act) 18%, transparent); }
  .banner ha-icon { --mdc-icon-size:36px; color:var(--act); flex:none; }
  .what { min-width:0; flex:1; }
  .name { font-size:22px; font-weight:500; line-height:1.3; }
  .detail { font-size:14px; }
  .chips { display:flex; flex-wrap:wrap; gap:6px; margin-top:4px; }
  .chips span { font-size:12px; border:1px solid var(--act); border-radius:10px; padding:1px 8px; }
  .when { display:flex; flex-direction:column; text-align:right; font-size:14px; white-space:nowrap; }
  @container (max-width:520px) {
    .banner { flex-wrap:wrap; column-gap:10px; row-gap:2px; }
    .banner ha-icon { --mdc-icon-size:28px; }
    .name { font-size:20px; }
    .what { flex-basis:calc(100% - 50px); }
    .when { flex-basis:100%; flex-direction:row; justify-content:flex-end; gap:8px; font-size:12px; }
  }
  .timeline { position:relative; height:10px; margin-top:8px; border-radius:5px; overflow:hidden; background:var(--divider-color); }
  .timeline span { position:absolute; top:0; bottom:0; background:var(--act); }
  .scale { display:flex; justify-content:space-between; align-items:flex-start; gap:8px; margin-top:2px; }
  .legend { display:flex; flex-wrap:wrap; justify-content:center; gap:10px; }
  .legend i { display:inline-block; width:10px; height:10px; border-radius:2px; margin-right:4px; background:var(--act); }
  .ctl.alert { border-color:var(--warning-color); color:var(--warning-color); text-align:left; }
  .copdot.latest { fill:var(--primary-color); }
`;

class NibeHeatpumpCardEditor extends HTMLElement {
  setConfig(config) {
    this._config = { ...config };
    this._update();
  }

  set hass(hass) {
    this._hass = hass;
    this._update();
  }

  _update() {
    if (!this._hass || !this._config) return;
    const lang = langOf(this._hass);
    if (!this._form) {
      this._form = document.createElement('ha-form');
      this._form.addEventListener('value-changed', (ev) => {
        ev.stopPropagation();
        const config = { ...this._config, ...ev.detail.value };
        for (const [k, v] of Object.entries(config)) if (v === '' || v === undefined) delete config[k];
        this._config = config;
        this.dispatchEvent(new CustomEvent('config-changed', { bubbles: true, composed: true, detail: { config } }));
      });
      this.appendChild(this._form);
    }
    const labels = { price_statistics_entity: 'ed_price_stats', layout: 'ed_layout', prefix: 'ed_prefix', price_entity: 'ed_price', price_addon: 'ed_addon', currency: 'ed_currency', filter_limit: 'ed_filter' };
    this._form.computeLabel = (s) => (labels[s.name] ? tr(lang, labels[s.name]) : s.name);
    this._form.hass = this._hass;
    this._form.data = this._config;
    if (!this._schema) {
      this._schema = [
        { name: 'layout', selector: { select: { mode: 'dropdown', options: ['auto', 'wide', 'standard', 'column'].map((v) => ({ value: v, label: tr(lang, `layout_${v}`) })) } } },
        { name: 'prefix', selector: { text: {} } },
        { name: 'price_entity', selector: { entity: { domain: 'sensor' } } },
        { name: 'price_statistics_entity', selector: { entity: { domain: 'sensor' } } },
        { name: 'price_addon', selector: { number: { mode: 'box', step: 0.01 } } },
        { name: 'currency', selector: { text: {} } },
        { name: 'filter_limit', selector: { number: { mode: 'box', step: 0.5 } } },
        {
          type: 'expandable', name: 'entities', title: tr(lang, 'ed_entities'),
          schema: Object.entries(ENTITIES).map(([name, [domain]]) => ({ name, selector: { entity: { domain } } })),
        },
      ];
      this._form.schema = this._schema;
    }
  }
}

customElements.define('nibe-heatpump-card', NibeHeatpumpCard);
customElements.define('nibe-heatpump-card-editor', NibeHeatpumpCardEditor);

window.customCards = window.customCards || [];
window.customCards.push({
  type: 'nibe-heatpump-card',
  name: 'Nibe Heat Pump Card',
  description: 'Status, controls, graphs, energy cost and health for a Nibe heat pump (myUplink).',
});

console.info(`%c NIBE-HEATPUMP-CARD %c ${CARD_VERSION} `, 'font-weight:bold', '');
