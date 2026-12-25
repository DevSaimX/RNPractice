import React, { useState } from 'react';
import {
  Alert,
  Modal,
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useHeaderHeight } from '@react-navigation/elements';
import FoodImage from '../../screens/FoodImage';
import styles from '../../screens/styles';

import { BASE_URL } from '../api';
export default function CartScreen({
  clearCart,
  cart,
  changeQuantity,
  removeItem,
}) {
  const [studentName, setStudentName] = useState('');
  const headerHeight = useHeaderHeight();
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const [sending, setSending] = useState(false);
  async function placeOrder() {
    if (sending || !cart.length) return;
    if (!studentName.trim()) {
      Alert.alert('Please enter your name');
      return;
    }
    const order = {
      customerName: studentName.trim(),
      items: cart.map(item => ({
        foodItemId: item.foodItemId,
        quantity: item.quantity,
      })),
    };
    setSending(true);

    try {
      const response = await fetch(BASE_URL + '/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order),
      });
      const data = await response.json();
      if (!response.ok) {
        Alert.alert('Order failed', data.message);
        return;
      }
      clearCart();
      setStudentName('');
      Alert.alert('Order placed', data.message);
    } catch {
      Alert.alert(
        'Order unconfirmed',
        'Check with the cafe before trying again.',
      );
    } finally {
      setSending(false);
    }
  }

  function renderItem({ item }) {
    return (
      <View style={styles.card}>
        <FoodImage uri={item.imageUrl} />
        <View style={styles.details}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.price}>
            Rs. {Number(item.price).toFixed(2)} each
          </Text>
          <View style={styles.controls}>
            <TouchableOpacity
              accessibilityLabel="Decrease quantity"
              disabled={sending || item.quantity === 1}
              style={styles.step}
              onPress={() => changeQuantity(item.foodItemId, -1)}
            >
              <Text style={styles.name}>−</Text>
            </TouchableOpacity>
            <Text style={styles.name}>{item.quantity}</Text>
            <TouchableOpacity
              disabled={sending}
              accessibilityLabel="Increase quantity"
              style={styles.step}
              onPress={() => changeQuantity(item.foodItemId, 1)}
            >
              <Text style={styles.name}>+</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            disabled={sending}
            onPress={() => removeItem(item.foodItemId)}
          >
            <Text style={styles.remove}>Remove</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.screen}>
      <Modal visible={sending} transparent onRequestClose={() => {}}>
        <ActivityIndicator style={styles.fill} size="large" />
      </Modal>
      <KeyboardAvoidingView
        style={styles.fill}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={headerHeight}
      >
        <FlatList
          style={styles.fill}
          data={cart}
          keyExtractor={item => String(item.foodItemId)}
          renderItem={renderItem}
          ListEmptyComponent={
            <Text style={styles.name}>
              Your cart is empty. Add food from the menu.
            </Text>
          }
        />
        <View style={styles.footer}>
          <View style={styles.bar}>
            <Text style={styles.name}>Total bill</Text>
            <Text style={styles.title}>Rs. {total.toFixed(2)}</Text>
          </View>
          <TextInput
            editable={!sending}
            style={styles.input}
            placeholder="Student name"
            placeholderTextColor="#66736f"
            value={studentName}
            onChangeText={setStudentName}
          />
          <TouchableOpacity
            disabled={sending || !cart.length}
            style={[styles.button, !cart.length && styles.disabled]}
            onPress={placeOrder}
          >
            <Text style={styles.white}>
              {sending ? 'Placing order...' : 'Place order'}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
