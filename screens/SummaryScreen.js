import React, {useState, useEffect} from 'react';

import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
} from 'react-native';

const baseUrl = 'http://10.181.38.18/ExpenseTracker/api/Expense/';

export default function SummaryScreen({navigation, route}) {

  const userId = route.params.userId;
  const [summary, setSummary] = useState([]);

  async function loadSummary() {
    const response = await fetch(baseUrl + 'GetSummary?userId=' + userId);
    const data = await response.json();
    setSummary(data);
  }

  useEffect(() => {
    loadSummary();
  }, []);

  let total = 0;
  let records = 0;

  summary.forEach(s => {
    total = total + Number(s.TotalAmount);
    records = records + Number(s.TotalRecords);
  });

  function showSummary({item}) {
    return (
      <View style={styles.row}>
        <Text style={styles.category}>{item.CategoryName}</Text>
        <Text style={styles.category}>Rs. {item.TotalAmount}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>

      <Text style={styles.heading}>Expense Summary</Text>

      <Text style={styles.total}>Total Spending: Rs. {total}</Text>

      <FlatList
        data={summary}
        renderItem={showSummary}
        keyExtractor={item => item.CategoryName}
        style={styles.list}
      />

      <Text style={styles.total}>Total Records: {records}</Text>

      <Pressable style={styles.button} onPress={() => navigation.goBack()}>
        <Text style={styles.buttonText}>Back to Home</Text>
      </Pressable>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#F5F7FA',
  },
  heading: {
    fontSize: 26,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  total: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  list: {
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: 'gray',
    padding: 15,
  },
  category: {
    fontSize: 18,
  },
  button: {
    backgroundColor: '#2563EB',
    padding: 15,
    alignItems: 'center',
    borderRadius: 5,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
  },
});