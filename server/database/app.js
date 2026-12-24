const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const Reviews = require('./review');
const Dealerships = require('./dealership');
const { reviews } = require('./data/reviews.json');
const { dealerships } = require('./data/dealerships.json');

const app = express();
const port = Number(process.env.PORT || 3030);
const host = process.env.HOST || '127.0.0.1';

app.use(cors());
app.use(express.json({ limit: '32kb' }));
app.use(express.urlencoded({ extended: false, limit: '32kb' }));

const route = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res)).catch(next);
};

function dealerId(req, res) {
  const value = req.params.id;
  const id = Number(value);
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(id) || id < 1) {
    res.status(400).json({ error: 'Dealer ID must be a positive integer.' });
    return null;
  }
  return id;
}

app.get('/', (req, res) => res.send('Welcome to the Mongoose API'));

app.get('/fetchReviews', route(async (req, res) => {
  res.json(await Reviews.find().sort({ id: 1 }).lean());
}));

app.get('/fetchReviews/dealer/:id', route(async (req, res) => {
  const id = dealerId(req, res);
  if (id !== null) res.json(await Reviews.find({ dealership: id }).sort({ id: 1 }).lean());
}));

app.get('/fetchDealers', route(async (req, res) => {
  res.json(await Dealerships.find().sort({ id: 1 }).lean());
}));

app.get('/fetchDealers/:state', route(async (req, res) => {
  const state = req.params.state.trim();
  const items = await Dealerships.find({ state })
    .collation({ locale: 'en', strength: 2 })
    .sort({ id: 1 })
    .lean();
  res.json(items);
}));

app.get('/fetchDealer/:id', route(async (req, res) => {
  const id = dealerId(req, res);
  if (id !== null) res.json(await Dealerships.find({ id }).lean());
}));

app.post('/insert_review', route(async (req, res) => {
  const { name, dealership, review, purchase, purchase_date, car_make, car_model, car_year } = req.body || {};
  const fields = { name, dealership, review, purchase, purchase_date, car_make, car_model, car_year };
  // The unique review ID index lets simultaneous inserts retry safely.
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const latest = await Reviews.findOne().sort({ id: -1 }).select('id').lean();
    try {
      const saved = await Reviews.create({ ...fields, id: (latest?.id ?? 0) + 1 });
      return res.json(saved);
    } catch (error) {
      if (error.code !== 11000) throw error;
    }
  }
  return res.status(503).json({ error: 'Could not allocate a review ID. Try again.' });
}));

// Express requires the four-argument signature for error middleware.
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.type === 'entity.parse.failed' || error instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ error: 'Invalid request data.' });
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request body is too large.' });
  }
  console.error(error);
  return res.status(500).json({ error: 'Database operation failed.' });
});

async function seedMissing(model, records) {
  await model.bulkWrite(records.map((record) => ({
    updateOne: { filter: { id: record.id }, update: { $setOnInsert: record }, upsert: true },
  })));
}

async function start() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/', {
    dbName: process.env.MONGO_DB_NAME || 'dealershipsDB',
    serverSelectionTimeoutMS: 20000,
  });
  await Promise.all([Reviews.init(), Dealerships.init()]);
  await Promise.all([seedMissing(Reviews, reviews), seedMissing(Dealerships, dealerships)]);
  app.listen(port, host, () => console.log(`Server is running on http://${host}:${port}`));
}

if (require.main === module) {
  start().catch(async (error) => {
    console.error('Database service failed to start:', error.message);
    await mongoose.disconnect();
    process.exitCode = 1;
  });
}

module.exports = app;
