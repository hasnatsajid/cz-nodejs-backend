module.exports = {
  apps: [
    {
      name: "circumz-api", // Replace with your application name
      script: "./index.js", // Script to execute (usually 'npm')
      //   args: "start node --env-file=.env app.js", // Arguments for the script
      env: {
        // Optional environment variables
        NODE_ENV: "production", // Example environment variable
        PORT: "9000", // Example environment variable
      },
    },
  ],
};
