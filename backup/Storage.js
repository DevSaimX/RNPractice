import AsyncStorage from '@react-native-async-storage/async-storage';

const USERS_KEY = 'users';
const EXPENSES_KEY = 'expenses';

export async function saveUsers(user) {

  const data = JSON.stringify(user);
    

  await AsyncStorage.setItem(USERS_KEY, data);
}

export async function getUsers() {
  const data = await AsyncStorage.getItem(USERS_KEY);

  if (data == null) {
    return [];
  }

  return JSON.parse(data);

    
  }

    export async function saveExpenses(expenses){
        const data = JSON.stringify(expenses);

        await AsyncStorage.setItem(EXPENSES_KEY,data);
}

export async function getExpenses(){
    const data = await AsyncStorage.getItem(EXPENSES_KEY);

    if (data===null){return [];}

    return JSON.parse(data);
}
