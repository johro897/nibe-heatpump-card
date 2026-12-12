# Nibe Heat Pump Card

A Lovelace card for a Nibe heat pump exposed through the Home Assistant **myUplink** integration (developed against an F730).

![Card](screenshots/card.png)

*Screenshot with made-up demo data.*

## Features

- A summary line that says everything is fine, or what to look at
- Cost this month and last month, with the additive heater share
- Yesterday's COP compared with what is normal at that outdoor temperature
- Status: current activity, compressor frequency, alarms, connection, outdoor and hot water temperature, power, cost today, fan
- Flow schematic with supply, return, hot water tank and heat recovered from the exhaust air
- Controls: heating offset, hot water comfort, temporary lux, increased ventilation, Smart Control
- Smoothed graphs for 6 h, 24 h or 7 days: degree minutes with trend and outdoor temperature, supply line actual vs. calculated, hot water tank (BT7/BT6)
- COP against outdoor temperature, one dot per day, from long-term statistics (up to 180 days)
- Energy (7 days): electricity, additive heater share, COP and cost
- Health: filter watch based on air flow, compressor starts, alarm code (183 shown as defrost), operating time, firmware
- Values in the graphs on hover or touch, and tap any value for more info
- Full-page layout for a panel view, selectable in the editor
- English and Swedish, visual editor, follows your theme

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

- Electricity is the "used" sensors **plus** the additive heater sensors.
- The 7 day energy, COP and cost come from the pump's `*_past_hour` sensors and the recorder history. COP vs. outdoor temperature uses long-term statistics of the `*_current_hour` sensors. Days older than your recorder retention are empty, and only completed hours are counted.
- A 7 day graph needs at least 7 days of recorder history.
- COP vs. outdoor temperature also needs long-term statistics on the outdoor sensor.
- Curves are averaged for readability; the hover shows the recorded value.
- Monthly cost multiplies hourly statistics of energy and price; expect a few percent of error.
- The summary warns for: no data from the pump, alarm, filter over `filter_limit`, hot water under 40°, COP 15 % or more below normal (needs 5 comparable days), new firmware.
- COP is for the whole system: produced heat (which includes the additive heater) divided by all electricity.
- "Nibe: 1 year" comes from the pump's own yearly counters. Which period they cover is unknown, so do not compare them directly with the daily figures.
- myUplink is a cloud service, so changes can take a few minutes to show.
- Operating mode and maximum additive power are shown but cannot be changed from the card.

## Troubleshooting

- **"No Nibe entities found"**: set `prefix` in the editor.
- **A value shows `—`**: the entity is disabled or unavailable. Enable it in the myUplink integration or override it under `entities`.

## Changelog

### 0.1.6
- Summary line, monthly cost and COP compared with normal.

### 0.1.5
- The yearly COP is labelled as the pump's own figure.

### 0.1.4
- The additive heater is added to electricity, cost and COP.
- COP vs. outdoor temperature uses the current hour sensors.
- Defrosting is shown, with a count of defrosts today.
- Extra hot water options are translated.

### 0.1.3
- COP vs. outdoor temperature works when some hourly sensors have no statistics.
- The filter warning uses a 24 h average.

### 0.1.2
- Period selection, outdoor temperature and hot water graph.
- COP vs. outdoor temperature, value axes on the energy chart, smoothed curves.

### 0.1.1
- Full-page layout and a layout option.
- Calculated supply temperature in the schematic, clickable values.
- Values on hover in the graphs.

### 0.1.0
- First version.
