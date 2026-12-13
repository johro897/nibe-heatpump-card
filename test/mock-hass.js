/* Fake hass with invented history, shared by the test page and the screenshot demo. */
const P = 'f730_cu_3x400v';
const T = `tvattstugan_${P}`;
const H = 3600e3;

function mockHass({ language = 'sv' } = {}) {
  const states = {};
  const add = (id, state, attributes = {}) => {
    states[id] = { entity_id: id, state: String(state), attributes, last_updated: '1' };
  };
  const s = (suffix, v, a) => add(`sensor.${P}_${suffix}`, v, a);
  const t = (suffix, v, a) => add(`sensor.${T}_${suffix}`, v, a);
  s('status', 'Heating'); t('priority', 'Heating'); s('current_compressor_frequency', 89);
  s('degree_minutes', -684); s('int_elec_add_heat', 'Active'); t('power_internal_add_heat', 0.5);
  t('el_current_power_consumption', 1.88); s('heating_medium_pump_speed_gp1', 68);
  s('current_outd_temp_bt1', -1.8); s('supply_line_bt2', 37.1); s('calculated_supply_climate_system_1', 35.1);
  s('return_line_bt3', 31.5); s('exhaust_air_bt20', 23.3); s('extract_air_bt21', -12.6);
  s('hot_water_top_bt7', 48.6); s('hot_water_charging_bt6', 47.6); s('hot_water_amount', 23);
  s('exhaust_air_fan_speed', 53); s('value_air_velocity_sensor_bs1', 101); s('decrease_from_reference_value', -4.5);
  s('compressor_starter', 9475); s('oper_time', 18251); t('1_years_consumption', 4062); t('1_years_production', 15160);
  add(`binary_sensor.${P}_larm`, 'off'); t('alarms', 0); add(`binary_sensor.${P}_uppkoppling`, 'on');
  add(`update.${P}_firmware`, 'off');
  add(`number.${P}_heating_offset_climate_system_1`, 0, { min: -10, max: 10 });
  add(`select.${P}_comfort_mode`, 'Economy', { options: ['Economy', 'Normal', 'Luxury'] });
  add(`select.${P}_temporary_lux`, 'Off', { options: ['Off', 'One time increase', '3 hours'] });
  add(`switch.${P}_increased_ventilation`, 'off'); add(`switch.${P}_smart_control`, 'on');
  add(`select.${P}_op_mode`, 'Auto'); add(`select.${P}_set_max_electrical_add`, '4.0 kW');
  for (const kind of ['used_heating', 'produced_heating', 'used_by_additional_heater_for_heating']) {
    t(`el_energy_${kind}_past_hour`, 1, { unit_of_measurement: 'kWh' });
    t(`el_energy_${kind}_current_hour`, 0.2, { unit_of_measurement: 'kWh' });
  }
  add('sensor.test_price', 1.1, { unit_of_measurement: 'SEK/kWh' });

  const calls = [];
  const history = (id, start, end) => {
    const rows = [];
    const step = id.endsWith('_past_hour') || id === 'sensor.test_price' ? H : H / 2;
    for (let time = Math.floor(start / step) * step, i = 0; time <= end; time += step, i++) {
      const hour = new Date(time).getHours();
      const age = (end - time) / H;
      let v;
      if (id.includes('additional')) v = hour < 6 ? 0.3 : 0.1;
      else if (id.includes('produced')) v = 5 + Math.sin(time / H / 30);
      else if (id.includes('used')) v = 1.5 + 0.3 * Math.sin(time / H / 17);
      else if (id === 'sensor.test_price') v = 1 + 0.4 * Math.sin(hour / 4);
      else if (id.endsWith('degree_minutes')) v = Math.round(age < 6 ? -684 - age * 30 : -860 + (age - 6) * 25);
      else if (id.endsWith('supply_line_bt2')) v = age > 17 && age < 19 ? 52 : 36 + Math.sin(time / H) * 1.5;
      else if (id.endsWith('calculated_supply_climate_system_1')) v = 35 + Math.sin(time / H / 8);
      else if (id.endsWith('outd_temp_bt1')) v = -3 + 3 * Math.sin(time / H / 4);
      else if (id.endsWith('top_bt7')) v = age > 17 && age < 19 ? 46 + (19 - age) * 3 : 48 + Math.sin(time / H / 3);
      else if (id.endsWith('charging_bt6')) v = age > 17 && age < 19 ? 40 + (19 - age) * 6 : 46 + Math.sin(time / H / 3) * 2;
      else if (id === `sensor.${P}_status`) v = hour % 2 && new Date(time).getMinutes() === 0 ? 'Defrosting' : 'Heating';
      else if (id.endsWith('priority')) v = age > 17 && age < 19 ? 'Hot water' : 'Heating';
      else if (id.endsWith('compressor_starter')) v = 9475 - Math.floor(age / 4);
      else v = -4.5;
      rows.push({ s: String(v), lu: time / 1000 });
    }
    return rows;
  };

  return {
    states,
    language,
    calls,
    callService: async (domain, service, data) => calls.push({ domain, service, data }),
    callWS: async (msg) => {
      if (msg.type === 'recorder/statistics_during_period' && msg.period === 'hour') {
        return Object.fromEntries(msg.statistic_ids.map((id) => {
          const rows = [];
          for (let time = Date.parse(msg.start_time); time < Date.parse(msg.end_time) - H; time += H) {
            rows.push(id === 'sensor.test_price' ? { start: time, state: 1 }
              : { start: time, change: id.includes('additional') ? 0.2 : id.includes('produced') ? 3 : 1 });
          }
          return [id, rows];
        }));
      }
      if (msg.type === 'recorder/statistics_during_period') {
        return Object.fromEntries(msg.statistic_ids.map((id) => [id, Array.from({ length: 40 }, (_, i) => {
          const temp = -10 + ((i * 7) % 20);
          const start = Date.parse(msg.end_time) - (i + 1) * 24 * H + H;
          if (id.endsWith('outd_temp_bt1')) return { start, mean: temp };
          const change = id.includes('additional') ? 4 : id.includes('produced') ? 40 * (3.4 + temp * 0.06) : 36;
          return { start, change };
        })]));
      }
      return Object.fromEntries(msg.entity_ids.map((id) =>
        [id, history(id, Date.parse(msg.start_time), Date.parse(msg.end_time))]));
    },
  };
}

