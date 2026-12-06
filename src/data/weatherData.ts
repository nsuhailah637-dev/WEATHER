import type {
  AlertRule,
  MonthlyObservation,
  RegionName,
  WeatherAlert,
  WeatherAnomaly,
  WeatherStation,
} from '../types/weather';

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

interface StationSeed {
  code: string;
  name: string;
  state: string;
  region: RegionName;
  lat: number;
  lon: number;
  elevationM: number;
  svgX: number;
  svgY: number;
  baseTemp: number;
  baseRain: number;
  slopePerDecadeC: number;
  rSquared: number;
  nov2026RainfallMm: number;
  nov2026MeanTempC: number;
  nov2026MaxTempC: number;
  nov2026HumidityPct: number;
  nov2026WindKmh: number;
  nov2026Api: number;
  nov2026RainyDays: number;
  cachedInsightEn: string;
  cachedInsightBm: string;
}

const STATION_SEEDS: StationSeed[] = [
  {
    code: 'WMKK',
    name: 'KLIA Sepang',
    state: 'Selangor',
    region: 'West Coast',
    lat: 2.7456,
    lon: 101.7099,
    elevationM: 21,
    svgX: 82,
    svgY: 122,
    baseTemp: 27.3,
    baseRain: 195,
    slopePerDecadeC: 0.3,
    rSquared: 0.84,
    nov2026RainfallMm: 294.5,
    nov2026MeanTempC: 27.6,
    nov2026MaxTempC: 34.1,
    nov2026HumidityPct: 84.8,
    nov2026WindKmh: 11.4,
    nov2026Api: 54,
    nov2026RainyDays: 19,
    cachedInsightEn:
      'Across 2021 to 2026, KLIA Sepang (WMKK) shows a steady warming trajectory of +0.03 °C per year (+0.30 °C per decade), with mean temperatures rising from 27.3 °C in 2021 to 27.6 °C in 2026. Rainfall remains strongly bimodal, peaking during the April and October–November inter-monsoon transitions and the Northeast Monsoon onset. Notable anomalies include the extreme 190 mm rainfall event on 18 December 2021 and an August 2023 haze episode (API 165).',
    cachedInsightBm:
      'Sepanjang 2021 hingga 2026, KLIA Sepang (WMKK) menunjukkan trend pemanasan stabil sebanyak +0.03 °C setahun (+0.30 °C sedekad), dengan suhu purata meningkat daripada 27.3 °C pada 2021 kepada 27.6 °C pada 2026. Hujan kekal dwimodus dengan puncak pada peralihan monsun April serta Oktober–November dan permulaan Monsun Timur Laut. Anomali ketara termasuk hujan ekstrem 190 mm pada 18 Disember 2021 dan episod jerebu Ogos 2023 (IPU 165).',
  },
  {
    code: 'WMKC',
    name: 'Kota Bharu',
    state: 'Kelantan',
    region: 'East Coast',
    lat: 6.1669,
    lon: 102.293,
    elevationM: 5,
    svgX: 84,
    svgY: 48,
    baseTemp: 27.1,
    baseRain: 235,
    slopePerDecadeC: 0.27,
    rSquared: 0.79,
    nov2026RainfallMm: 412.8,
    nov2026MeanTempC: 26.8,
    nov2026MaxTempC: 32.4,
    nov2026HumidityPct: 88.6,
    nov2026WindKmh: 16.8,
    nov2026Api: 38,
    nov2026RainyDays: 23,
    cachedInsightEn:
      'Kota Bharu (WMKC) exhibits pronounced Northeast Monsoon amplification between November and January, averaging 412.8 mm in November 2026. Temperature climbed +0.27 °C/decade over the 2021–2026 baseline despite heavy cloud cover during monsoon months. A severe December 2025 surge reached 164 mm in 24 hours (z = +4.6σ), underscoring heightened coastal flood exposure.',
    cachedInsightBm:
      'Kota Bharu (WMKC) menunjukkan penguatan ketara Monsun Timur Laut antara November dan Januari dengan purata 412.8 mm pada November 2026. Suhu meningkat +0.27 °C/dekad berbanding garis dasar 2021–2026 walaupun liputan awan tebal semasa musim monsun. Lembangan hujan Disember 2025 mencecah 164 mm dalam 24 jam (z = +4.6σ), menandakan risiko banjir pantai yang tinggi.',
  },
  {
    code: 'WBGG',
    name: 'Kuching',
    state: 'Sarawak',
    region: 'Borneo',
    lat: 1.4847,
    lon: 110.3472,
    elevationM: 27,
    svgX: 215,
    svgY: 160,
    baseTemp: 26.7,
    baseRain: 315,
    slopePerDecadeC: 0.24,
    rSquared: 0.76,
    nov2026RainfallMm: 389.2,
    nov2026MeanTempC: 26.9,
    nov2026MaxTempC: 32.8,
    nov2026HumidityPct: 87.9,
    nov2026WindKmh: 9.6,
    nov2026Api: 42,
    nov2026RainyDays: 22,
    cachedInsightEn:
      'Kuching (WBGG) maintains Malaysia’s highest annual precipitation consistency, peaking at 389.2 mm in November 2026 under Landas (NE Monsoon) moisture inflow. Mean temperatures trended upward at +0.24 °C/decade. Dry-season transboundary smoke lifted API readings to 158 during September 2023 (z = +2.9σ).',
    cachedInsightBm:
      'Kuching (WBGG) mengekalkan taburan hujan tahunan paling konsisten di Malaysia dengan puncak 389.2 mm pada November 2026 di bawah aliran lembapan Landas (Monsun Timur Laut). Suhu purata meningkat +0.24 °C/dekad. Asap rentas sempadan pada musim kering menaikkan bacaan IPU kepada 158 pada September 2023 (z = +2.9σ).',
  },
  {
    code: 'WMKD',
    name: 'Kuantan',
    state: 'Pahang',
    region: 'East Coast',
    lat: 3.7754,
    lon: 103.2091,
    elevationM: 18,
    svgX: 106,
    svgY: 100,
    baseTemp: 26.9,
    baseRain: 245,
    slopePerDecadeC: 0.28,
    rSquared: 0.81,
    nov2026RainfallMm: 356.0,
    nov2026MeanTempC: 27.1,
    nov2026MaxTempC: 33.0,
    nov2026HumidityPct: 87.1,
    nov2026WindKmh: 15.2,
    nov2026Api: 41,
    nov2026RainyDays: 21,
    cachedInsightEn:
      'Kuantan (WMKD) shows strong winter monsoon skewness with November 2026 totals reaching 356.0 mm and a 140 mm single-day cloudburst anomaly (z = +2.8σ). Baseline temperatures rose +0.28 °C/decade across 2021–2026, mirroring South China Sea sea-surface warming.',
    cachedInsightBm:
      'Kuantan (WMKD) menunjukkan kecondongan monsun musim sejuk yang kuat dengan jumlah November 2026 mencecah 356.0 mm dan anomali hujan lebat harian 140 mm (z = +2.8σ). Suhu garis dasar meningkat +0.28 °C/dekad sepanjang 2021–2026 selari dengan pemanasan Laut China Selatan.',
  },
  {
    code: 'WMKN',
    name: 'Kuala Terengganu',
    state: 'Terengganu',
    region: 'East Coast',
    lat: 5.3826,
    lon: 103.1034,
    elevationM: 6,
    svgX: 96,
    svgY: 70,
    baseTemp: 27.0,
    baseRain: 228,
    slopePerDecadeC: 0.26,
    rSquared: 0.77,
    nov2026RainfallMm: 318.4,
    nov2026MeanTempC: 27.0,
    nov2026MaxTempC: 32.6,
    nov2026HumidityPct: 86.5,
    nov2026WindKmh: 16.1,
    nov2026Api: 39,
    nov2026RainyDays: 20,
    cachedInsightEn:
      'Kuala Terengganu (WMKN) recorded 318.4 mm rainfall in November 2026 alongside sustained coastal wind speeds of 16.1 km/h. Multi-year warming stands at +0.26 °C/decade with minimal dry-season rainfall extremes.',
    cachedInsightBm:
      'Kuala Terengganu (WMKN) merekodkan hujan 318.4 mm pada November 2026 bersama kelajuan angin pantai berterusan 16.1 km/j. Pemanasan pelbagai tahun ialah +0.26 °C/dekad dengan ekstrem hujan musim kering yang minimum.',
  },
  {
    code: 'WMKA',
    name: 'Alor Setar',
    state: 'Kedah',
    region: 'North',
    lat: 6.1897,
    lon: 100.3982,
    elevationM: 5,
    svgX: 54,
    svgY: 44,
    baseTemp: 27.9,
    baseRain: 168,
    slopePerDecadeC: 0.34,
    rSquared: 0.86,
    nov2026RainfallMm: 184.2,
    nov2026MeanTempC: 28.4,
    nov2026MaxTempC: 36.8,
    nov2026HumidityPct: 79.8,
    nov2026WindKmh: 10.2,
    nov2026Api: 59,
    nov2026RainyDays: 14,
    cachedInsightEn:
      'Alor Setar (WMKA) leads northern Peninsular Malaysia in thermal intensity, averaging +0.34 °C/decade warming and reaching 36.8 °C peak daytime temperature in Nov 2026. During the April 2024 El Niño peak, maxima hit 38.4 °C (z = +3.3σ).',
    cachedInsightBm:
      'Alor Setar (WMKA) mendahului utara Semenanjung dalam keamatan terma dengan pemanasan +0.34 °C/dekad dan suhu maksimum siang 36.8 °C pada Nov 2026. Semasa puncak El Niño April 2024, suhu maksimum mencecah 38.4 °C (z = +3.3σ).',
  },
  {
    code: 'WMKP',
    name: 'Bayan Lepas',
    state: 'Penang',
    region: 'North',
    lat: 5.2971,
    lon: 100.2769,
    elevationM: 3,
    svgX: 52,
    svgY: 64,
    baseTemp: 27.7,
    baseRain: 192,
    slopePerDecadeC: 0.31,
    rSquared: 0.82,
    nov2026RainfallMm: 221.6,
    nov2026MeanTempC: 27.9,
    nov2026MaxTempC: 33.9,
    nov2026HumidityPct: 82.4,
    nov2026WindKmh: 12.1,
    nov2026Api: 52,
    nov2026RainyDays: 17,
    cachedInsightEn:
      'Bayan Lepas (WMKP) follows a distinct double-peak inter-monsoon precipitation pattern with 221.6 mm in Nov 2026. Urban coastal warming averages +0.31 °C/decade across the 2021–2026 series.',
    cachedInsightBm:
      'Bayan Lepas (WMKP) mengikuti corak hujan dwipuncak peralihan monsun dengan 221.6 mm pada Nov 2026. Pemanasan pantai bandar mencatat purata +0.31 °C/dekad merentasi siri 2021–2026.',
  },
  {
    code: 'WMKI',
    name: 'Ipoh',
    state: 'Perak',
    region: 'West Coast',
    lat: 4.568,
    lon: 101.0922,
    elevationM: 40,
    svgX: 66,
    svgY: 78,
    baseTemp: 27.5,
    baseRain: 204,
    slopePerDecadeC: 0.29,
    rSquared: 0.8,
    nov2026RainfallMm: 238.9,
    nov2026MeanTempC: 27.8,
    nov2026MaxTempC: 34.9,
    nov2026HumidityPct: 83.7,
    nov2026WindKmh: 8.4,
    nov2026Api: 50,
    nov2026RainyDays: 18,
    cachedInsightEn:
      'Ipoh (WMKI) sits in the Kinta Valley convective basin, producing reliable afternoon thunderstorm maxima (238.9 mm in Nov 2026) and warm afternoon peaks up to 34.9 °C.',
    cachedInsightBm:
      'Ipoh (WMKI) terletak di lembangan perolakan Lembah Kinta yang menghasilkan hujan ribut petir petang yang konsisten (238.9 mm pada Nov 2026) serta puncak suhu petang sehingga 34.9 °C.',
  },
  {
    code: 'WMSA',
    name: 'Subang',
    state: 'Selangor',
    region: 'West Coast',
    lat: 3.1306,
    lon: 101.5493,
    elevationM: 27,
    svgX: 78,
    svgY: 112,
    baseTemp: 27.6,
    baseRain: 210,
    slopePerDecadeC: 0.33,
    rSquared: 0.85,
    nov2026RainfallMm: 264.0,
    nov2026MeanTempC: 28.0,
    nov2026MaxTempC: 35.4,
    nov2026HumidityPct: 83.2,
    nov2026WindKmh: 9.8,
    nov2026Api: 61,
    nov2026RainyDays: 18,
    cachedInsightEn:
      'Subang (WMSA) reflects Klang Valley urban heat island amplification (+0.33 °C/decade, R²=0.85), hitting 35.4 °C max in Nov 2026 alongside intense convective rainfall events like the Dec 2021 flood surge (178.4 mm).',
    cachedInsightBm:
      'Subang (WMSA) mencerminkan penguatan pulau haba bandar Lembah Klang (+0.33 °C/dekad, R²=0.85), mencecah 35.4 °C maksimum pada Nov 2026 di samping episod hujan perolakan lebat seperti banjir Dis 2021 (178.4 mm).',
  },
  {
    code: 'WMKM',
    name: 'Melaka',
    state: 'Melaka',
    region: 'West Coast',
    lat: 2.2634,
    lon: 102.2516,
    elevationM: 11,
    svgX: 92,
    svgY: 138,
    baseTemp: 27.5,
    baseRain: 176,
    slopePerDecadeC: 0.29,
    rSquared: 0.81,
    nov2026RainfallMm: 196.4,
    nov2026MeanTempC: 27.7,
    nov2026MaxTempC: 34.5,
    nov2026HumidityPct: 82.9,
    nov2026WindKmh: 11.7,
    nov2026Api: 53,
    nov2026RainyDays: 16,
    cachedInsightEn:
      'Melaka (WMKM) along the Strait of Malacca exhibits moderate rainfall (196.4 mm in Nov 2026) and warm afternoon maxima (34.5 °C) driven by Sumatra squall lines during SW Monsoon months.',
    cachedInsightBm:
      'Melaka (WMKM) di sepanjang Selat Melaka menunjukkan hujan sederhana (196.4 mm pada Nov 2026) dan suhu maksimum petang yang hangat (34.5 °C) dipacu oleh garis badai Sumatera semasa Monsun Barat Daya.',
  },
  {
    code: 'WMKJ',
    name: 'Senai Johor Bahru',
    state: 'Johor',
    region: 'South',
    lat: 1.6413,
    lon: 103.6696,
    elevationM: 41,
    svgX: 114,
    svgY: 162,
    baseTemp: 27.4,
    baseRain: 202,
    slopePerDecadeC: 0.31,
    rSquared: 0.83,
    nov2026RainfallMm: 214.8,
    nov2026MeanTempC: 27.9,
    nov2026MaxTempC: 35.9,
    nov2026HumidityPct: 84.1,
    nov2026WindKmh: 10.9,
    nov2026Api: 56,
    nov2026RainyDays: 17,
    cachedInsightEn:
      'Senai Johor Bahru (WMKJ) recorded 35.9 °C max temperature and 214.8 mm rainfall in Nov 2026, experiencing both southern peninsula NE Monsoon surges and warm urban corridor afternoon peaks.',
    cachedInsightBm:
      'Senai Johor Bahru (WMKJ) merekodkan suhu maksimum 35.9 °C dan hujan 214.8 mm pada Nov 2026, mengalami kedua-dua luruan Monsun Timur Laut selatan semenanjung dan puncak suhu petang koridor bandar.',
  },
  {
    code: 'WBKK',
    name: 'Kota Kinabalu',
    state: 'Sabah',
    region: 'Borneo',
    lat: 5.9372,
    lon: 116.0512,
    elevationM: 3,
    svgX: 312,
    svgY: 84,
    baseTemp: 27.2,
    baseRain: 218,
    slopePerDecadeC: 0.25,
    rSquared: 0.78,
    nov2026RainfallMm: 226.4,
    nov2026MeanTempC: 27.4,
    nov2026MaxTempC: 33.4,
    nov2026HumidityPct: 85.4,
    nov2026WindKmh: 13.6,
    nov2026Api: 36,
    nov2026RainyDays: 18,
    cachedInsightEn:
      'Kota Kinabalu (WBKK) receives strong SW–inter-monsoon coastal convergence from May to November (226.4 mm in Nov 2026) and maintains clean maritime air quality (API 36) with +0.25 °C/decade warming.',
    cachedInsightBm:
      'Kota Kinabalu (WBKK) menerima penumpuan pantai Barat Daya hingga peralihan monsun dari Mei hingga November (226.4 mm pada Nov 2026) serta mengekalkan kualiti udara maritim yang bersih (IPU 36) dengan pemanasan +0.25 °C/dekad.',
  },
];

