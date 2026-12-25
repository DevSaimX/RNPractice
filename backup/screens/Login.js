import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
  Modal,
} from 'react-native';

import { RadioButton, Checkbox } from 'react-native-paper';

import { getUsers,saveUsers } from '../Storage';

export default function Login({navigation}) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const [modalVisible, setModalVisible] = useState(false);

  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const [gender, setGender] = useState('');

  const [agree, setAgree] = useState(false);

  async function handleLogin() {
    const users = await getUsers();

    const user = users.find(
      u => u.username == username && u.password == password,
    );
    if (user) {
      navigation.navigate('ExpenseTracker',{user:user});
    } else {
      console.log('Invalid credentials');
    }
  }

  async function handleRegistration(){
    if (regUsername =='' || regPassword =='' || gender==''){
        Alert.alert('Please fill all the fields')
        return;
    }

    if(agree == 'false'){
        Alert.alert('Please agree to Terms and Conditions')
        return;
    }

    const users = await getUsers();

    const existingUser = users.find(u =>u.username == regUsername)
  

  if (existingUser){
    Alert.alert('Username already exists');
    return;
  }

  const newUser = {
    username: regUsername,
    password: regPassword,
    gender:gender,
  };

  const updateUsers = [...users,newUser];

  await saveUsers(updateUsers);

  Alert.alert('Registration Ssuccessfull')

    setModalVisible(false);

setRegUsername('');
setRegPassword('');
setGender('');
setAgree(false);

  }


  return (
    <View style={styles.container}>

      <Text style={styles.heading}> Expense Tracker </Text>

      <TextInput
        style={styles.input}
        placeholder="Username"
        value={username}
        onChangeText={setUsername}
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
      />

      <Pressable style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}> Login</Text>
      </Pressable>

      <Pressable
        style={styles.registerButton}
        onPress={() => setModalVisible(true)}
      >
        <Text > Register</Text>
      </Pressable>

      <Modal visible={modalVisible}>
        <View style={styles.modalContainer}>
          <Text style={styles.heading}> Register </Text>

          <TextInput
            style={styles.input}
            placeholder="Username"
            value={regUsername}
            onChangeText={setRegUsername}
          />

          <TextInput
            style={styles.input}
            placeholder="Password"
            value={regPassword}
            onChangeText={setRegPassword}
          />

          <Text> Gender</Text>

          <View style={styles.row}>
            <RadioButton
              value="Male"
              status={gender == 'Male' ? 'checked' : 'unchecked'}
              onPress={() => setGender('Male')}
            />

            <Text> Male</Text>

            <RadioButton
              value="Female"
              status={gender == 'Female' ? 'checked' : 'unchecked'}
              onPress={() => setGender('Female')}
            />

            <Text> Female</Text>
          </View>

          <View style={styles.row}>
            <Checkbox
              status={agree ? 'checked' : 'unchecked'}
              onPress={() => setAgree(!agree)}
            />

            <Text> Agree to terms and Conditions</Text>
          </View>

          <Pressable
            style={styles.button}
            onPress={handleRegistration}
          >
            <Text style={styles.buttonText} >Register</Text>
          </Pressable>

          <Pressable style={styles.registerButton } onPress={() => setModalVisible(false)}>
            <Text >Cancel</Text>
          </Pressable>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({

container:{
    flex:1,
    padding:20,
    justifyContent:'center',
    paddingBottom:150,
},

heading:{
    fontSize:26,
    fontWeight:'bold',
    textAlign:'center',
    marginBottom:30,
},
input:{
    borderWidth:1,
    borderColor:'gray',
    padding:10,
    marginBottom:15,
},

button:{
    backgroundColor:'#1976D2',
    padding:12,
    alignItems:'center',
},

buttonText:{
    color:'white',
    fontWeight:'bold',
},

registerButton:{
    padding:12,
    alignItems:'center',
    marginTop: 10,
},

modalContainer:{
    flex:1,
    padding:20,
    justifyContent:'center',
},
row:{flexDirection:'row',
    alignItems:'center',
},
});
