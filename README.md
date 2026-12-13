# Nibe Heat Pump Card

A Lovelace card for a Nibe heat pump exposed through the Home Assistant **myUplink** integration (developed against an F730).

![Card](screenshots/card.png)

*Full page layout in Home Assistant, shown in Swedish.*

## Features

**At a glance**
- A banner showing what the pump is doing right now (heating, hot water, defrosting, idle, no contact), since when, and a timeline of the last 6 hours
- A summary line that says everything is fine, or what to look at
- Alarms, connection, outdoor and hot water temperature, power, cost today, fan
- Flow schematic with supply, return, hot water tank and heat recovered from the exhaust air

![Activity banner and timeline](screenshots/banner.png)

**Controls**
- Heating offset, hot water comfort, temporary lux, increased ventilation, Smart Control

**Graphs** (6 h, 24 h or 7 days)
- Degree minutes with trend and outdoor temperature
- Supply line, actual vs. calculated
- Hot water tank (BT7/BT6)
- Hot water periods are shaded. Defrosting is shaded in the first two graphs for 6 h and 24 h, and can be turned off.
- Values on hover or touch

**Energy and health**
- Electricity, additive heater share, COP and cost for 7 days, plus this month and last month
- COP against outdoor temperature, one dot per day (up to 180 days), and yesterday compared with normal
- Filter watch based on air flow, compressor starts, defrosts today, alarm code, operating time, firmware

Tap any value for more info. English and Swedish, visual editor, selectable layout, follows your theme.

## Installation

HACS (custom repository):

1. HACS → three dots → Custom repositories.
2. Add `https://github.com/johro897/nibe-heatpump-card` with type **Dashboard**.
3. Install **Nibe Heat Pump Card**. For a beta, turn on beta versions for the repository and pick it under Redownload.

If you installed the file by hand before, remove the `/local/nibe-heatpump-card.js` resource first, otherwise two copies are loaded.

Manual:

1. Copy `nibe-heatpump-card.js` to `config/www/`.
2. Add the resource `/local/nibe-heatpump-card.js` as a JavaScript module under Settings → Dashboards → Resources.
3. Add the card to a view. A panel view gives it the full width (this step applies to HACS too):

```yaml
title: Värmepump
type: panel
cards:
  - type: custom:nibe-heatpump-card
    price_entity: sensor.your_electricity_price
```

## Options

| Option | Default | Description |
|---|---|---|
| `layout` | `auto` | `auto` follows the width (one, two or three columns), `wide` is the full-page layout, `standard` two columns, `column` one column. |
| `prefix` | detected | Entity prefix, for example `f730_cu_3x400v`. Detected from the `*_degree_minutes` sensor. |
| `price_entity` | – | Electricity price per kWh. Without it no cost is shown. Units starting with `öre` are converted. |
| `price_statistics_entity` | `price_entity` | Price sensor used for monthly cost, if `price_entity` has no long-term statistics. |
| `price_addon` | `0` | Grid fee and tax added per kWh, in the main currency unit. |
| `currency` | `kr` | Text after costs. |
| `filter_limit` | – | Warn when the 24 h average of "decrease from reference value" reaches this percentage. |
| `entities` | – | Override single entities, for example `entities: { supply: sensor.my_supply }`. |

## Notes

- The pump reports roughly every five minutes, so the times in the banner are approximate and a short defrost can be missed.
- Electricity is the "used" sensors **plus** the additive heater sensors.
- The 7 day energy, COP and cost come from the pump's `*_past_hour` sensors and the recorder history. COP vs. outdoor temperature uses long-term statistics of the `*_current_hour` sensors. Days older than your recorder retention are empty, and only completed hours are counted.
- The defrost button is not remembered; shading is on again after a reload.
- A 7 day graph needs at least 7 days of recorder history.
- COP vs. outdoor temperature also needs long-term statistics on the outdoor sensor.
- Curves are averaged for readability; the hover shows the recorded value.
- The additive heater power is the pump's fixed step, so it can be slightly higher than the total electric power.
- The exhaust fan is not part of the pump's energy sensors, so it is not included in electricity or cost.
- Monthly cost multiplies hourly statistics of energy and price (the hour's mean, or its last value if the sensor has no mean); expect a few percent of error.
- The summary warns for: no data from the pump, alarm, filter over `filter_limit`, hot water under 40°, COP 15 % or more below normal (needs 5 comparable days), new firmware.
- COP is for the whole system: produced heat (which includes the additive heater) divided by all electricity.
- "Nibe: 1 year" comes from the pump's own yearly counters. Which period they cover is unknown, so do not compare them directly with the daily figures.
- myUplink is a cloud service, so changes can take a few minutes to show.
- Operating mode and maximum additive power are shown but cannot be changed from the card.

## Troubleshooting

- **"No Nibe entities found"**: set `prefix` in the editor.
- **A value shows `—`**: the entity is disabled or unavailable. Enable it in the myUplink integration or override it under `entities`.

## Changelog

### 0.2.4
- A clear activity banner at the top, with a 6 hour timeline.

### 0.2.3
- Monthly cost is now shown with price sensors that only store the last value in long-term statistics (`state_class: total`, for example Nord Pool).
- Daily cost uses the average of each hour's prices instead of one of them.
- The energy card says that the exhaust fan is not included.
- The additive heater power is only shown while the heater is active, and is labelled as a step. The pump's sensor keeps its last value after the heater has switched off.

### 0.2.1
- Defrosting is shaded in the degree minute and supply line graphs (6 h and 24 h), with a button to turn it off.

### 0.2.0
First release.
- Status summary, flow schematic with clickable values, and controls.
- Graphs for 6 h, 24 h or 7 days: degree minutes with outdoor temperature, supply line, hot water.
- Electricity, additive heater share, COP and cost for 7 days and by month.
- COP against outdoor temperature, compared with what is normal.
- Pump health: filter, compressor starts, defrosts, alarm code.
- English and Swedish, visual editor, selectable layout.
