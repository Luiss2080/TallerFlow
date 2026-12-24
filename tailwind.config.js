/** Tokens de diseño de TallerFlow con las medidas de CrucePass (ver src/ui/tokens.ts). */
/** Color que sale de una variable CSS «r g b» y admite opacidad (bg-fondo/50). */
const v = (nombre) => `rgb(var(${nombre}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  // El tema lo elige la app en Preferencias (Claro, Oscuro o Sistema) con la clase «dark».
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        marca: {
          DEFAULT: '#f97316',
          primario: '#f97316',
          secundario: '#c2410c',
          claro: '#fdba74',
          suave: v('--marca-suave'),
          oscuro: '#431407',
        },
        // Cambian con el tema (variables en global.css).
        fondo: v('--fondo'),
        superficie: v('--superficie'),
        tinta: v('--tinta'),
        gris: v('--gris'),
        linea: v('--linea'),
        /** Texto e íconos de marca: naranja profundo en claro, naranja claro en oscuro. */
        acento: v('--acento'),
        // Estados: el tono «claro» es el que se usa en oscuro con dark:text-…-claro.
        exito: { DEFAULT: '#16a34a', claro: '#4ade80', suave: v('--exito-suave') },
        peligro: { DEFAULT: '#dc2626', claro: '#f87171', suave: v('--peligro-suave') },
        deuda: { DEFAULT: '#e11d48', claro: '#fb7185', suave: v('--deuda-suave') },
        aviso: { DEFAULT: '#d97706', claro: '#fbbf24', suave: v('--aviso-suave') },
        dorado: '#fbbf24',
        /** Paleta oscura fija (la misma de src/ui/paleta.ts), para los casos que no usan variables. */
        noche: {
          fondo: '#100c0a',
          superficie: '#1c1714',
          linea: '#3a302a',
          tinta: '#f5f5f4',
          gris: '#a8a29e',
        },
      },
      borderRadius: {
        tarjeta: '24px',
        boton: '18px',
        campo: '16px',
        icono: '14px',
        pildora: '999px',
      },
      spacing: {
        xs: '4px',
        s: '8px',
        m: '12px',
        l: '16px',
        xl: '20px',
        xxl: '24px',
      },
      boxShadow: {
        tarjeta: '0 4px 16px rgba(15, 23, 42, 0.07)',
        pie: '0 -4px 16px rgba(15, 23, 42, 0.08)',
        boton: '0 6px 12px rgba(67,56,202, 0.28)',
        barra: '0 6px 16px rgba(0, 0, 0, 0.25)',
        flotante: '0 4px 10px rgba(67,56,202, 0.45)',
      },
      fontFamily: {
        normal: ['Nunito_400Regular'],
        media: ['Nunito_600SemiBold'],
        negrita: ['Nunito_700Bold'],
        extra: ['Nunito_800ExtraBold'],
      },
      maxWidth: {
        contenido: '960px',
        hoja: '560px',
      },
    },
  },
  plugins: [],
};
