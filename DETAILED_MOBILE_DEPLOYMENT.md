# Detailed Mobile App Deployment Guide
## Fisheries Survey App - Android & iOS Deployment

### Prerequisites
Before starting, ensure you have:
- Node.js 18+ installed
- Git installed
- A Mac computer (required for iOS development)
- Xcode 14+ (for iOS)
- Android Studio (for Android)

---

## Phase 1: Environment Setup

### 1.1 Install Required Tools

**For iOS Development (Mac only):**
\`\`\`bash
# Install Xcode from Mac App Store
# Install Xcode Command Line Tools
xcode-select --install

# Install CocoaPods
sudo gem install cocoapods
\`\`\`

**For Android Development:**
\`\`\`bash
# Download and install Android Studio from developer.android.com
# During setup, install:
# - Android SDK
# - Android SDK Platform-Tools
# - Android Virtual Device (AVD)

# Add Android SDK to your PATH (add to ~/.zshrc or ~/.bash_profile)
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/tools
export PATH=$PATH:$ANDROID_HOME/tools/bin
export PATH=$PATH:$ANDROID_HOME/platform-tools
\`\`\`

### 1.2 Install Capacitor CLI Globally
\`\`\`bash
npm install -g @capacitor/cli
\`\`\`

---

## Phase 2: Project Build & Setup

### 2.1 Build Your Next.js App
\`\`\`bash
# Navigate to your project directory
cd your-fisheries-app

# Install dependencies (if not already done)
npm install

# Build the app for mobile deployment
npm run build:mobile

# Verify the 'out' directory was created with static files
ls -la out/
\`\`\`

### 2.2 Initialize Capacitor Platforms
\`\`\`bash
# Add iOS platform (Mac only)
npx cap add ios

# Add Android platform
npx cap add android

# Verify platforms were added
ls -la ios/ android/
\`\`\`

### 2.3 Copy Web Assets to Native Projects
\`\`\`bash
# Copy built web assets to native projects
npx cap copy

# Sync native dependencies
npx cap sync

# Verify assets were copied
ls -la ios/App/App/public/
ls -la android/app/src/main/assets/public/
\`\`\`

---

## Phase 3: iOS Development & Testing

### 3.1 Open iOS Project in Xcode
\`\`\`bash
# Open the iOS project in Xcode
npx cap open ios
\`\`\`

### 3.2 Configure iOS Project in Xcode

**App Configuration:**
1. Select your project in the navigator
2. Under "General" tab:
   - Set **Display Name**: "Fisheries Survey"
   - Set **Bundle Identifier**: "com.yourname.fisheries-survey"
   - Set **Version**: "1.0.0"
   - Set **Build**: "1"
   - Choose **Deployment Target**: iOS 13.0+

**Signing & Capabilities:**
1. Select your development team
2. Enable automatic signing
3. Add capabilities:
   - Camera (for fish documentation)
   - Location Services (for GPS coordinates)

**Info.plist Permissions:**
Add these privacy descriptions:
\`\`\`xml
<key>NSCameraUsageDescription</key>
<string>This app uses the camera to document fish species during surveys.</string>
<key>NSLocationWhenInUseUsageDescription</key>
<string>This app uses location services to record GPS coordinates of survey sites.</string>
\`\`\`

### 3.3 Test on iOS Simulator
1. Select a simulator (iPhone 14 Pro recommended)
2. Click the "Play" button to build and run
3. Test key features:
   - Site creation with GPS
   - Camera functionality
   - Data entry forms
   - Offline storage

### 3.4 Test on Physical iOS Device
1. Connect your iPhone via USB
2. Select your device in Xcode
3. Build and run
4. Test in real field conditions

---

## Phase 4: Android Development & Testing

### 4.1 Open Android Project in Android Studio
\`\`\`bash
# Open the Android project
npx cap open android
\`\`\`

### 4.2 Configure Android Project

**App Configuration:**
1. Open `android/app/build.gradle`
2. Update:
   - `applicationId "com.yourname.fisheries.survey"`
   - `versionCode 1`
   - `versionName "1.0.0"`

**Permissions (android/app/src/main/AndroidManifest.xml):**
\`\`\`xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />
\`\`\`

### 4.3 Test on Android Emulator
1. Create an AVD (Android Virtual Device):
   - Tools → AVD Manager → Create Virtual Device
   - Choose Pixel 6 Pro with API 33+
2. Run the emulator
3. Click "Run" in Android Studio
4. Test all features

### 4.4 Test on Physical Android Device
1. Enable Developer Options on your Android device
2. Enable USB Debugging
3. Connect via USB
4. Select your device and run

---

## Phase 5: App Store Preparation

### 5.1 Create App Store Assets

**App Icons (create multiple sizes):**
- iOS: 1024x1024 (App Store), 180x180 (iPhone), 167x167 (iPad)
- Android: 512x512 (Play Store), 192x192 (launcher)

**Screenshots:**
- iPhone: 6.7", 6.5", 5.5" displays
- iPad: 12.9", 11" displays  
- Android: Phone and tablet sizes

**App Store Descriptions:**
\`\`\`
Title: Fisheries Survey - Electrofishing Data Collection

Description:
Professional electrofishing depletion survey application for fisheries biologists and students. Record detailed survey data, document fish species, calculate population estimates, and export data for analysis.

Features:
• GPS-enabled survey site management
• Detailed fish species documentation with camera
• Electrofishing pass data recording
• Population estimation calculations (Zippin method)
• Offline data storage for remote field work
• Professional data export (CSV, Excel)
• Pacific Northwest fish species reference guide

Perfect for:
• Technical college fisheries programs
• Professional biologists
• Research institutions
• Field survey teams
\`\`\`

### 5.2 Developer Account Setup

**Apple Developer Program:**
1. Visit developer.apple.com
2. Enroll in Apple Developer Program ($99/year)
3. Complete identity verification
4. Accept agreements

**Google Play Console:**
1. Visit play.google.com/console
2. Create developer account ($25 one-time fee)
3. Complete identity verification

---

## Phase 6: App Store Submission

### 6.1 iOS App Store Submission

**Build for Distribution:**
1. In Xcode, select "Any iOS Device"
2. Product → Archive
3. Upload to App Store Connect

**App Store Connect:**
1. Create new app listing
2. Upload screenshots and metadata
3. Set pricing (Free recommended)
4. Submit for review

**Review Process:**
- Typically 1-7 days
- Apple will test core functionality
- Address any rejection feedback

### 6.2 Google Play Store Submission

**Build Release APK:**
1. In Android Studio: Build → Generate Signed Bundle/APK
2. Create keystore for signing
3. Build release AAB (Android App Bundle)

**Play Console:**
1. Create new app listing
2. Upload AAB file
3. Complete store listing with screenshots
4. Set content rating and pricing
5. Submit for review

**Review Process:**
- Typically 1-3 days
- Google will scan for policy violations
- Address any issues

---

## Phase 7: Post-Launch

### 7.1 App Updates
\`\`\`bash
# When you make changes to your web app:
npm run build:mobile
npx cap copy
npx cap sync

# Then rebuild in Xcode/Android Studio and resubmit
\`\`\`

### 7.2 Analytics & Monitoring
- Monitor crash reports in Xcode/Play Console
- Track user feedback and reviews
- Plan feature updates based on usage

---

## Troubleshooting Common Issues

**Build Errors:**
- Clear derived data: Xcode → Preferences → Locations → Derived Data → Delete
- Clean build: Product → Clean Build Folder
- Update Capacitor: `npm update @capacitor/core @capacitor/cli`

**Permission Issues:**
- Ensure all required permissions are in Info.plist/AndroidManifest.xml
- Test permission prompts on real devices

**Camera Not Working:**
- Verify camera permissions
- Test on physical device (simulators have limited camera support)

**GPS Issues:**
- Enable location services in device settings
- Test outdoors for better GPS signal

---

## Support Resources

- Capacitor Documentation: capacitorjs.com/docs
- iOS Human Interface Guidelines: developer.apple.com/design/human-interface-guidelines
- Android Design Guidelines: material.io/design
- App Store Review Guidelines: developer.apple.com/app-store/review/guidelines

---

**Estimated Timeline:**
- Setup & Development: 2-3 days
- Testing & Refinement: 1-2 days  
- App Store Submission: 1 day
- Review Process: 1-7 days (iOS), 1-3 days (Android)
- **Total: 1-2 weeks from start to published app**
