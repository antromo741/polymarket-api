/**
 * RevShare allows you to charge fees on top of Polymarket's base fees
 * Available at Verified tier and above
 */

// In your builder configuration, you can specify custom fee parameters
// These get passed to the CLOB and collected on your behalf

const builderConfigWithRevShare = {
  // Your builder authentication
  localBuilderCreds: {
    key: process.env.POLY_BUILDER_API_KEY,
    secret: process.env.POLY_BUILDER_SECRET,
    passphrase: process.env.POLY_BUILDER_PASSPHRASE,
  },
  // RevShare configuration (consult Polymarket docs for current parameters)
  // This is where you'd specify your fee structure
};

/**
 * At Partner tier, you can negotiate custom splits on base fees
 * This is serious revenue if you're routing significant volume
 */