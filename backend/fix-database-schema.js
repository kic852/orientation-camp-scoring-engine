#!/usr/bin/env node

import { fixActivityLogsSchema } from './src/database/fix-activity-logs-schema.js';

console.log('🔧 Running database schema fix...');

try {
  await fixActivityLogsSchema();
  console.log('✅ Database schema fix completed successfully!');
  process.exit(0);
} catch (error) {
  console.error('❌ Database schema fix failed:', error);
  process.exit(1);
} 