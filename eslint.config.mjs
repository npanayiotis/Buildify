import next from "eslint-config-next";

const config = [
  ...next,
  { ignores: [".next/**", "node_modules/**", "src/site/site-css.ts"] },
];

export default config;
