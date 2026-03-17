# Agency OS Mobile Companion (Expo)

This is the native mobile extension for the Agency OS platform.

## Setup & Running

1. **Install Dependencies**:
   ```bash
   cd mobile
   npm install
   ```

2. **Configure API URL**:
   Ensure `mobile/services/api.ts` points to your development machine's local IP address if testing on a physical device.
   ```typescript
   const API_URL = 'http://YOUR_LOCAL_IP:3000/api';
   ```

3. **Start Expo**:
   ```bash
   npx expo start
   ```

4. **Open on Device**:
   - Use the **Expo Go** app on iOS/Android.
   - Scan the QR code from the terminal.

## Core Features
- **Dashboard**: Real-time operational metrics.
- **Clock-In/Out**: Native presence tracking with haptic feedback.
- **Minimalist Aesthetic**: Ported from the web platform's monochrome-minimalist system.
