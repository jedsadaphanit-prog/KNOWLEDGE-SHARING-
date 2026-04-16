import { definePreset } from '@primeuix/themes'
import Aura from '@primeuix/themes/aura'

/**
 * REALFACT Preset for PrimeVue 4
 * Maps brand orange (#F05A28) to primary color scale
 * Aligned with design-tokens.css
 */
export const RealfactPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: '#FFF0EB',
      100: '#FDDDD2',
      200: '#FBC5B3',
      300: '#FFA88B',
      400: '#FF7A4D',
      500: '#F05A28',
      600: '#E04E1F',
      700: '#D14A1E',
      800: '#C44419',
      900: '#A63614',
      950: '#6E2209',
    },
    colorScheme: {
      light: {
        surface: {
          0: '#FFFFFF',
          50: '#FAFAFA',
          100: '#F8F9FA',
          200: '#E9ECEF',
          300: '#DEE2E6',
          400: '#CED4DA',
          500: '#ADB5BD',
          600: '#6C757D',
          700: '#495057',
          800: '#343A40',
          900: '#212529',
          950: '#0d0d0e',
        },
        formField: {
          hoverBorderColor: '{primary.500}',
          focusBorderColor: '{primary.500}',
          focusRing: {
            shadow: '0 0 0 3px rgba(240, 90, 40, 0.3)',
          },
        },
      },
    },
  },
  components: {
    button: {
      root: {
        borderRadius: '8px',
        paddingX: '16px',
        paddingY: '10px',
      },
    },
    card: {
      root: {
        borderRadius: '12px',
      },
    },
  },
})
