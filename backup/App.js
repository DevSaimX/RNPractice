import React from 'react';

import {NavigationContainer} from '@react-navigation/native';

import {createNativeStackNavigator} from '@react-navigation/native-stack';

import Login from './screens/Login';

import ExpenseTracker from './screens/ExpenseTracker';

const Stack = createNativeStackNavigator();


export default function App(){
  
  return (
    <NavigationContainer>
      <Stack.Navigator>
      <Stack.Screen 
      name="Login"
      component={Login}/>

      <Stack.Screen 
      name="ExpenseTracker"
      component={ExpenseTracker}
      />


      </Stack.Navigator>

    </NavigationContainer>

  )
}