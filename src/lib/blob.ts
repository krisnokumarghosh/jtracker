// File: src/lib/blob.ts
// BLOB_READ_WRITE_TOKEN thakle explicitly pathai. Explicit token OIDC-er
// cheye priority pay, tai local development-e "OIDC not allowed for the
// development environment" error hoy na. Token na thakle (jemon Vercel-e
// shudhu OIDC env vars ache) SDK nijei OIDC use kore.
const token = process.env.BLOB_READ_WRITE_TOKEN;

export const blobAuth = token ? { token } : {};
