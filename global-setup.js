module.exports = async function globalSetup() {
  if (!process.env.CI) {
    console.log('Global setup: template project initialization');
  }
};
