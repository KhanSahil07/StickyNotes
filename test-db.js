// Test script to check database connection
require('dotenv').config({ path: '.env.local' });
const mongoose = require('mongoose');

console.log('MONGODB_URI:', process.env.MONGODB_URI ? 'Set' : 'Not set');

if (process.env.MONGODB_URI) {
  mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
      console.log('✅ Database connection successful');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Database connection failed:', error.message);
      process.exit(1);
    });
} else {
  console.error('❌ MONGODB_URI environment variable is not set');
  process.exit(1);
}
