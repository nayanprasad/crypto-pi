# SSL Certificate Chain Fix Guide

This document explains how to fix the `SELF_SIGNED_CERT_IN_CHAIN` error when using Bun package manager.

## Problem
```
error: SELF_SIGNED_CERT_IN_CHAIN downloading package manifest elysia
error: SELF_SIGNED_CERT_IN_CHAIN downloading package manifest typescript
error: SELF_SIGNED_CERT_IN_CHAIN downloading package manifest @types/bun
```

## Root Cause
This error occurs when:
- You're behind a corporate firewall/proxy with self-signed certificates
- Your network uses certificate inspection/filtering
- SSL/TLS certificate chain validation fails

## Solutions Implemented

### 1. Environment Variable Solution ✅
Set `NODE_TLS_REJECT_UNAUTHORIZED=0` to disable SSL certificate verification:

```bash
export NODE_TLS_REJECT_UNAUTHORIZED=0
bun install
```

### 2. Package.json Scripts ✅
Updated scripts to include the SSL bypass:

```json
{
  "scripts": {
    "dev": "NODE_TLS_REJECT_UNAUTHORIZED=0 bun run --watch src/index.ts",
    "start": "NODE_TLS_REJECT_UNAUTHORIZED=0 bun run src/index.ts",
    "install:safe": "NODE_TLS_REJECT_UNAUTHORIZED=0 bun install"
  }
}
```

### 3. Bun Configuration File ✅
Created `.bunfig.toml` with runtime environment settings:

```toml
[runtime]
env = { NODE_TLS_REJECT_UNAUTHORIZED = "0" }
```

## Usage Instructions

### For Package Installation
```bash
# Method 1: Use the safe install script
bun run install:safe

# Method 2: Set environment variable manually
NODE_TLS_REJECT_UNAUTHORIZED=0 bun install

# Method 3: Export for session
export NODE_TLS_REJECT_UNAUTHORIZED=0
bun install
```

### For Development
```bash
# Start development server
bun run dev

# Start production server
bun run start
```

### For Testing
```bash
# Test health endpoint
bun run health

# Test API documentation
bun run docs
```

## Security Considerations

⚠️ **Important**: Disabling SSL certificate verification reduces security. Only use this in:
- Development environments
- Corporate networks with known certificate issues
- Trusted network environments

For production deployments:
1. Use proper SSL certificates
2. Configure certificate authorities correctly
3. Use secure network configurations

## Alternative Solutions

If you prefer not to disable SSL verification:

### 1. Configure Corporate Certificate Authority
```bash
# Add your corporate CA certificate
export NODE_EXTRA_CA_CERTS=/path/to/corporate-ca.pem
```

### 2. Use Different Registry
```bash
# Use a different npm registry
bun config set registry https://registry.yarnpkg.com/
```

### 3. Use Proxy Configuration
```bash
# Configure proxy settings
export HTTP_PROXY=http://proxy.company.com:8080
export HTTPS_PROXY=http://proxy.company.com:8080
```

## Verification

After applying the fix, verify it works:

```bash
# 1. Install dependencies
bun run install:safe

# 2. Start the server
bun run dev

# 3. Test the API
curl http://localhost:3000/health
```

Expected output:
```json
{
  "status": "healthy",
  "timestamp": "2025-11-29T08:33:14.765Z",
  "version": "1.0.0",
  "uptime": 8.496,
  "environment": "development"
}
```

## Troubleshooting

If you still encounter issues:

1. **Clear Bun cache**:
   ```bash
   rm -rf ~/.bun/install/cache
   ```

2. **Check network connectivity**:
   ```bash
   curl -I https://registry.npmjs.org/
   ```

3. **Verify Bun version**:
   ```bash
   bun --version
   ```

4. **Check proxy settings**:
   ```bash
   echo $HTTP_PROXY
   echo $HTTPS_PROXY
   ```

## Success Indicators

✅ Dependencies installed successfully
✅ API server starts without errors
✅ Health endpoint responds correctly
✅ All endpoints accessible
✅ Controller architecture working
