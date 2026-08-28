import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      // Fetching API data inside useEffect is the standard beginner pattern,
      // so this very strict new rule is switched off.
      "react-hooks/set-state-in-effect": "off",
      // AuthContext exports the useAuth hook next to the provider on purpose.
      "react-refresh/only-export-components": "off",
    },
  },
])
