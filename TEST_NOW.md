# Test Your App - Quick Guide

Follow these steps to test Marriott Voyage right now.

---

## Step 1: Open the App (2 minutes)

### On iOS Simulator
1. Press `i` in the terminal where Expo is running
2. Wait for simulator to open and app to load
3. If you see errors, check the terminal

### On Android Emulator
1. Press `a` in the terminal where Expo is running
2. Wait for emulator to open and app to load
3. If you see errors, check the terminal

### On Physical Device
1. Install Expo Go app from App Store/Play Store
2. Scan the QR code in terminal
3. App will open in Expo Go

---

## Step 2: Quick Test (15 Minutes)

### Test 1: App Launches ✅
- [ ] App opens without crashing
- [ ] You see a login or welcome screen
- [ ] No error messages

**If it crashes**: Check terminal for error messages, fix TypeScript errors

### Test 2: Navigation Works ✅
- [ ] Can tap buttons
- [ ] Screens transition smoothly
- [ ] Back navigation works
- [ ] No blank screens

**If navigation broken**: Check that all screens are properly exported

### Test 3: Demo Data (If Implemented) ✅
- [ ] Can access Developer Settings
- [ ] Can enable Demo Mode
- [ ] Can seed demo data
- [ ] Data appears in app

**How to seed data**:
1. Navigate to Settings (if you have it)
2. Find "Developer Options"
3. Toggle "Enable Demo Mode"
4. Tap "Seed All Demo Data"
5. Wait for confirmation

### Test 4: Quick Login (If Implemented) ✅
- [ ] Floating ⚡ button appears (bottom right)
- [ ] Tap opens quick login panel
- [ ] Can select Sarah Chen
- [ ] Logs in automatically

**Demo credentials**:
- Email: sarah.chen@demo.com
- Password: demo123

---

## Step 3: Test Core Features (20 Minutes)

### Authentication
- [ ] Can create account (if not using demo login)
- [ ] Can login with email/password
- [ ] Can logout
- [ ] Session persists (close and reopen app)

### Profile
- [ ] Profile screen loads
- [ ] Shows user info
- [ ] Can edit profile (if implemented)
- [ ] Changes save

### Feed/Discovery
- [ ] Feed tab accessible
- [ ] Posts/content loads
- [ ] Can scroll through items
- [ ] Pull to refresh works
- [ ] Can tap items for details

### Events (If Implemented)
- [ ] Events tab accessible
- [ ] Events list loads
- [ ] Can view event details
- [ ] Can book event (or tap Book Now button)

### Messages (If Implemented)
- [ ] Messages tab accessible
- [ ] Chat list loads
- [ ] Can open a conversation
- [ ] Can send a message

### Settings
- [ ] Settings tab accessible
- [ ] Settings screen loads
- [ ] Toggles work
- [ ] Can logout

---

## Step 4: Test Error Handling (10 Minutes)

### Test Offline Mode
1. Turn on Airplane Mode on device
2. Try to load data
3. **Expected**: See offline message or cached data
4. Turn Airplane Mode off
5. **Expected**: App reconnects automatically

### Test Form Validation (If Forms Exist)
1. Try to submit empty form
2. **Expected**: See validation errors
3. Enter invalid email
4. **Expected**: See "Invalid email" error
5. Enter valid data
6. **Expected**: Form submits successfully

### Test Error Boundary
1. If you can trigger an error (like accessing undefined data)
2. **Expected**: See error screen, not app crash
3. Tap "Try Again"
4. **Expected**: App recovers

---

## Step 5: Check for Issues

### Common Issues & Fixes

**Issue: App won't start**
```bash
# Clear cache and restart
rm -rf node_modules
npm install
npx expo start --clear
```

**Issue: TypeScript errors**
```bash
# Check for errors
npx tsc --noEmit

# Fix errors in code, then restart
```

**Issue: Metro bundler stuck**
```bash
# Kill Metro and restart
lsof -ti:8081 | xargs kill -9
npx expo start --clear
```

**Issue: Module not found**
```bash
# Install missing dependency
npm install [module-name]
# or for Expo SDK modules
npx expo install [module-name]
```

**Issue: Firebase not working**
- Check `.env` file exists
- Check Firebase credentials are correct
- Check internet connection
- Check Firebase console for issues

