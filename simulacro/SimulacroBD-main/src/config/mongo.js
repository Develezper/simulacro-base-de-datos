const mongoose = require('mongoose');
const { env } = require('./env');

async function connectMongo() {
  await mongoose.connect(env.mongoUrl);
}

async function closeMongo() {
  await mongoose.connection.close();
}

module.exports = {
  connectMongo,
  closeMongo,
};
