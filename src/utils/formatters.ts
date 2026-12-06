import type { AppSettings, WeatherStation } from '../types/weather';

export function formatTemp(celsius: number, settings: AppSettings): string {
  if (settings.tempUnit === 'F') {
    const f = (celsius * 9) / 5 + 32;
    return `${f.toFixed(1)} °F`;
  }
  return `${celsius.toFixed(1)} °C`;
}

export function formatTempDelta(deltaC: number, settings: AppSettings): string {
  if (settings.tempUnit === 'F') {
    const deltaF = (deltaC * 9) / 5;
    return `${deltaF >= 0 ? '+' : ''}${deltaF.toFixed(2)} °F`;
  }
  return `${deltaC >= 0 ? '+' : ''}${deltaC.toFixed(2)} °C`;
}

export function formatRain(mm: number, settings: AppSettings): string {
  if (settings.rainUnit === 'in') {
    const inches = mm / 25.4;
    return `${inches.toFixed(2)} in`;
  }
  return `${mm.toFixed(1)} mm`;
}

export function downloadStationCsv(station: WeatherStation) {
  const headers = [
    'StationCode',
    'StationName',
    'State',
    'Region',
    'YearMonth',
    'Rainfall_mm',
    'BaselineRain_mm',
    'MeanTemp_C',
    'MaxTemp_C',
    'MinTemp_C',
    'BaselineTemp_C',
    'Humidity_pct',
    'Wind_kmh',
    'API_Index',
    'RainyDays',
  ];

  const rows = station.monthlyStats.map((m) =>
    [
      station.code,
      `"${station.name}"`,
      `"${station.state}"`,
      `"${station.region}"`,
      m.ym,
      m.rainfallMm,
      m.baselineRainMm,
      m.meanTempC,
      m.maxTempC,
      m.minTempC,
      m.baselineTempC,
      m.humidityPct,
      m.windKmh,
      m.apiIndex,
      m.rainyDays,
    ].join(',')
  );

  const csvContent = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `MyWeatherTrends_${station.code}_2021_2026.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadAllStationsCsv(stations: WeatherStation[]) {
  const headers = [
    'StationCode',
    'StationName',
    'State',
    'Region',
    'Lat',
    'Lon',
    'Nov2026_Rainfall_mm',
    'Nov2026_MeanTemp_C',
    'Nov2026_MaxTemp_C',
    'Nov2026_Humidity_pct',
    'Nov2026_Wind_kmh',
    'Nov2026_API',
    'Slope_C_per_decade',
  ];

  const rows = stations.map((s) =>
    [
      s.code,
      `"${s.name}"`,
      `"${s.state}"`,
      `"${s.region}"`,
      s.lat,
      s.lon,
      s.nov2026RainfallMm,
      s.nov2026MeanTempC,
      s.nov2026MaxTempC,
      s.nov2026HumidityPct,
      s.nov2026WindKmh,
      s.nov2026Api,
      s.slopePerDecadeC,
    ].join(',')
  );

  const csvContent = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'MyWeatherTrends_Malaysia_12_Stations_Summary.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
