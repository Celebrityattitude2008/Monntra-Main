const { spawn } = require('child_process');

process.env.EXPO_PUBLIC_FIREBASE_API_KEY             = process.env.FIREBASE_API_KEY             || '';
process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN         = process.env.FIREBASE_AUTH_DOMAIN         || '';
process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID          = process.env.FIREBASE_PROJECT_ID          || '';
process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET      = process.env.FIREBASE_STORAGE_BUCKET      || '';
process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID = process.env.FIREBASE_MESSAGING_SENDER_ID || '';
process.env.EXPO_PUBLIC_FIREBASE_APP_ID              = process.env.FIREBASE_APP_ID              || '';
process.env.EXPO_PUBLIC_GEMINI_API_KEY               = process.env.GEMINI_API_KEY               || '';

const port = process.env.PORT || '5000';

const expo = spawn(
  'npx',
  ['expo', 'start', '--web', '--port', port, '--clear'],
  { stdio: 'inherit', env: process.env }
);

expo.on('exit', (code) => process.exit(code || 0));