/* Stand-in for HA's icons outside HA. */
if (!customElements.get('ha-icon')) {
  const glyphs = { 'home-thermometer': '⌂', 'water-boiler': '♨', 'snowflake-melt': '❄', snowflake: '❄', sleep: 'z', 'cloud-off-outline': '!', 'heat-pump': '○' };
  customElements.define('ha-icon', class extends HTMLElement {
    connectedCallback() {
      this.textContent = glyphs[(this.getAttribute('icon') || '').replace('mdi:', '')] || '';
      this.style.cssText = 'font-size:30px;line-height:36px;width:36px;text-align:center';
    }
  });
}

/* HA's ha-card is not available outside HA. */
if (!customElements.get('ha-card')) {
  const style = document.createElement('style');
  style.textContent = `:root { --primary-text-color:#e1e1e1; --secondary-text-color:#9b9b9b; --card-background-color:#1c1c1c;
    --divider-color:#3a3a3a; --primary-color:#03a9f4; --info-color:#4393e6; --success-color:#4caf50; --warning-color:#ffa600; --error-color:#db4437; }
    body { margin:0; padding:12px; background:#111; color:var(--primary-text-color); font-family:Roboto,Segoe UI,sans-serif; }`;
  document.head.appendChild(style);
  customElements.define('ha-card', class extends HTMLElement {
    connectedCallback() {
      this.style.cssText = 'display:block;background:var(--card-background-color);border-radius:12px';
    }
  });
}
