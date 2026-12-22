import React from 'react';
import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import {IconDefinition} from '@fortawesome/fontawesome-svg-core';
import {FontAwesomeIcon} from '@fortawesome/react-native-fontawesome';

const colors = {success: '#198754', primary: '#0d6efd'};

interface LoginButtonContentProps {
  text: string;
  icon: IconDefinition;
  variant?: keyof typeof colors;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Looks like a button. It is used alone inside of components that already handle the press. */
export function LoginButtonContent({
  text,
  icon,
  variant = 'success',
  loading,
  style,
}: LoginButtonContentProps) {
  const color = colors[variant];
  return (
    <View style={[styles.button, {borderColor: color}, style]}>
      {loading ? (
        <ActivityIndicator color={color} />
      ) : (
        <>
          <Text style={[styles.text, {color}]}>{text}</Text>
          <FontAwesomeIcon color={color} icon={icon} />
        </>
      )}
    </View>
  );
}

interface LoginButtonProps extends LoginButtonContentProps {
  disabled?: boolean;
  onPress: () => void;
}

export default function LoginButton({
  disabled,
  onPress,
  ...content
}: LoginButtonProps) {
  return (
    <TouchableOpacity disabled={disabled} onPress={onPress}>
      <LoginButtonContent {...content} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 5,
    borderWidth: 1,
    height: 50,
  },
  text: {
    fontSize: 18,
    paddingRight: 10,
  },
});
