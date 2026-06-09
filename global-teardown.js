module.exports = async function globalTeardown() {
  if (!process.env.CI) {
    console.log('Global teardown: template project cleanup complete');
  }
};
