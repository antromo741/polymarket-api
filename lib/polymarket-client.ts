// lib/polymarket-client.ts

/**
 * Polymarket CLOB Client initialization for trading operations.
 * This demonstrates the complete authentication flow.
 * 
 * NOT EXECUTED IN THIS DEMO - for educational purposes.
 */

import { ClobClient } from '@polymarket/clob-client';
import { Wallet } from 'ethers';
import { BuilderConfig } from '@polymarket/builder-signing-sdk';

const HOST = 'https://clob.polymarket.com';
const CHAIN_ID = 137; // Polygon mainnet

/**
 * STEP 1: Initialize client with signer (L1 Authentication)
 * This allows you to create/derive API credentials
 */
export async function initializeL1Client(privateKey: string) {
  const signer = new Wallet(privateKey);
  
  // Create client with just the signer
  const client = new ClobClient(HOST, CHAIN_ID, signer);
  
  return { client, signer };
}

/**
 * STEP 2: Derive or create API credentials (L2 Credentials)
 * These are generated from your wallet's private key
 * Store these securely - you'll use them for all trading operations
 */
export async function getApiCredentials(client: ClobClient) {
  // This method derives existing credentials or creates new ones
  // It signs an EIP-712 message with your private key
  const apiCreds = await client.createOrDeriveApiKey();
  
  console.log('API Credentials (store these securely):');
  console.log('API Key:', apiCreds.apiKey);
  console.log('Secret:', apiCreds.secret);
  console.log('Passphrase:', apiCreds.passphrase);
  
  // In production, encrypt and store in your database
  // NEVER store in plain text
  // NEVER expose to the client
  
  return apiCreds;
}

/**
 * STEP 3: Initialize authenticated trading client (L2 Authentication)
 * This is what you use for actual trading operations
 */
export function initializeAuthenticatedClient(
  signer: Wallet,
  apiCredentials: {
    apiKey: string;
    secret: string;
    passphrase: string;
  },
  signatureType: 0 | 1 | 2,
  funderAddress: string,
  builderConfig?: BuilderConfig
) {
  /**
   * Signature Types:
   * 0 = EOA (standard wallet, you pay gas)
   * 1 = POLY_PROXY (Magic Link users)
   * 2 = GNOSIS_SAFE (recommended - gasless via relayer)
   */
  
  const client = new ClobClient(
    HOST,
    CHAIN_ID,
    signer,
    apiCredentials,      // L2 auth: API key, secret, passphrase
    signatureType,       // Wallet type
    funderAddress,       // Where funds are held
    undefined,           // Additional params (optional)
    false,               // Signer sets infra fee (keep false)
    builderConfig        // Builder attribution (optional)
  );
  
  return client;
}

/**
 * Complete example flow (commented out)
 */
export async function exampleAuthFlow() {
  /*
  // 1. User connects wallet or provides private key
  const privateKey = process.env.PRIVATE_KEY!;
  const { client: l1Client, signer } = await initializeL1Client(privateKey);
  
  // 2. Derive API credentials (one-time operation)
  const credentials = await getApiCredentials(l1Client);
  
  // Store credentials securely in your database
  await storeCredentialsInDatabase(signer.address, credentials);
  
  // 3. For subsequent sessions, retrieve credentials and create trading client
  const storedCreds = await getCredentialsFromDatabase(signer.address);
  
  // 4. Initialize with Type 2 (Safe wallet) for gasless trading
  const tradingClient = initializeAuthenticatedClient(
    signer,
    storedCreds,
    2,                    // Signature type: Gnosis Safe
    funderAddress,        // Safe wallet address (deployed via relayer)
    builderConfig         // Your builder attribution
  );
  
  // 5. Now you can trade!
  const order = await tradingClient.createAndPostOrder({
    tokenID: "123456",
    price: 0.65,
    size: 100,
    side: Side.BUY
  });
  
  console.log('Order placed:', order.orderID);
  */
}