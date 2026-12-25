import React, {useState} from 'react';
import {View, Text, TextInput, Button, Image, Alert, StyleSheet} from 'react-native';
import {launchCamera, launchImageLibrary} from 'react-native-image-picker';

const baseUrl = 'http://YOUR_IP/ProjectAPI/api/Emp/';

export default function App() {

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [image, setImage] = useState(null);

  function openCamera() {
    launchCamera({mediaType: 'photo'}, response => {
      if (response.assets) {
        setImage(response.assets[0]);
      }
    });
  }

  function openGallery() {
    launchImageLibrary({mediaType: 'photo'}, response => {
      if (response.assets) {
        setImage(response.assets[0]);
      }
    });
  }

  async function registerUser() {

    const user = {
      uName: name,
      email: email,
      password: password
    };

    const form = new FormData();

    form.append('user', JSON.stringify(user));

    if (image) {
      form.append('ProfileImage', {
        uri: image.uri,
        name: image.fileName,
        type: image.type
      });
    }

    const response = await fetch(baseUrl + 'RegisterUser', {
      method: 'POST',
      body: form
    });

    const data = await response.json();

    if (response.ok) {
      Alert.alert('User Registered');
    } else {
      Alert.alert('Registration Failed');
    }
  }

  return (
    <View style={styles.container}>

      <Text style={styles.heading}>User Registration</Text>

      {image && (
        <Image source={{uri: image.uri}} style={styles.image} />
      )}

      <View style={styles.row}>
        <Button title="Camera" onPress={openCamera} />
        <Button title="Gallery" onPress={openGallery} />
      </View>

      <TextInput
        style={styles.input}
        placeholder="Enter Name"
        value={name}
        onChangeText={setName}
      />

      <TextInput
        style={styles.input}
        placeholder="Enter Email"
        value={email}
        onChangeText={setEmail}
      />

      <TextInput
        style={styles.input}
        placeholder="Enter Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry={true}
      />

      <Button title="Register" onPress={registerUser} />

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  heading: {
    fontSize: 25,
    textAlign: 'center',
    marginBottom: 15,
  },
  image: {
    width: 120,
    height: 120,
    alignSelf: 'center',
    marginBottom: 15,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 15,
  },
  input: {
    borderWidth: 1,
    padding: 10,
    marginVertical: 10,
  },
});