import React, { useState } from 'react';
import { Image, Text, View } from 'react-native';
import styles from './styles';

export default function FoodImage({ uri }) {
  const [failed, setFailed] = useState(false);
  if (failed || !uri) {
    return (
      <View style={styles.image}>
        <Text>No photo</Text>
      </View>
    );
  }
  return (
    <Image
      style={styles.image}
      source={{ uri }}
      onError={() => setFailed(true)}
    />
  );
}
