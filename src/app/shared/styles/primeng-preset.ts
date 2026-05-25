import { definePreset } from '@primeng/themes';
import Aura from '@primeng/themes/aura';

// Clean corporate branding customization for Aura Theme Layer
export const PollarisThemePreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: '{indigo.50}',
      100: '{indigo.100}',
      200: '{indigo.200}',
      300: '{indigo.300}',
      400: '{indigo.400}',
      500: '{indigo.500}',
      600: '{indigo.600}',
      700: '{indigo.700}',
      800: '{indigo.800}',
      900: '{indigo.900}',
      950: '{indigo.950}'
    },
    colorScheme: {
      light: {
        primary: {
          color: '{indigo.600}',
          hoverColor: '{indigo.700}',
          activeColor: '{indigo.800}'
        },
        highlight: {
          background: '{indigo.50}',
          color: '{indigo.700}'
        }
      },
      dark: {
        primary: {
          color: '{indigo.400}',
          hoverColor: '{indigo.300}',
          activeColor: '{indigo.200}'
        },
        highlight: {
          background: 'rgba(99, 102, 241, 0.16)',
          color: '{indigo.300}'
        }
      }
    }
  }
});
export default PollarisThemePreset;
