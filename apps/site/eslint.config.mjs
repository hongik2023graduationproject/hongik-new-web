import react from "@hongik/eslint-config/react";

const features = ["playground", "docs-examples"];

function forbidOtherFeatures(feature) {
  const others = features.filter((name) => name !== feature);
  return {
    files: [`src/features/${feature}/**/*.{ts,tsx}`],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: others.map((other) => ({
            group: [`~/features/${other}`, `~/features/${other}/**`, `**/features/${other}/**`, `../${other}`, `../${other}/**`],
            message: "기능 폴더끼리는 서로 import하지 않습니다. 둘이 같이 쓰는 것은 src/lib/로 올립니다.",
          })),
        },
      ],
    },
  };
}

export default [
  { ignores: [".astro/", "public/", "playwright-report/", "test-results/"] },
  ...react,
  ...features.map(forbidOtherFeatures),
];
