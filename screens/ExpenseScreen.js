import React, {useState, useEffect} from 'react';

import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
} from 'react-native';

import {Dropdown} from 'react-native-element-dropdown';
const baseUrl = 'http://10.181.38.18/ExpenseTracker/api/Expense/';

export default function ExpenseScreen({navigation, route}) {

  const userId = route.params.userId;
  const expense = route.params.expense;

const [title, setTitle] = useState(expense ? expense.Title : '');

const [amount, setAmount] = useState(expense ? String(expense.Amount) : '');

const [categoryId, setCategoryId] = useState(expense ? expense.CategoryID : null);

const [date, setDate] = useState(expense ? expense.ExpenseDate.split('T')[0] : '');

const [categories, setCategories] = useState([]);

async function loadCategories() {
  const response = await fetch(baseUrl + 'GetCategories');

  const data = await response.json();

  setCategories(data);
}

async function saveExpense() {

  const response = await fetch(
    baseUrl + (expense ? 'UpdateExpense' : 'AddExpense'),
    {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        ExpenseID: expense ? expense.ExpenseID : 0,
        UserID: userId,
        CategoryID: categoryId,
        Title: title,
        Amount: Number(amount),
        ExpenseDate: date,
      }),
    }
  );

  const data = await response.json();

  if (response.ok) {
    Alert.alert(data);
    navigation.goBack();
  } else {
    Alert.alert('Operation Failed');
  }
}

useEffect(() => {
  loadCategories();
}, []);


return (
  <View style={styles.container}>

    <Text style={styles.heading}>
      {expense ? 'Edit Expense' : 'Add Expense'}
    </Text>

    <Text>Expense Title</Text>
    <TextInput
      style={styles.input}
      placeholder="Enter Title"
      value={title}
      onChangeText={setTitle}
    />

    <Text>Amount</Text>
    <TextInput
      style={styles.input}
      placeholder="Enter Amount"
      value={amount}
      onChangeText={setAmount}
      keyboardType="numeric"
    />

    <Text>Category</Text>
    <Dropdown
      style={styles.input}
      data={categories}
      labelField="CategoryName"
      valueField="CategoryID"
      value={categoryId}
      placeholder="Select Category"
      onChange={item => setCategoryId(item.CategoryID)}
    />

    <Text>Date</Text>
    <TextInput
      style={styles.input}
      placeholder="YYYY-MM-DD"
      value={date}
      onChangeText={setDate}
    />

    <Pressable style={styles.button} onPress={saveExpense}>
      <Text style={styles.buttonText}>
        {expense ? 'Update Expense' : 'Save Expense'}
      </Text>
    </Pressable>

    <Pressable style={styles.button} onPress={() => navigation.goBack()}>
      <Text style={styles.buttonText}>Cancel</Text>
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
  input: {
    borderWidth: 1,
    borderColor: 'gray',
    backgroundColor: 'white',
    borderRadius: 5,
    padding: 12,
    marginTop: 5,
    marginBottom: 15,
  },
  button: {
    backgroundColor: '#2563EB',
    padding: 15,
    alignItems: 'center',
    borderRadius: 5,
    marginBottom: 10,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
  },
});