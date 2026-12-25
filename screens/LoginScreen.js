import React, {useState} from 'react';

import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
} from 'react-native';

const baseUrl = 'http://10.181.38.18/ExpenseTracker/api/Expense/';

export default function LoginScreen({navigation}) {

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  async function loginUser() {
const response = await fetch(baseUrl+'Login',{
    method:'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({Email:email,Password:password}),
});


const data = await response.json();

if(response.ok){
    Alert.alert('Login Successful');
    navigation.replace('Home',{userId:data.UserID})
}else{
    Alert.alert('Invalid Email or Password');
}
  }

  return (
    <View style={styles.container}>

      <Text style={styles.heading}>Login</Text>

      <TextInput
        placeholder="Enter Email"
        value={email}
        onChangeText={setEmail}
        style={styles.input}
      />

      <TextInput
        placeholder="Enter Password"
        value={password}
        onChangeText={setPassword}
        style={styles.input}
      />

      <Pressable style={styles.button}  onPress={loginUser}>
        <Text style={styles.buttonText}>Login</Text>
      </Pressable>

      <Pressable onPress={() => navigation.navigate('Signup')}>
        <Text style={styles.link}>Don't have an account? Sign Up</Text>
      </Pressable>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#F5F7FA',
  },

  heading: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 25,
    color: '#1F2937',
  },

  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: 'white',
    padding: 15,
    marginBottom: 15,
    borderRadius: 10,
  },

  button: {
    backgroundColor: '#2563EB',
    padding: 15,
    alignItems: 'center',
    borderRadius: 10,
  },

  buttonText: {
    color: 'white',
    fontSize: 16,
  },

  link: {
    textAlign: 'center',
    color: '#2563EB',
    marginTop: 20,
  },
});