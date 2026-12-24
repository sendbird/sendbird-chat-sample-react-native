import {useRootContext} from '../contexts/RootContext';
import {Image, Platform, ScrollView, StyleSheet, View} from 'react-native';
import {Button, Text, TextInput, useAlert, useUIKitTheme} from '@sendbird/uikit-react-native-foundation';
import React, {useEffect, useRef, useState} from 'react';
import {isCacheRestrictedError} from '../libs/utils';
import {logger} from '../libs/logger';
import {authHandler} from '../libs/auth';
import {permissionHandler} from '../libs/permissions';
import messaging from '@react-native-firebase/messaging';

const ConnectScreen = () => {
  const {sdk, setUser} = useRootContext();
  const {colors} = useUIKitTheme();
  const {alert} = useAlert();

  const [connecting, setConnecting] = useState(false);
  const [state, setState] = useState({
    id: 'ReactNative-' + Platform.OS,
    nickname: 'ReactNative-' + Platform.OS,
    accessToken: '',
  });
  const isEdited = useRef(false);

  const onChange = (values: Partial<typeof state>) => {
    isEdited.current = true;
    setState(prev => ({...prev, ...values}));
  };

  // Connect manually with the given user information
  const onPressConnect = async () => {
    const userId = state.id.trim();
    const accessToken = state.accessToken.trim();
    if (!userId || !accessToken) {
      alert({title: 'Cannot connect', message: 'Enter a user ID and an access token.'});
      return;
    }
    await connect(userId, state.nickname, accessToken);
  };

  // Fill in the user who connected last. The access token isn't stored, so enter it each time the app starts.
  useEffect(() => {
    authHandler.getStoredUser().then(user => {
      if (user && !isEdited.current) {
        setState(prev => ({...prev, id: user.userId, nickname: user.nickname}));
      }
    });
  }, []);

  const connect = async (userId: string, nickname: string, accessToken: string) => {
    logger.log('try connect');
    try {
      setConnecting(true);
      const user = await sdk.connect(userId, accessToken);
      setUser(user);
      logger.log('connected');

      const postConnect: Array<PromiseLike<void>> = [];
      postConnect.push(authHandler.storeUser({userId, nickname}));
      postConnect.push(
        sdk.updateCurrentUserInfo({nickname}).then(updatedUser => {
          // Ignore the response if this login has already ended.
          setUser(current => (current === user ? updatedUser : current));
        }),
      );
      postConnect.push(
        permissionHandler.requestPermissions().then(async ({notification}) => {
          if (notification) {
            if (Platform.OS === 'android') {
              const token = await messaging()
                .getToken()
                .catch(err => {
                  logger.error('messaging().getToken() failed', err);
                  return null;
                });
              if (token) {
                await sdk.registerFCMPushTokenForCurrentUser(token);
                logger.log('fcm token registered', token);
              } else {
                logger.warn('Cannot get fcm token, please check your `android/app/google-services.json`');
              }
            }
            if (Platform.OS === 'ios') {
              const token = await messaging()
                .getAPNSToken()
                .catch(err => {
                  logger.error('messaging().getAPNSToken() failed', err);
                  return null;
                });
              if (token) {
                await sdk.registerAPNSPushTokenForCurrentUser(token);
                logger.log('apns token registered', token);
              } else {
                logger.warn('Cannot get apns token, please check your `ios/GoogleService-Info.plist`');
              }
            }
          }
        }),
      );
      Promise.allSettled(postConnect);
    } catch (e) {
      if (sdk.isCacheEnabled && sdk.currentUser) {
        if (isCacheRestrictedError(e)) {
          logger.log('connect failure and getting cache restricted error, clear cache');
          sdk.clearCachedData();
        } else {
          setUser(sdk.currentUser);
          logger.log('connected with offline mode');
          return;
        }
      }
      alert({title: 'Cannot connect', message: e instanceof Error ? e.message : 'Please try again.'});
    } finally {
      setConnecting(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.logoContainer}>
        <Image source={require('../assets/logo.png')} style={styles.logo} resizeMode={'contain'} />
        <Text style={styles.subtitle}>Powered by React Native</Text>
      </View>

      <Text caption3 color={colors.onBackground02}>
        {'User ID'}
      </Text>
      <TextInput placeholder={'Required'} value={state.id} onChangeText={id => onChange({id})} style={styles.input} />
      <Text caption3 color={colors.onBackground02}>
        {'Nickname'}
      </Text>
      <TextInput placeholder={'Optional'} value={state.nickname} onChangeText={nickname => onChange({nickname})} style={styles.input} />
      <Text caption3 color={colors.onBackground02}>
        {'Access token'}
      </Text>
      <TextInput
        placeholder={'Required'}
        value={state.accessToken}
        onChangeText={accessToken => onChange({accessToken})}
        secureTextEntry
        autoCapitalize={'none'}
        autoCorrect={false}
        style={styles.input}
      />
      <Button onPress={onPressConnect} disabled={connecting}>
        {connecting ? 'Connecting...' : 'Connect'}
      </Button>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 24,
  },
  logoContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 32,
  },
  logo: {
    width: 220,
    height: 50,
  },
  subtitle: {
    color: '#999',
    fontSize: 16,
    marginVertical: 4,
  },
  input: {
    marginBottom: 12,
  },
});

export default ConnectScreen;
