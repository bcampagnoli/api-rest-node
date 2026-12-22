import config from '@rocketseat/eslint-config/node.mjs'

export default [
  { ignores: ['node_modules', 'build'] },
  ...config,
]
