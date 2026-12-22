import React, {useEffect, useState} from 'react';
import {
  Keyboard,
  Text,
  View,
  TextInput,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Image,
  StyleSheet,
  useColorScheme,
} from 'react-native';
import ModalSelector from 'react-native-modal-selector';
import {
  faSignInAlt,
  faUser,
  faUserTie,
} from '@fortawesome/free-solid-svg-icons';
import EncryptedStorage from 'react-native-encrypted-storage';
import {login, selectUser, User} from '../api';
import {showError} from '../message';
import Footer from './Footer';
import LoginButton, {LoginButtonContent} from './LoginButton';
import LargeLogo from '../assets/ivalo-large.png';
import LargeLogoWhite from '../assets/ivalo-large-white.png';

interface LoginProps {
  onLogin: (token: string, user: string) => void;
}

export default function Login({onLogin}: LoginProps) {
  const isDark = useColorScheme() === 'dark';
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // While there is no user selected, this token is only good to select one
  const [temporalToken, setTemporalToken] = useState('');
  const [users, setUsers] = useState<User[]>([]);

  const saveSession = async (token: string, user: string) => {
    await EncryptedStorage.setItem('TOKEN', token);
    await EncryptedStorage.setItem('USER', user);
    onLogin(token, user);
  };

  const handleLogin = async () => {
    Keyboard.dismiss();
    setLoading(true);
    try {
      const {Token, Users} = await login(email, password);
      if (Users.length === 1) {
        await saveSession(Token, Users[0].name);
        return;
      }
      setTemporalToken(Token);
      setUsers(Users);
    } catch (error) {
      showError(error);
    }
    setLoading(false);
  };

  const handleSelectUser = async (id: number) => {
    setLoading(true);
    try {
      const {Token, User: user} = await selectUser(id, temporalToken);
      await saveSession(Token, user.name);
    } catch (error) {
      showError(error);
      setLoading(false);
    }
  };

  useEffect(() => {
    const listeners = [
      Keyboard.addListener('keyboardDidShow', () => setKeyboardVisible(true)),
      Keyboard.addListener('keyboardDidHide', () => setKeyboardVisible(false)),
    ];
    return () => listeners.forEach(listener => listener.remove());
  }, []);

  const [mainUser, ...otherUsers] = users;

  return (
    <KeyboardAvoidingView behavior="height">
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.subContainer}>
          <View
            style={[styles.card, isKeyboardVisible && styles.cardWithKeyboard]}>
            {!mainUser && (
              <>
                <Image
                  source={isDark ? LargeLogoWhite : LargeLogo}
                  resizeMode="center"
                  style={[
                    styles.logo,
                    isKeyboardVisible && styles.logoWithKeyboard,
                  ]}
                />
                <Text style={styles.inputLabel}>Email</Text>
                <TextInput
                  selectionColor="#000000"
                  style={styles.input}
                  maxLength={255}
                  autoCorrect={false}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  textContentType="emailAddress"
                  editable={!loading}
                  onChangeText={setEmail}
                />
                <Text style={styles.inputLabel}>Contraseña</Text>
                <TextInput
                  selectionColor="#000000"
                  style={styles.input}
                  autoCapitalize="none"
                  secureTextEntry
                  textContentType="password"
                  editable={!loading}
                  onChangeText={setPassword}
                />
                <LoginButton
                  text="Ingresar"
                  icon={faSignInAlt}
                  loading={loading}
                  disabled={!email || !password || loading}
                  onPress={handleLogin}
                  style={styles.submit}
                />
              </>
            )}
            {!!mainUser && (
              <LoginButton
                text={`Continuar como: ${mainUser.name}`}
                icon={faUserTie}
                disabled={loading}
                onPress={() => handleSelectUser(mainUser.id)}
              />
            )}
            {otherUsers.length === 1 && (
              <LoginButton
                text={`Continuar como: ${otherUsers[0].name}`}
                icon={faUser}
                variant="primary"
                disabled={loading}
                onPress={() => handleSelectUser(otherUsers[0].id)}
                style={styles.otherUser}
              />
            )}
            {otherUsers.length > 1 && (
              <ModalSelector
                header={<Text style={styles.title}>Elegir Usuario:</Text>}
                cancelText="Cancelar"
                data={otherUsers}
                keyExtractor={(user: User) => `${user.id}`}
                labelExtractor={(user: User) => user.name}
                componentExtractor={(user: User) => (
                  <LoginButtonContent
                    text={user.name}
                    icon={faUser}
                    variant="primary"
                  />
                )}
                onChange={(user: User) => handleSelectUser(user.id)}
                disabled={loading}>
                <LoginButtonContent
                  text="Elegir otro usuario"
                  icon={faUser}
                  variant="primary"
                  style={styles.otherUser}
                />
              </ModalSelector>
            )}
          </View>
          {!isKeyboardVisible && <Footer />}
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  subContainer: {
    alignItems: 'center',
    height: '100%',
  },
  card: {
    position: 'absolute',
    top: '15%',
    paddingHorizontal: 35,
    paddingVertical: 35,
    width: '90%',
    backgroundColor: '#fefefe',
    borderRadius: 10,
    borderColor: '#ced4da',
    borderWidth: 1,
  },
  cardWithKeyboard: {
    top: '2%',
    paddingVertical: 20,
  },
  logo: {
    alignSelf: 'center',
    width: 186,
    height: 68,
  },
  logoWithKeyboard: {
    width: 139,
    height: 51,
  },
  title: {
    textAlign: 'center',
    marginVertical: 15,
    fontSize: 30,
  },
  inputLabel: {
    marginBottom: 5,
    marginTop: 15,
    fontSize: 18,
  },
  input: {
    height: 40,
    borderRadius: 5,
    borderColor: '#ced4da',
    borderWidth: 1,
    fontSize: 15,
    color: '#333333',
    paddingHorizontal: 20,
  },
  submit: {
    marginTop: 50,
  },
  otherUser: {
    marginTop: 25,
  },
});
