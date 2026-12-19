import localFont from 'next/font/local';

/**
 * Archivo (Omnibus-Type, SIL Open Font License 1.1), the lab's version D type that Daniel chose
 * (R58, B3). One variable woff2 from @fontsource-variable/archivo 5.3.1, Latin subset, carries
 * every weight (100 to 900) and width (62% to 125%): headings at 82%, phone numerals at 70%.
 * Every character in the en, fr and rw catalogues is in the Latin subset.
 *
 * The family is named `archivo`, after this constant, as Next's docs ask for `declarations`.
 */
export const archivo = localFont({
  src: '../../node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2',
  weight: '100 900',
  variable: '--font-archivo',
  display: 'swap',
  preload: true,
  declarations: [
    { prop: 'font-family', value: 'archivo' },
    { prop: 'font-stretch', value: '62% 125%' },
  ],
});
