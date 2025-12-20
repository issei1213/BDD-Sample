export default {
  requireModule: ["tsx"],
  require: ["e2e/**/*.ts"],
  format: ["progress", "pretty"],
  paths: ["e2e/**/*.feature"],
  publishQuiet: true,
  timeout: 30000,
};
