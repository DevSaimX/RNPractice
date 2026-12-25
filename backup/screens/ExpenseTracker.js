import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Modal,
  Alert,
  FlatList,
} from 'react-native';

import { RadioButton } from 'react-native-paper';
import { Dropdown } from 'react-native-element-dropdown';

import { getExpenses, saveExpenses } from '../Storage';

export default function ExpenseTracker({ route, navigation }) {
  const user = route.params.user;

  const [expenseModal, setExpenseModal] = useState(false);

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');

  const categoryData = [
    { label: 'Food', value: 'Food' },
    { label: 'Transport', value: 'Transport' },
    { label: 'Bills', value: 'Bills' },
    { label: 'Other', value: 'Other' },
  ];

  const [expenses, setExpenses] = useState([]);

  const [deleteModal, setDeleteModal] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);

  const [editingExpense, setEditingExpense] = useState(null);

  useEffect(() => {
    loadExpenses();
  }, []);

  async function loadExpenses() {
    const allExpenses = await getExpenses();

    const myExpenses = allExpenses.filter(e => e.owner == user.username);

    setExpenses(myExpenses);
  }

  function handleLogOut() {
    navigation.navigate('Login');
  }

  async function handleSaveExpense() {
    if (
      title == '' ||
      amount == '' ||
      category == null ||
      paymentMethod == '' ||
      date == ''
    ) {
      Alert.alert('Please fill required fields');
      return;
    }

    const expenses = await getExpenses();
if (editingExpense) {
const updatedExpenses = expenses.map(e=>{
    if (e.id == editingExpense.id){
        return {
            ...e,
            title:title,
            amount:amount,
            category:category,
            paymentMethod:paymentMethod,
            description:description,
            date:date,
        };
    }
    return e;
});
    await saveExpenses(updatedExpenses);

}else{

    const newExpenses = {
      id: Date.now().toString(),
      owner: user.username,
      title: title,
      amount: amount,
      category: category,
      paymentMethod: paymentMethod,
      description: description,
      date: date,
    };

    const updatedExpenses = [...expenses, newExpenses];

    await saveExpenses(updatedExpenses);
}



    setExpenseModal(false);
setEditingExpense(null);
    setTitle('');
    setAmount('');
    setCategory(null);
    setPaymentMethod('');
    setDescription('');
    setDate('');
await loadExpenses();  }

async function handleDelete(){
    const allExpenses = await getExpenses();

    const updatedExpenses = allExpenses.filter(e=>e.id!=selectedExpense.id);

    await saveExpenses(updatedExpenses);

    setDeleteModal(false);
    loadExpenses();
}

function openEdit(item) {

  setEditingExpense(item);

  setTitle(item.title);
  setAmount(item.amount);
  setCategory(item.category);
  setPaymentMethod(item.paymentMethod);
  setDescription(item.description);
  setDate(item.date);

  setExpenseModal(true);
}

let totalExpense = 0;
let highestExpense = null;
let categoryTotals = {};

