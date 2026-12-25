import React,{useState,useEffect} from 'react';

import {View,Text,FlatList,Pressable,StyleSheet,Alert} from 'react-native';
const baseUrl = 'http://10.181.38.18/ExpenseTracker/api/Expense/';

export default function HomeScreen({navigation,route}){
    const userId = route.params.userId;

    const [expenses,setExpenses] = useState([]);

async function loadExpenses(){
const response = await fetch(baseUrl + 'GetExpenses?userId=' + userId);
    const data = await response.json();

    setExpenses(data);
}

function showExpense({item}) {
  return (
    <View style={styles.card}>

      <Text style={styles.title}>{item.Title}</Text>
      <Text>{item.CategoryName}</Text>
      <Text>Rs. {item.Amount}</Text>
      <Text>{item.ExpenseDate.split('T')[0]}</Text>

      <View style={styles.row}>

        <Pressable
          style={styles.button}
          onPress={() => navigation.navigate('Expense', {
            userId: userId,
            expense: item
          })}>
          <Text style={styles.buttonText}>Edit</Text>
        </Pressable>

        <Pressable
          style={styles.button}
          onPress={() => deleteExpense(item.ExpenseID)}>
          <Text style={styles.buttonText}>Delete</Text>
        </Pressable>

      </View>
    </View>
  );
}

let total = 0;

expenses.forEach(e => {
  total = total + Number(e.Amount);
});

useEffect(()=>{
    loadExpenses();
},[]);

return(
<View style={styles.container}>
    <Text style={styles.heading}>Expense Tracker </Text>

    <Text style={styles.total}>Total Expenses: Rs. {total}</Text>

<View style={styles.row}>
  <Pressable
    style={styles.button}
    onPress={() => navigation.navigate('Expense', {userId: userId})}>
    <Text style={styles.buttonText}>Add Expense</Text>
  </Pressable>

  <Pressable
    style={styles.button}
    onPress={() => navigation.navigate('Summary', {userId: userId})}>
    <Text style={styles.buttonText}>Summary</Text>
  </Pressable>

  
<Pressable style={styles.button} onPress={loadExpenses}>
  <Text style={styles.buttonText}>Refresh</Text>
</Pressable>
</View>


    <FlatList 
    data={expenses}
    renderItem={showExpense}
    keyExtractor={item=>item.ExpenseID.toString()}
    />
     </View>


)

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
  card: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: 'gray',
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },

  total: {
  fontSize: 20,
  fontWeight: 'bold',
  textAlign: 'center',
  marginBottom: 15,
},
row: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  marginBottom: 15,
},
button: {
  backgroundColor: '#2563EB',
  padding: 12,
  borderRadius: 5,
  flex: 1,
  marginHorizontal: 5,
  alignItems: 'center',
},
buttonText: {
  color: 'white',
  fontSize: 16,
},
});