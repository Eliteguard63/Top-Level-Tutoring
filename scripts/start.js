// CRA 5 passes [undefined] to webpack-dev-server when a proxy is configured
// and no private LAN address is detected (including explicit localhost binds).
const { createRequire } = require("node:module");
const start = require.resolve("react-scripts/scripts/start");
const utils = createRequire(start)("react-dev-utils/WebpackDevServerUtils");
const prepareUrls = utils.prepareUrls;

process.env.HOST ||= "localhost";
utils.prepareUrls = (...args) => {
  const urls = prepareUrls(...args);
  urls.lanUrlForConfig ||= "localhost";
  return urls;
};

require(start);
