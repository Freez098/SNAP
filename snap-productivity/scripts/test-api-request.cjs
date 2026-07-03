const { SignJWT } = require('jose');
const http = require('http');

const JWT_SECRET = new TextEncoder().encode(
  "SNAP-super-secret-jwt-key-2026-please-change-this-in-production"
);

const COOKIE_NAME = "snap_token";
const TOKEN_EXPIRY = "7d";

async function signToken(payload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(TOKEN_EXPIRY)
    .sign(JWT_SECRET);
}

async function run() {
  try {
    const token = await signToken({ userId: 15, email: 'clean@example.com' });
    console.log("Generated Token:", token.substring(0, 20) + "...");

    const options = {
      hostname: 'localhost',
      port: 3000,
      path: '/api/learning/activity',
      method: 'POST',
      headers: {
        'Cookie': `${COOKIE_NAME}=${token}`,
        'Content-Type': 'application/json'
      }
    };

    console.log("Sending POST request to /api/learning/activity...");
    const req = http.request(options, (res) => {
      let data = '';
      console.log(`Status Code: ${res.statusCode}`);
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        console.log("Response Body:", data);
      });
    });

    req.on('error', (err) => {
      console.error("HTTP request error:", err);
    });

    req.end();
  } catch (err) {
    console.error("Error signing token or making request:", err);
  }
}

run();
