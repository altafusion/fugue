// @ts-check
import { createVuePackageEslintConfig } from '@altafusion/eslint-config-preset'

/** Playground app — same ESLint base as fugue-ui. */
export default createVuePackageEslintConfig({
  rules: {
    'no-unused-vars': 'off',
  },
})
