const webpack = require("webpack");
const WebpackDevServer = require("webpack-dev-server");
const config = require("../webpack.dev.js");

const compiler = webpack(config);
const server = new WebpackDevServer(
  {
    static: {
      directory: "./dist",
    },
    hot: true,
    open: false,
    port: 9000,
    host: "localhost",
  },
  compiler,
);

server.startCallback((err) => {
  if (err) {
    console.error(err);
    return;
  }
  console.log("E2E server running on http://localhost:9000");
  if (process.send) {
    process.send("ok");
  }
});
