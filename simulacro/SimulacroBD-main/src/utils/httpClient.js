const axios = require('axios');

function createHttpClient(baseURL) {
  return axios.create({
    baseURL,
    timeout: 10000,
    headers: {
      Accept: 'application/json',
    },
  });
}

module.exports = {
  createHttpClient,
};
