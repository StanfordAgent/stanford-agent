#!/usr/bin/env node
import('../dist/index.js').catch((e) => {
  console.error('Error loading Stanford Agent CLI:', e.message);
  process.exit(1);
});
