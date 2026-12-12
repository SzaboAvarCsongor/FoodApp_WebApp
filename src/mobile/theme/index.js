// Közös design-tokenek. Az értékek a webes alkalmazás változóival egyeznek
// (src/web/src/index.css és a státuszszínek az OrdersPage.css-ből).

export const colors = {
  primary: '#E8590C',
  primaryDark: '#C94A08',
  primarySoft: '#FFF0E4',
  primarySoftBorder: '#FFE2C8',

  text: '#25251F',
  textSoft: '#5C574D',
  muted: '#7A776E',

  bg: '#FFFDF9',
  card: '#FFFFFF',
  surface: '#F6F1E9',
  border: '#F0E8DC',
  borderStrong: '#D4C4AC',
  white: '#FFFFFF',

  star: '#F08C00',
  heart: '#E03131',

  danger: '#C92A2A',
  dangerSoft: '#FFE3E3',
  success: '#2B8A3E',
  successSoft: '#D3F9D8',
  warning: '#A66B00',
  warningSoft: '#FFF3BF',
  info: '#1864AB',
  infoSoft: '#D0EBFF',
  violet: '#5F3DC4',
  violetSoft: '#E5DBFF',
};

export const radius = {
  card: 20,
  hero: 28,
  input: 14,
  pill: 999,
};

// a webes --shadow: 0 8px 24px rgba(60, 40, 10, 0.08)
export const shadow = {
  shadowColor: '#3C280A',
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.08,
  shadowRadius: 24,
  elevation: 3,
};

// kisebb árnyék a menütételeknek és a lebegő elemeknek
export const shadowSoft = {
  shadowColor: '#3C280A',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.07,
  shadowRadius: 8,
  elevation: 1,
};