**Issue: App is blank/white screen**
- Check App.tsx is exporting correctly
- Check for JavaScript errors in terminal
- Check ErrorBoundary is working
- Add console.log to see where it's failing

---

## Step 6: Document Bugs

If you find bugs, document them:

### Bug Template
```markdown
**Bug #**: [number]
**Priority**: P0/P1/P2/P3
**Screen**: [screen name]
**Description**: [what's wrong]

**Steps to Reproduce**:
1. [step 1]
2. [step 2]
3. [step 3]

**Expected**: [what should happen]
**Actual**: [what actually happens]

**Screenshot**: [if applicable]

**Fix**: [how to fix or next steps]
```

### Add to BUG_TRACKER.md
- Open `BUG_TRACKER.md`
- Add bug in appropriate priority section
- Include all details
- Track status as you fix

---

## Testing Checklist

Use this checklist as you test:

### Critical (Must Work for Demo)
- [ ] App launches
- [ ] Can login/authenticate
- [ ] Main navigation works
- [ ] Core screens load
- [ ] No crashes during basic usage

### Important (Should Work)
- [ ] All tabs accessible
- [ ] Data loads correctly
- [ ] Forms work
- [ ] Validation works
- [ ] Error messages are friendly

### Nice to Have (Test if Time)
- [ ] Animations smooth
- [ ] Images load
- [ ] Offline mode works
- [ ] Network errors handled
- [ ] Loading states show

---

## Quick Commands Reference

```bash
# Start Expo
npx expo start

# Start with cleared cache
npx expo start --clear

# Start on specific port
npx expo start --port 8083

# Open iOS simulator
# (press 'i' in terminal after Expo starts)

# Open Android emulator
# (press 'a' in terminal after Expo starts)

# Check TypeScript errors
npx tsc --noEmit

# Install dependencies
npm install

# Install Expo SDK package
npx expo install [package-name]

# Kill Metro bundler
lsof -ti:8081 | xargs kill -9
```

---

## What to Look For

### ✅ Good Signs
- App opens smoothly
- Navigation is responsive
- Data loads (even if placeholder data)
- Error messages are clear
- No console errors
- Animations are smooth

### 🚨 Red Flags (Fix Immediately)
- App crashes on launch
- Blank white screen
- "Cannot find module" errors
- Unhandled promise rejections
- Raw error codes shown to user (e.g., "auth/wrong-password")
- Navigation completely broken

### ⚠️ Warning Signs (Fix Before Demo)
- Slow loading (>5 seconds)
- Janky animations
- Console warnings
- TypeScript errors
- Missing error handling
- No loading states

---

## After Testing

### If Everything Works ✅
Great! Now:
1. Run the full test suite (TESTING_CHECKLIST.md)
2. Test on physical device
3. Test the demo flow (DEMO_SCRIPT.md)
4. Practice your presentation

### If You Found Bugs 🐛
1. Prioritize bugs (P0 = blocks demo, P1 = visible in demo)
2. Fix P0 bugs immediately
3. Fix P1 bugs today
4. Document P2/P3 bugs for later
5. Re-test after fixes

---

## Next Steps

1. **Run Quick Test** - Use checklist above (15 min)
2. **Fix Critical Bugs** - P0 bugs first (varies)
3. **Run Full Test** - Use TESTING_CHECKLIST.md (2 hours)
4. **Test Demo Flow** - Use DEMO_SCRIPT.md (30 min)
5. **Practice Demo** - Rehearse presentation (1 hour)

---

## Resources

- [Testing Checklist](./TESTING_CHECKLIST.md) - Full test suite
- [Bug Tracker](./BUG_TRACKER.md) - Log bugs here
- [Testing Procedures](./TESTING_PROCEDURES.md) - How to test
- [Demo Script](./DEMO_SCRIPT.md) - Demo walkthrough
- [Error Handling Guide](./ERROR_HANDLING_GUIDE.md) - Fix errors

---

**Ready to test? Let's go! 🚀**

1. Make sure Expo is running (`npx expo start`)
2. Open app on simulator/device
3. Follow the Quick Test checklist above
4. Document any bugs you find
5. Fix critical issues
6. Re-test

**Good luck! You've got this! 💪**
