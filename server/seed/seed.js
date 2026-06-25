/**
 * EpiWatch BD — Database Seeder
 * Seeds: 64 districts, risk assessments (30 days), hospitals, news articles, alerts, users
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const District = require('../models/District');
const RiskAssessment = require('../models/RiskAssessment');
const Hospital = require('../models/Hospital');
const NewsArticle = require('../models/NewsArticle');
const Alert = require('../models/Alert');
const User = require('../models/User');
const DISTRICTS = require('./districts_data');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/epiwatchbd';

// ── Helpers ───────────────────────────────────────────────────────────────

function randBetween(min, max) {
  return Math.random() * (max - min) + min;
}

function riskScoreForMonth(month, variance = 0) {
  // Seasonal curve: peaks in monsoon (July-Aug)
  const seasonal = {
    1: 15, 2: 18, 3: 25, 4: 32, 5: 42,
    6: 58, 7: 72, 8: 75, 9: 65, 10: 50,
    11: 32, 12: 18
  };
  return Math.min(100, Math.max(0, (seasonal[month] || 30) + variance));
}

function scoreToLevel(s) {
  if (s >= 75) return 'CRITICAL';
  if (s >= 50) return 'HIGH';
  if (s >= 25) return 'MODERATE';
  return 'LOW';
}

// ── Sample data ────────────────────────────────────────────────────────────

const NEWS_SAMPLES = [
  { headline: 'ঢাকায় ডায়রিয়া ও কলেরার প্রাদুর্ভাব বাড়ছে — স্বাস্থ্য মন্ত্রণালয়', category: 'WATERBORNE_SIGNAL', lang: 'bn', conf: 0.91 },
  { headline: 'Cholera outbreak reported in Sylhet district after floods', category: 'WATERBORNE_SIGNAL', lang: 'en', conf: 0.87 },
  { headline: 'ডেঙ্গু জ্বরে আক্রান্তের সংখ্যা বাড়ছে, এডিস মশার লার্ভা পাওয়া গেছে', category: 'DENGUE_SIGNAL', lang: 'bn', conf: 0.88 },
  { headline: 'Dengue cases surge in Dhaka — hospitals overwhelmed', category: 'DENGUE_SIGNAL', lang: 'en', conf: 0.83 },
  { headline: 'IEDCR reports elevated waterborne disease surveillance signals in Barisal', category: 'WATERBORNE_SIGNAL', lang: 'en', conf: 0.79 },
  { headline: 'Hospital capacity under strain across Chittagong due to flood-related illness', category: 'GENERAL_HEALTH', lang: 'en', conf: 0.62 },
  { headline: 'বন্যার পর চট্টগ্রামে পানিবাহিত রোগের ঝুঁকি বাড়ছে', category: 'WATERBORNE_SIGNAL', lang: 'bn', conf: 0.85 },
  { headline: 'Respiratory illness cases rising in Rangpur — health officials monitor', category: 'RESPIRATORY_SIGNAL', lang: 'en', conf: 0.71 },
  { headline: 'Unusual spike in fever cases reported in Mymensingh district', category: 'GENERAL_HEALTH', lang: 'en', conf: 0.58 },
  { headline: 'Waterlogging continues in Dhaka Mirpur — mosquito breeding alert issued', category: 'DENGUE_SIGNAL', lang: 'en', conf: 0.76 },
  { headline: 'বাগেরহাটে ডায়রিয়ায় আক্রান্ত হয়ে ৩ জনের মৃত্যু', category: 'WATERBORNE_SIGNAL', lang: 'bn', conf: 0.93 },
  { headline: 'BWDB warns of river level rise — flood risk elevated for low-lying districts', category: 'GENERAL_HEALTH', lang: 'en', conf: 0.55 },
  { headline: 'WHO Bangladesh raises dengue alert level for August', category: 'DENGUE_SIGNAL', lang: 'en', conf: 0.82 },
  { headline: 'কক্সবাজারে রোহিঙ্গা শিবিরে কলেরার আশঙ্কা', category: 'WATERBORNE_SIGNAL', lang: 'bn', conf: 0.89 },
  { headline: 'Health ministry deploys 200 additional field doctors for flood response', category: 'GENERAL_HEALTH', lang: 'en', conf: 0.60 },
];

const HOSPITAL_TEMPLATES = [
  { suffix: 'District Hospital', type: 'government', beds: 300, icu: 20, ambulances: 5 },
  { suffix: 'Medical College Hospital', type: 'government', beds: 500, icu: 40, ambulances: 8 },
  { suffix: 'Upazila Health Complex', type: 'government', beds: 50, icu: 4, ambulances: 1 },
  { suffix: 'Private Clinic', type: 'private', beds: 80, icu: 10, ambulances: 2 },
];

// ── Seeding functions ──────────────────────────────────────────────────────

async function seedDistricts() {
  console.log('Seeding districts...');
  await District.deleteMany({});
  const docs = DISTRICTS.map((d) => ({
    ...d,
    geoCentroid: { type: 'Point', coordinates: d.geoCentroid },
    currentRiskScore: 0,
    riskLevel: 'LOW'
  }));
  const inserted = await District.insertMany(docs);
  console.log(`  ✓ ${inserted.length} districts seeded`);
  return inserted;
}

async function seedRiskAssessments(districts) {
  console.log('Seeding risk assessments (30 days history)...');
  await RiskAssessment.deleteMany({});
  const assessments = [];
  for (const district of districts) {
    for (let daysAgo = 30; daysAgo >= 0; daysAgo--) {
      const date = new Date();
      date.setDate(date.getDate() - daysAgo);
      const month = date.getMonth() + 1;
      const variance = randBetween(-12, 12);
      const riskScore = +riskScoreForMonth(month, variance).toFixed(1);
      const riskLevel = scoreToLevel(riskScore);
      assessments.push({
        districtId: district._id,
        districtName: district.name,
        date,
        riskScore,
        riskLevel,
        inputs: {
          avg_temp: +(20 + randBetween(0, 15)).toFixed(1),
          rainfall_mm: +(riskScore * 2.5 + randBetween(0, 30)).toFixed(1),
          water_level_m: +(1.5 + riskScore / 20 + randBetween(-0.5, 0.5)).toFixed(2),
          humidity: +(60 + riskScore / 3 + randBetween(0, 5)).toFixed(1),
          month
        },
        source: 'seed'
      });
      // Update district current score with today's
      if (daysAgo === 0) {
        await District.findByIdAndUpdate(district._id, { currentRiskScore: riskScore, riskLevel, lastUpdated: date });
      }
    }
  }
  await RiskAssessment.insertMany(assessments);
  console.log(`  ✓ ${assessments.length} risk assessments seeded`);
}

async function seedHospitals(districts) {
  console.log('Seeding hospitals...');
  await Hospital.deleteMany({});
  const hospitals = [];
  // Give every district a government hospital; major cities get more
  for (const district of districts) {
    const [lng, lat] = district.geoCentroid.coordinates;
    const isMajor = ['Dhaka', 'Chittagong', 'Rajshahi', 'Khulna', 'Sylhet', 'Barisal', 'Rangpur', 'Mymensingh'].includes(district.name);

    const templates = isMajor ? HOSPITAL_TEMPLATES : [HOSPITAL_TEMPLATES[0], HOSPITAL_TEMPLATES[2]];
    for (const tmpl of templates) {
      const utilization = randBetween(0.4, 0.9);
      hospitals.push({
        name: `${district.name} ${tmpl.suffix}`,
        districtId: district._id,
        districtName: district.name,
        type: tmpl.type,
        capacityTotal: tmpl.beds,
        capacityAvailable: Math.round(tmpl.beds * (1 - utilization)),
        icuTotal: tmpl.icu,
        icuAvailable: Math.round(tmpl.icu * (1 - utilization)),
        ambulances: tmpl.ambulances,
        lastUpdated: new Date(),
        location: { type: 'Point', coordinates: [lng + randBetween(-0.05, 0.05), lat + randBetween(-0.05, 0.05)] }
      });
    }
  }
  await Hospital.insertMany(hospitals);
  console.log(`  ✓ ${hospitals.length} hospitals seeded`);
}

async function seedNews(districts) {
  console.log('Seeding news articles...');
  await NewsArticle.deleteMany({});
  const articles = [];
  const sources = ['Prothom Alo', 'BDNews24', 'Daily Star', 'IEDCR Bulletin', 'The Daily Prothom Alo', 'Jugantor'];

  // Distribute sample headlines across districts + add random ones
  for (let i = 0; i < NEWS_SAMPLES.length; i++) {
    const sample = NEWS_SAMPLES[i];
    const district = districts[i % districts.length];
    const hoursAgo = Math.floor(randBetween(0, 72));
    const pubDate = new Date(Date.now() - hoursAgo * 3600 * 1000);
    articles.push({
      headline: sample.headline,
      sourceName: sources[i % sources.length],
      language: sample.lang,
      publishedAt: pubDate,
      nlpCategory: sample.category,
      confidence: sample.conf,
      districtTag: district.name,
      districtId: district._id
    });
  }
  await NewsArticle.insertMany(articles);
  console.log(`  ✓ ${articles.length} news articles seeded`);
}

async function seedAlerts(districts) {
  console.log('Seeding alerts...');
  await Alert.deleteMany({});
  const alerts = [];
  // Create alerts for highest-risk districts (based on current score)
  const highRiskDistricts = await District.find({ riskLevel: { $in: ['HIGH', 'CRITICAL'] } }).limit(10);
  for (const district of highRiskDistricts) {
    const hoursAgo = Math.floor(randBetween(0, 24));
    alerts.push({
      districtId: district._id,
      districtName: district.name,
      riskScore: district.currentRiskScore,
      riskLevel: district.riskLevel,
      triggeredAt: new Date(Date.now() - hoursAgo * 3600 * 1000),
      status: Math.random() > 0.4 ? 'active' : 'acknowledged',
      channel: 'dashboard',
      message: `⚠️ ${district.riskLevel}: ${district.name} reached risk score ${district.currentRiskScore.toFixed(0)}/100. Activate district health response.`
    });
  }
  if (alerts.length) await Alert.insertMany(alerts);
  console.log(`  ✓ ${alerts.length} alerts seeded`);
}

async function seedUsers() {
  console.log('Seeding demo users...');
  await User.deleteMany({});
  await User.create([
    { name: 'Dr. Rahim Ahmed', email: 'health@epiwatch.bd', password: 'demo1234', role: 'health_official' },
    { name: 'Dhaka City Admin', email: 'admin@epiwatch.bd', password: 'demo1234', role: 'city_admin' },
    { name: 'Demo Viewer', email: 'viewer@epiwatch.bd', password: 'demo1234', role: 'viewer' }
  ]);
  console.log('  ✓ 3 demo users seeded');
  console.log('    health@epiwatch.bd  / demo1234  (Health Official)');
  console.log('    admin@epiwatch.bd   / demo1234  (City Admin)');
  console.log('    viewer@epiwatch.bd  / demo1234  (Viewer)');
}

// ── Main ───────────────────────────────────────────────────────────────────

async function main() {
  console.log('EpiWatch BD — Database Seeder\n');
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB\n');

  const districts = await seedDistricts();
  await seedRiskAssessments(districts);
  await seedHospitals(districts);
  await seedNews(districts);
  await seedAlerts(districts);
  await seedUsers();

  console.log('\n✅ Seeding complete!');
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