function buildMonthlyStats(seed: StationSeed, idx: number): MonthlyObservation[] {
  const rows: MonthlyObservation[] = [];
  const eastCoastOrBorneo =
    seed.region === 'East Coast' || seed.region === 'Borneo';

  for (let year = 2021; year <= 2026; year++) {
    const maxMonth = year === 2026 ? 11 : 12;
    for (let month = 1; month <= maxMonth; month++) {
      const ym = `${year}-${String(month).padStart(2, '0')}`;
      const label = `${MONTH_NAMES[month - 1]} ${year}`;
      const yearDelta = year - 2021;

      // Seasonal rainfall multiplier (Malaysia monsoon profile)
      let seasonalRainFactor = 1.0;
      if (eastCoastOrBorneo) {
        if (month === 11 || month === 12 || month === 1) seasonalRainFactor = 1.65;
        else if (month >= 5 && month <= 8) seasonalRainFactor = 0.68;
        else seasonalRainFactor = 0.92;
      } else {
        if (month === 4 || month === 10 || month === 11) seasonalRainFactor = 1.38;
        else if (month === 1 || month === 2 || month === 6 || month === 7)
          seasonalRainFactor = 0.72;
        else seasonalRainFactor = 1.0;
      }

      const deterministicRipple =
        Math.sin((year * 13 + month * 7 + idx * 5) * 0.6) * 24;
      const baselineRainMm = Math.round(seed.baseRain * seasonalRainFactor);
      let rainfallMm = Math.max(
        35,
        Math.round((baselineRainMm + deterministicRipple) * 10) / 10
      );

      // Temperature seasonal profile (warmer in Mar-May, slightly cooler Nov-Jan)
      const seasonalTempOffset =
        month >= 3 && month <= 5
          ? 0.65
          : month === 12 || month === 1
            ? -0.45
            : 0.1;
      const warmingTrend = (yearDelta * seed.slopePerDecadeC) / 10;
      const baselineTempC =
        Math.round((seed.baseTemp + seasonalTempOffset) * 10) / 10;
      let meanTempC =
        Math.round(
          (baselineTempC +
            warmingTrend +
            Math.cos((month + idx) * 0.7) * 0.18) *
            10
        ) / 10;
      let maxTempC = Math.round((meanTempC + 6.1) * 10) / 10;
      const minTempC = Math.round((meanTempC - 3.8) * 10) / 10;

      // Humidity, Wind, API
      const humidityPct =
        Math.round(
          Math.min(
            94,
            Math.max(
              72,
              82 +
                (rainfallMm / 350) * 6 +
                Math.sin((month + idx) * 0.5) * 2.2
            )
          ) * 10
        ) / 10;
      const windKmh =
        Math.round(
          (seed.nov2026WindKmh *
            (month === 12 || month === 1 || month === 7 ? 1.15 : 0.9) +
            Math.cos(month * 0.8 + idx) * 1.4) *
            10
        ) / 10;
      let apiIndex = Math.round(
        42 +
          (month >= 7 && month <= 9 ? 22 : 0) +
          Math.abs(Math.sin(year * 3 + month + idx)) * 18
      );
      let rainyDays = Math.min(
        28,
        Math.max(6, Math.round(rainfallMm / 17.5))
      );

      // Inject exact PRD / Stitch anomalies and Nov 2026 exact KPI targets
      if (seed.code === 'WMKK' && ym === '2021-12') {
        rainfallMm = 342.0; // includes 190 mm Dec 18 Selangor flood spike
      }
      if (seed.code === 'WMSA' && ym === '2021-12') {
        rainfallMm = 328.4; // includes 178.4 mm Klang Valley flood spike
      }
      if (seed.code === 'WMKD' && ym === '2021-01') {
        rainfallMm = 445.0; // 140 mm daily surge
      }
      if (seed.code === 'WMKK' && ym === '2023-08') {
        apiIndex = 165;
      }
      if (seed.code === 'WBGG' && ym === '2023-09') {
        apiIndex = 158;
      }
      if (seed.code === 'WMKA' && ym === '2024-04') {
        meanTempC = 29.8;
        maxTempC = 38.4;
      }
      if (seed.code === 'WMKC' && ym === '2025-12') {
        rainfallMm = 468.0; // includes 164 mm z=+4.6σ event
      }
      if (ym === '2026-11') {
        rainfallMm = seed.nov2026RainfallMm;
        meanTempC = seed.nov2026MeanTempC;
        maxTempC = seed.nov2026MaxTempC;
        rainyDays = seed.nov2026RainyDays;
        apiIndex = seed.nov2026Api;
      }

      rows.push({
        year,
        month,
        ym,
        label,
        rainfallMm,
        baselineRainMm,
        meanTempC,
        maxTempC,
        minTempC,
        baselineTempC,
        humidityPct,
        windKmh,
        apiIndex,
        rainyDays,
      });
    }
  }

  return rows;
}

