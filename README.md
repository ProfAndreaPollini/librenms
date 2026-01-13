# LibreNMS Client

A modern, type-safe TypeScript client for the [LibreNMS API](https://docs.librenms.org/API/).

## Features

- 🚀 **Modern**: Built with TypeScript for full type safety.
- 📦 **Universal**: Works in Node.js and Modern Browsers.
- 🛠 **Dual Build**: Supports both ESM and CommonJS.
- 🧪 **Tested**: Comprehensive test suite using Vitest.

## Installation

```bash
npm install librenms-client
```

## Usage

```typescript
import { LibreNMS } from 'librenms-client';

const client = new LibreNMS({
  url: 'https://librenms.example.com',
  token: 'YOUR_API_TOKEN',
});

// Get all devices
const devices = await client.getDevices();
console.log(devices);
```

## JSON Output for CommonJS

```javascript
const { LibreNMS } = require('librenms-client');

const client = new LibreNMS({
  url: 'https://librenms.example.com',
  token: 'YOUR_API_TOKEN',
});

client.getDevices().then(devices => {
  console.log(devices);
});
```

## Development

```bash
# Install dependencies
npm install

# Build the project
npm run build

# Run tests
npm test

# Lint code
npm run lint
```

## License

ISC
