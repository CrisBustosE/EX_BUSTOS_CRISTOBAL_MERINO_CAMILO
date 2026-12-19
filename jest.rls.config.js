// La suite de RLS hace peticiones reales a Supabase, así que corre en Node puro:
// jest-expo reemplaza fetch por el de Expo (que en Jest no sale a la red) y
// babel-preset-expo convierte process.env.EXPO_PUBLIC_* en módulos de Expo.
module.exports = {
  testEnvironment: 'node',
  transform: {
    '^.+\\.ts$': [
      'babel-jest',
      {
        babelrc: false,
        configFile: false,
        presets: ['@babel/preset-typescript'],
        plugins: ['@babel/plugin-transform-modules-commonjs'],
      },
    ],
  },
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/$1' },
  testMatch: ['<rootDir>/__tests__/security/**/*.test.ts'],
};