export const INITIAL_STATIONS: WeatherStation[] = STATION_SEEDS.map(
  (seed, idx) => ({
    ...seed,
    status: 'active',
    monthlyStats: buildMonthlyStats(seed, idx),
  })
);

export const INITIAL_ANOMALIES: WeatherAnomaly[] = [
  {
    id: 'anom-wmkc-2025-12',
    stationCode: 'WMKC',
    stationName: 'Kota Bharu',
    region: 'East Coast',
    dateLabel: '14 Dec 2025',
    ym: '2025-12',
    metric: 'rainfall',
    titleEn: 'NE Monsoon Extreme Surge',
    titleBm: 'Luruan Ekstrem Monsun Timur Laut',
    valueDisplay: '164.0 mm / 24h',
    zScore: 4.6,
    severity: 'critical',
    descriptionEn:
      'Severe Northeast Monsoon convective band triggered 164 mm within 24 hours (468 mm monthly total), exceeding 5-year December baseline by +4.6σ.',
    descriptionBm:
      'Jalur perolakan Monsun Timur Laut yang kuat mencetuskan 164 mm dalam 24 jam (jumlah bulanan 468 mm), melebihi garis dasar Disember sebanyak +4.6σ.',
  },
  {
    id: 'anom-wmkk-2021-12',
    stationCode: 'WMKK',
    stationName: 'KLIA Sepang',
    region: 'West Coast',
    dateLabel: '18 Dec 2021',
    ym: '2021-12',
    metric: 'rainfall',
    titleEn: 'Selangor Flood Event (Banjir Dis 2021)',
    titleBm: 'Banjir Selangor (Disember 2021)',
    valueDisplay: '190.0 mm / 24h',
    zScore: 4.2,
    severity: 'critical',
    descriptionEn:
      'Stationary tropical depression over Peninsular Malaysia produced 190 mm single-day rainfall at WMKK, causing severe Langat basin flooding.',
    descriptionBm:
      'Lekukan tropika pegun di Semenanjung Malaysia menghasilkan hujan harian 190 mm di WMKK, mengakibatkan banjir besar lembangan Langat.',
  },
  {
    id: 'anom-wmsa-2021-12',
    stationCode: 'WMSA',
    stationName: 'Subang',
    region: 'West Coast',
    dateLabel: '18 Dec 2021',
    ym: '2021-12',
    metric: 'rainfall',
    titleEn: 'Klang Valley Flash Flood Peak',
    titleBm: 'Puncak Banjir Kilat Lembah Klang',
    valueDisplay: '178.4 mm / 24h',
    zScore: 3.9,
    severity: 'critical',
    descriptionEn:
      'Coincident extreme precipitation across Damansara & Klang river catchments during the historic December 2021 monsoon trough.',
    descriptionBm:
      'Hujan ekstrem serentak di tadahan Sungai Damansara & Klang semasa palung monsun bersejarah Disember 2021.',
  },
  {
    id: 'anom-wmkd-2021-01',
    stationCode: 'WMKD',
    stationName: 'Kuantan',
    region: 'East Coast',
    dateLabel: '04 Jan 2021',
    ym: '2021-01',
    metric: 'rainfall',
    titleEn: 'Pahang Monsoon Cloudburst',
    titleBm: 'Hujan Lebat Monsun Pahang',
    valueDisplay: '140.0 mm / 24h',
    zScore: 3.4,
    severity: 'high',
    descriptionEn:
      'Early-year cold surge pushed monthly Kuantan rainfall to 445 mm with sustained river overflow across central Pahang.',
    descriptionBm:
      'Luruan sejuk awal tahun menolak jumlah hujan bulanan Kuantan kepada 445 mm dengan limpahan sungai di tengah Pahang.',
  },
  {
    id: 'anom-wmka-2024-04',
    stationCode: 'WMKA',
    stationName: 'Alor Setar',
    region: 'North',
    dateLabel: '19 Apr 2024',
    ym: '2024-04',
    metric: 'temp',
    titleEn: 'El Niño Northern Heatwave',
    titleBm: 'Gelombang Haba El Niño Utara',
    valueDisplay: '38.4 °C max',
    zScore: 3.3,
    severity: 'high',
    descriptionEn:
      'Prolonged El Niño thermal ridge elevated daytime maxima above 37 °C for 11 consecutive days in Kedah and Perlis.',
    descriptionBm:
      'Rabung terma El Niño yang berpanjangan menaikkan suhu maksimum siang melebihi 37 °C selama 11 hari berturut-turut di Kedah dan Perlis.',
  },
  {
    id: 'anom-wmkk-2023-08',
    stationCode: 'WMKK',
    stationName: 'KLIA Sepang',
    region: 'West Coast',
    dateLabel: '26 Aug 2023',
    ym: '2023-08',
    metric: 'api',
    titleEn: 'Transboundary Haze Episode',
    titleBm: 'Episod Jerebu Rentas Sempadan',
    valueDisplay: 'API 165 (Unhealthy)',
    zScore: 3.1,
    severity: 'high',
    descriptionEn:
      'Southwest Monsoon winds carried regional biomass smoke across the Strait of Malacca, pushing Air Pollutant Index to 165.',
    descriptionBm:
      'Angin Monsun Barat Daya membawa asap biojisim serantau merentasi Selat Melaka, meningkatkan Indeks Pencemaran Udara ke 165.',
  },
  {
    id: 'anom-wbgg-2023-09',
    stationCode: 'WBGG',
    stationName: 'Kuching',
    region: 'Borneo',
    dateLabel: '09 Sep 2023',
    ym: '2023-09',
    metric: 'api',
    titleEn: 'Sarawak Haze & Dry Spell',
    titleBm: 'Jerebu & Musim Kering Sarawak',
    valueDisplay: 'API 158 (Unhealthy)',
    zScore: 2.9,
    severity: 'moderate',
    descriptionEn:
      'Reduced SW Monsoon rainfall across western Borneo coincided with degraded visibility and unhealthy afternoon API.',
    descriptionBm:
      'Pengurangan hujan Monsun Barat Daya di barat Borneo bertepatan dengan jarak penglihatan merosot dan IPU tidak sihat pada waktu petang.',
  },
  {
    id: 'anom-wmkd-2026-11',
    stationCode: 'WMKD',
    stationName: 'Kuantan',
    region: 'East Coast',
    dateLabel: '22 Nov 2026',
    ym: '2026-11',
    metric: 'rainfall',
    titleEn: 'NE Monsoon Onset Spike',
    titleBm: 'Puncak Awal Monsun Timur Laut',
    valueDisplay: '140.0 mm / 24h',
    zScore: 2.8,
    severity: 'moderate',
    descriptionEn:
      'Intense nocturnal convergence band along the Pahang coast triggered early-season flood watch thresholds.',
    descriptionBm:
      'Jalur penumpuan malam yang kuat di pantai Pahang mencetuskan ambang amaran banjir awal musim.',
  },
];

