# Mobile App Setup Instructions

## Prerequisites
- Node.js and npm installed
- For iOS: Mac computer with Xcode installed
- For Android: Android Studio installed
- Apple Developer Account ($99/year) for App Store
- Google Play Developer Account ($25 one-time)

## Setup Steps

1. **Install dependencies:**
   \`\`\`bash
   npm install
   \`\`\`

2. **Build the web app:**
   \`\`\`bash
   npm run build:mobile
   \`\`\`

3. **Initialize Capacitor (first time only):**
   \`\`\`bash
   npx cap init
   npx cap add ios
   npx cap add android
   \`\`\`

4. **Open in native IDEs:**
   \`\`\`bash
   npm run open:ios     # Opens Xcode
   npm run open:android # Opens Android Studio
   \`\`\`

## Publishing to App Stores

### Apple App Store
1. Open project in Xcode
2. Configure signing & capabilities
3. Archive and upload to App Store Connect
4. Submit for review

### Google Play Store
1. Open project in Android Studio
2. Generate signed APK/Bundle
3. Upload to Google Play Console
4. Submit for review

## Development Workflow
- Make changes to Next.js code
- Run `npm run build:mobile` to update mobile apps
- Test in simulators/devices through Xcode/Android Studio
