// @ts-check
import { createStrictVuePackageEslintConfig } from '@altafusion/eslint-config-preset'

export default createStrictVuePackageEslintConfig({
  rules: {
    'vue/require-default-prop': 'error',
    'no-console': 'warn',
  },
})