export const INITIAL_ALERTS: WeatherAlert[] = [
  {
    id: 'alert-1',
    stationCode: 'WMKC',
    stationName: 'Kota Bharu',
    metric: 'rainfall',
    titleEn: 'Extreme Rainfall Threshold Exceeded',
    titleBm: 'Ambang Hujan Ekstrem Dilepasi',
    reading: '164.0 mm / 24h (412.8 mm Nov)',
    zScore: 'z = +4.6σ',
    triggeredAt: '2026-11-28 14:20 MYT',
    severity: 'critical',
    unread: true,
  },
  {
    id: 'alert-2',
    stationCode: 'WMKA',
    stationName: 'Alor Setar',
    metric: 'temp',
    titleEn: 'Level-1 Heat Advisory',
    titleBm: 'Nasihat Haba Tahap-1',
    reading: '36.8 °C peak daytime',
    zScore: 'z = +2.4σ',
    triggeredAt: '2026-11-29 15:05 MYT',
    severity: 'warning',
    unread: true,
  },
  {
    id: 'alert-3',
    stationCode: 'WMKD',
    stationName: 'Kuantan',
    metric: 'rainfall',
    titleEn: 'NE Monsoon Coastal Watch',
    titleBm: 'Amaran Awal Pantai Monsun Timur Laut',
    reading: '140.0 mm / 24h',
    zScore: 'z = +2.8σ',
    triggeredAt: '2026-11-22 21:40 MYT',
    severity: 'warning',
    unread: false,
  },
];

export const INITIAL_ALERT_RULES: AlertRule[] = [
  {
    id: 'rule-1',
    name: 'Monsoon Extreme Rainfall',
    stationScope: 'All 12 Stations',
    metric: 'rainfall',
    threshold: '≥ 120 mm / 24h or z ≥ 2.5σ',
    enabled: true,
  },
  {
    id: 'rule-2',
    name: 'Heatwave Advisory (Level 1)',
    stationScope: 'North & West Coast',
    metric: 'temp',
    threshold: '≥ 36.0 °C for 3 consecutive days',
    enabled: true,
  },
  {
    id: 'rule-3',
    name: 'Transboundary Haze Unhealthy',
    stationScope: 'All 12 Stations',
    metric: 'api',
    threshold: 'API ≥ 101 (Unhealthy)',
    enabled: true,
  },
];
