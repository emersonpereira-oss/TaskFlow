
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

export function AnimatedSplashOverlay() {
  return null;
}

export function AnimatedIcon() {
  return (
    <View style={styles.iconContainer}>
      <Image
        style={styles.glow}
        source={require('@/assets/images/logo-glow.png')}
        contentFit="contain"
      />

      <Image
        style={styles.image}
        source={require('@/assets/images/expo-logo.png')}
        contentFit="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 128,
    height: 128,
  },
  glow: {
    width: 201,
    height: 201,
    position: 'absolute',
  },
  image: {
    width: 76,
    height: 71,
    position: 'absolute',
  },
});