for(let i =0;i<expenses.length;i++){
let amountValue = parseFloat(expenses[i].amount);
totalExpense = totalExpense + amountValue;


if(highestExpense==null || amountValue >parseFloat( highestExpense.amount)){
        highestExpense = expenses[i];
}

let categoryName = expenses[i].category;

if(categoryTotals[categoryName]){
      categoryTotals[categoryName] =
      categoryTotals[categoryName] + amountValue;
}else {

    categoryTotals[categoryName] = amountValue;

}}
  return (
    <View style={styles.container}>
      <Text style={styles.username}> Welcome, {user.username} </Text>

      <Pressable style={styles.button} onPress={() => setExpenseModal(true)}>
        <Text style={styles.buttonText}> Add Expense</Text>
      </Pressable>

      <Text style={styles.title}> My Expenses</Text>
<View style={styles.summary}>

  <Text>
    Total Expenses: Rs. {totalExpense}
  </Text>

  <Text>
    Number of Expenses: {expenses.length}
  </Text>

  <Text>
    Highest Expense:
    {' '}
    {highestExpense
      ? highestExpense.title
      : 'None'}
  </Text>

  <Text>
    Highest Amount:
    {' '}
    Rs. {highestExpense
      ? highestExpense.amount
      : 0}
  </Text>

</View>

{Object.keys(categoryTotals).map(category => (

  <Text key={category}>
    {category}: Rs. {categoryTotals[category]}
  </Text>

))}
      <FlatList
        data={expenses}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.expenseItem}>
            <Text>Title: {item.title}</Text>
            <Text>Amount: Rs. {item.amount}</Text>

            <Text>Category: {item.category}</Text>

            <Text>Payment: {item.paymentMethod}</Text>
            <Text>Date: {item.date}</Text>
                        <View style={styles.rowButton}> 

            <Pressable style={styles.button} onPress={()=>openEdit(item)}> <Text>Edit</Text> </Pressable>
            <Pressable style={styles.button} onPress={()=>{
                setSelectedExpense(item);
                setDeleteModal(true)}}>
                    <Text > Delete</Text> 
                
                </Pressable>
            </View>
          </View>
        )}
      />

      <Modal visible={expenseModal}>
        <View style={styles.modalContainer}>
          <Text style={styles.heading}> Add Expense </Text>

          <TextInput
            style={styles.input}
            placeholder="Expense Title"
            value={title}
            onChangeText={setTitle}
          />

          <TextInput
            style={styles.input}
            placeholder="Amount"
            value={amount}
            onChangeText={setAmount}
          />

          <Dropdown
            style={styles.input}
            data={categoryData}
            labelField="label"
            valueField="value"
            value={category}
            placeholder="Select Category"
            onChange={item => setCategory(item.value)}
          />
          <Text> Payment Method</Text>

          <View style={styles.row}>
            <RadioButton
              value="Cash"
              status={paymentMethod == 'Cash' ? 'checked' : 'unchecked'}
              onPress={() => setPaymentMethod('Cash')}
            />

            <Text> Cash</Text>
            <RadioButton
              value="Debit Card"
              status={paymentMethod == 'Debit Card' ? 'checked' : 'unchecked'}
              onPress={() => setPaymentMethod('Debit Card')}
            />

            <Text>Debit Card</Text>

            <RadioButton
              value="Online"
              status={paymentMethod == 'Online' ? 'checked' : 'unchecked'}
              onPress={() => setPaymentMethod('Online')}
            />

            <Text>Online</Text>
          </View>

          <TextInput
            style={styles.input}
            placeholder="Description"
            value={description}
            onChangeText={setDescription}
          />

          <TextInput
            style={styles.input}
            placeholder="Date"
            value={date}
            onChangeText={setDate}
          />

          <Pressable style={styles.button} onPress={handleSaveExpense}>
            <Text> Save Expense</Text>
          </Pressable>

          <Pressable
            style={styles.cancelButton}
            onPress={() => setExpenseModal(false)}
          >
            <Text> Cancel</Text>
          </Pressable>
        </View>
      </Modal>

      <Modal visible={deleteModal}>

        <View style= {styles.modalContainer}>
            <View style ={styles.deleteBox}> 
            <Text style={styles.heading}> Delete Expense </Text>

            <Text> Are you sure you want to delete this espense?</Text>
            <View style={styles.rowButton}> 
            <Pressable style={styles.button} onPress={handleDelete}> 

                <Text> Yes</Text>
            </Pressable>

            <Pressable style={styles.button}
            onPress={()=>setDeleteModal(false)}>
                <Text> NO</Text>
            </Pressable>
            </View> 
</View>
            </View>


      </Modal>

      <Pressable style={styles.button} onPress={handleLogOut}>
        <Text style={styles.buttonText}>Logout</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },

  heading: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },

  username: {
    fontSize: 18,
    marginBottom: 20,
  },

  button: {
    backgroundColor: '#1976D2',
    padding: 12,
    alignItems: 'center',
  },

  cancelButton: {
    padding: 12,
    alignItems: 'center',
    marginTop: 10,
  },

  buttonText: {
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },

  input: {
    borderWidth: 1,
    borderColor: 'gray',
    padding: 10,
    marginBottom: 15,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },

  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
  },

  expenseItem: {
    borderWidth: 1,
    borderColor: 'gray',
    padding: 10,
    marginBottom: 10,
  },
  deleteBox:{
  borderWidth:1,
  borderColor:'gray',
  padding:20,
},
rowButton:{
  flexDirection:'row',
  justifyContent:'space-between',
  marginTop:20,
  marginLeft:40,
  marginRight:40,
},
yesButton:{
  backgroundColor:'red',
  padding:12,
  width:120,
  alignItems:'center',
},
noButton:{
  backgroundColor:'gray',
  padding:12,
  width:120,
  alignItems:'center',
},
summary:{
  borderWidth:1,
  borderColor:'gray',
  padding:10,
  marginBottom:15,
},
});
