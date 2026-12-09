import react from "@hongik/eslint-config/react";

export default [
  { ignores: [".astro/", "public/", "playwright-report/", "test-results/"] },
  ...react,
];
