import {Alert, Platform, ToastAndroid} from 'react-native';

export const showMessage = (message: string) => {
  if (Platform.OS === 'android') {
    ToastAndroid.showWithGravity(
      message,
      ToastAndroid.LONG,
      ToastAndroid.CENTER,
    );
  } else {
    Alert.alert(message);
  }
};

export const showError = (error: unknown) =>
  showMessage(error instanceof Error ? error.message : 'Ocurrió un error.');
