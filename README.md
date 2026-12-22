# Sendbird React Native Hook + Local caching sample

Sendbird React Native sample using [Sendbird SDK](https://github.com/sendbird/sendbird-chat-sdk-javascript).

## Prerequisite

- [Node](https://nodejs.org/en/)
- [Yarn](https://yarnpkg.com//) or [NPM](https://www.npmjs.com/)
- [Cocoapods](https://cocoapods.org/)
- [XCode](https://developer.apple.com/xcode)
- [XCode Command Line Tools](https://reactnative.dev/docs/environment-setup#xcode)
- [Android Studio](https://developer.android.com/studio/) (+Android SDK/Google API)

> **Note**: Make sure you have completed the [React Native - Environment Setup](https://reactnative.dev/docs/environment-setup) instructions till "Creating a new application" step, before proceeding.

## Set up your Sendbird application

Replace the value of `APP_ID` in `App.tsx` with your Sendbird application ID.
To get the ID of your Sendbird application, sign in to your dashboard, select the application, go to **Settings > Application > General**, and then check the **Application ID**.

### Allow the sample to connect
For security, new Sendbird applications turn off two things by default: logging in without an access token, and retrieving the user list. This sample needs the user list, and needs the first one only if you log in without a token. Turn them on only in a **test application**.

In the [Sendbird Dashboard](https://dashboard.sendbird.com), select your application, go to **Settings > Application > Security**, and change:

1. **Access token permission**: select **Read & Write** to log in with only a user ID. You don't need this if you enter an access token.
2. **Access control list**: turn on **Allow retrieving user list**, so the sample can show users to invite.

Select **Save** in each section.

Or use the [Sendbird CLI](https://tools.docs.sendbird.com/readme/quickstart) 0.7.0 or later, which requires Node.js 22.23.4+ (22.x) or 24.22.1+ (24.x). In `sendbird setup`, select your **test application** and save it as the default, because the next commands change that application. If you log in with an access token, skip the `auth-policy` command.

```bash
npm install -g @sendbird/cli@latest
sendbird setup
sendbird app auth-policy set --guest-user-policy 0 --yes
sendbird app sdk-acl set --allow-user-list-from-sdk true --yes
```

To turn them off again, run the last two commands with `--guest-user-policy 2` and `--allow-user-list-from-sdk false`.

A user who has been issued a token always needs it, so to log in without a token, use a user ID that has none.

> **Warning**: With these settings, anyone who has your application ID can log in as any user who has no token, and can list your users. Don't use them in production. Select **Deny login**, turn off **Allow retrieving user list**, and authenticate users with a token.

## Run the sample

1. Install required packages

```bash
yarn install
```

2. (iOS only) Pod install

```bash
cd ios
pod install
pod update
```

3. Start **Metro**, the JavaScript _bundler_ that ships _with_ React Native.

To start Metro, run the following command from the _root_ of your React Native project:

```bash
yarn start
```

4. Start your Application

```bash
#For Android
yarn android

#For iOS
yarn ios
```

## Push notifications

To receive push notifications, you'll need to configure the following:

- Modify the bundle ID and application ID of your project to match your Firebase project.
- Replace the sample app's Google service files (`google-services.json` and `GoogleService-Info.plist`) with your Firebase project files.
- Set up credentials in Sendbird Dashboard under `Settings > Chat > Push notifications`.

For more information, you can follow these setup guides:

- [FCM Setup](https://docs.sendbird.com/docs/chat/sdk/v4/android/push-notifications/managing-push-notifications/set-up-push-notifications-for-fcm)
- [APNs Setup](https://docs.sendbird.com/docs/chat/sdk/v4/ios/push-notifications/configuring-preferences/register-push-notification-credentials)

> **NOTE:**
> On Android, push notifications are delivered via FCM, while on iOS, they are delivered via APNs.
>
> In Android, notifications are sent as data-only, and only the payload is received in the background. To display this in the System notification UI, you need to use libraries like Notifee.
>
> On iOS, notifications are sent as notification with alert, and the system handles them for display in the System notification UI without additional processing. If you want to preprocess them before they are displayed, enable mutable-content settings in Sendbird Dashboard and set up [Notification-extensions](https://developer.apple.com/documentation/usernotifications/modifying_content_in_newly_delivered_notifications).

## Troubleshooting

1. General
   - After each of these you might want to rebuild the project and run\*
   - You can run `yarn clean` from root directory, this might help to solve some issues and clean old builds
   - Sometimes it is advised to delete yarn.lock, but we do not recommend it for compatibility issues, do it at your own risk
   - Make sure you have prerequisite software installed before your run this app, they can be found here: https://reactnative.dev/docs/environment-setup
   - Sometimes deleting node_modules folder and reinstalling the dependencies again helps
2. iOS
   - Clean the build Cmd+Shift+K, also just rebuilding without cleaning the build can work sometimes
   - Do `pod update` and then `pod install` in the ios/ folder
   - Delete the ios/build folder
   - It is better not to change any build phases, rules, settings in XCode, as it may cause further issues
   - It is better to not update packages in package.json, or ios/Pods, or Android packages versions
     - Or do it very carefully
   - If you have an issue/error try to Google that and follow the instructions
3. Android
   - If you run on real device, check if everything installed and especially Android studio
   - Check if your device is visible by `adb devices`, sometimes it may not work or have lags. In this case call: `adb kill-server` and `adb start-server`
   - You might build the project using `npx react-native run-android`, but if it fails you might need to run it with Android studio
   - If you can't load bundle from 8081 port, run `adb reverse tcp:8081 tcp:8081` and restart app.
