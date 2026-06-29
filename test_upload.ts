import { uploadFileToR2 } from './src/lib/uploadMedia';
import { readFileSync } from 'fs';

async function runTest() {
  console.log("Starting uploadMedia test...");

  // Polyfill File for Node.js
  const buffer = readFileSync('package.json');
  const file = new File([buffer], 'package.json', { type: 'application/json' });

  try {
    const url = await uploadFileToR2(file);
    console.log("Success! Upload URL:", url);
  } catch (err) {
    const error = err as Error;
    console.error("Test failed:", error.message);
  }
}

runTest();
