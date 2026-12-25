import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FoodImage from './FoodImage';
import styles from './styles';

import { BASE_URL } from '../api';

async function getList(path) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(BASE_URL + path, {
      signal: controller.signal,
    });
    if (!response.ok)
      throw new Error('Server returned HTTP ' + response.status);
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error('Expected a list from the API.');
    return data;
  } catch (err) {
    if (controller.signal.aborted)
      throw new Error('Server timed out after 10 seconds.');
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export default function MenuScreen({ navigation, cart, addToCart }) {
  const [category, setCategory] = useState(0);
  const [categories, setCategories] = useState([]);
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    let active = true;
    getList('/categories')
      .then(data => {
        if (active) setCategories(data);
      })
      .catch(() => {
        if (active) setCategories([]);
      });
    return () => {
      active = false;
    };
  }, [retry]);

  useEffect(() => {
    let active = true;
    async function loadMenu() {
      setLoading(true);
      setError(false);
      try {
        const filter = category ? '?categoryId=' + category : '';
        const data = await getList('/food' + filter);
        if (active) {
          setFoods(data);
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    loadMenu();
    return () => {
      active = false;
    };
  }, [category, retry]);

  function renderFood({ item }) {
    return (
      <View style={styles.card}>
        <FoodImage uri={item.imageUrl} />
        <View style={styles.details}>
          <Text style={styles.category}>{item.categoryName}</Text>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.price}>Rs. {Number(item.price).toFixed(2)}</Text>
          <TouchableOpacity
            style={styles.button}
            onPress={() => addToCart(item)}
          >
            <Text style={styles.white}>Add to cart</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.screen}>
      <View style={styles.bar}>
        <Text style={styles.title}>Menu</Text>
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('Cart')}
        >
          <Text style={styles.white}>Cart ({count})</Text>
        </TouchableOpacity>
      </View>
      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.bar}
        >
          {[{ categoryId: 0, categoryName: 'All' }, ...categories].map(c => (
            <TouchableOpacity
              key={c.categoryId}
              style={[styles.tab, category === c.categoryId && styles.selected]}
              onPress={() => setCategory(c.categoryId)}
            >
              <Text style={styles.name}>{c.categoryName}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
      {loading ? (
        <ActivityIndicator color="#165644" size="large" />
      ) : error ? (
        <TouchableOpacity
          style={styles.button}
          onPress={() => setRetry(retry + 1)}
        >
          <Text style={styles.white}>
            {error}
            {'\n'}
            {BASE_URL}/food{'\n\n'}Tap to retry
          </Text>
        </TouchableOpacity>
      ) : (
        <FlatList
          key={category}
          data={foods}
          keyExtractor={item => String(item.foodItemId)}
          renderItem={renderFood}
          ListEmptyComponent={<Text>No food available.</Text>}
        />
      )}
    </SafeAreaView>
  );
}
