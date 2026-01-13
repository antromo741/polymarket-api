// lib/builder-config.ts

/**
 * Builder authentication for order attribution
 * This gets you on the Builder Leaderboard and eligible for rewards
 */

import { BuilderConfig, BuilderApiKeyCreds } from '@polymarket/builder-signing-sdk';

/**
 * For production: Remote signing (recommended)
 * Your builder credentials stay on your secure server
 */
export function createRemoteBuilderConfig(signingServerUrl: string) {
  return new BuilderConfig({
    remoteBuilderConfig: {
      url: signingServerUrl,  // e.g., https://your-server.com/sign
      // Optional: add authorization token
      // token: process.env.SIGNING_SERVER_TOKEN
    }
  });
}

/**
 * For testing: Local signing (credentials in this process)
 * DO NOT use in production client-side code
 */
export function createLocalBuilderConfig() {
  const builderCreds: BuilderApiKeyCreds = {
    key: process.env.POLY_BUILDER_API_KEY!,
    secret: process.env.POLY_BUILDER_SECRET!,
    passphrase: process.env.POLY_BUILDER_PASSPHRASE!,
  };

  return new BuilderConfig({
    localBuilderCreds: builderCreds
  });
}

/**
 * Example: Initialize CLOB client with builder attribution
 */
export function exampleWithBuilder() {
  /*
  const builderConfig = createRemoteBuilderConfig('https://your-server.com/sign');
  
  const client = new ClobClient(
    HOST,
    CHAIN_ID,
    signer,
    userApiCreds,
    signatureType,
    funderAddress,
    undefined,
    false,
    builderConfig  // <-- This adds order attribution
  );
  
  // All orders now attributed to your builder account
  // Shows up on leaderboard, eligible for rewards
  */
}