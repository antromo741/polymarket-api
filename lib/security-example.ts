// lib/security-example.ts

/**
 * Security best practices for production
 */

// 1. NEVER expose credentials in client-side code
// ❌ BAD:
const apiKey = 'my-secret-key-12345';

// ✅ GOOD: Store in environment variables, access only from server
const apiKey = process.env.USER_API_KEY;

// 2. Encrypt credentials at rest in your database
import crypto from 'crypto';

function encryptCredentials(credentials: string, encryptionKey: string): string {
  const cipher = crypto.createCipher('aes-256-cbc', encryptionKey);
  let encrypted = cipher.update(credentials, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return encrypted;
}

function decryptCredentials(encryptedData: string, encryptionKey: string): string {
  const decipher = crypto.createDecipher('aes-256-cbc', encryptionKey);
  let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}

// 3. Rate limit your own endpoints
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

// Apply to routes: app.use('/api/', limiter);

// 4. Validate all user inputs
function validateOrder(price: number, size: number): boolean {
  if (price < 0.01 || price > 0.99) return false;
  if (size < 1) return false;
  if (!Number.isFinite(price) || !Number.isFinite(size)) return false;
  return true;
}

// 5. Use HTTPS only in production
if (process.env.NODE_ENV === 'production' && !req.secure) {
  return res.redirect('https://' + req.headers.host + req.url);
}