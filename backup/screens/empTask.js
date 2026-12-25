import React, {useEffect, useState} from 'react';

import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';

import {Dropdown} from 'react-native-element-dropdown';


// CHANGE THIS
const API =
  'http://192.168.1.10:50000/api/Emp';


export default function App() {

  const [screen, setScreen] =
    useState('employees');

  const [employees, setEmployees] =
    useState([]);

  const [salaryHistory, setSalaryHistory] =
    useState([]);

  const [selectedEmployee, setSelectedEmployee] =
    useState(null);


  // Employee List
  const [search, setSearch] =
    useState('');

  const [filter, setFilter] =
    useState('All');


  // Process Salary
  const [month, setMonth] =
    useState('November');

  const [year, setYear] =
    useState('2026');

  const [bonus, setBonus] =
    useState('0');

  const [deduction, setDeduction] =
    useState('0');


  const monthData = [
    {label:'January', value:'January'},
    {label:'February', value:'February'},
    {label:'March', value:'March'},
    {label:'April', value:'April'},
    {label:'May', value:'May'},
    {label:'June', value:'June'},
    {label:'July', value:'July'},
    {label:'August', value:'August'},
    {label:'September', value:'September'},
    {label:'October', value:'October'},
    {label:'November', value:'November'},
    {label:'December', value:'December'},
  ];


  useEffect(() => {
    loadEmployees();
  }, []);


  // =========================
  // GET EMPLOYEES
  // =========================

  function loadEmployees() {

    fetch(`${API}/GetEmployees`)

      .then(response => response.json())

      .then(data => {
        setEmployees(data);
      })

      .catch(error => {
        console.log(error);

        Alert.alert(
          'Error',
          'Could not load employees'
        );
      });

  }


  // =========================
  // OPEN EMPLOYEE
  // =========================

  function openEmployee(employee) {

    setSelectedEmployee(employee);

    loadSalaryHistory(employee.cnic);

    setScreen('history');

  }


  // =========================
  // GET SALARY HISTORY
  // =========================

  function loadSalaryHistory(cnic) {

    fetch(
      `${API}/GetSalaryHistory?cnic=${cnic}`
    )

      .then(response => response.json())

      .then(data => {
        setSalaryHistory(data);
      })

      .catch(error => {
        console.log(error);
      });

  }


  // =========================
  // MARK PAID
  // =========================

  function markPaid(salid) {

    fetch(
      `${API}/MarkPaid?salid=${salid}`,
      {
        method:'POST',
      }
    )

      .then(response => {

        if (!response.ok) {
          throw new Error();
        }

        Alert.alert(
          'Success',
          'Salary marked as paid'
        );

        loadSalaryHistory(
          selectedEmployee.cnic
        );

      })

      .catch(error => {

        Alert.alert(
          'Error',
          'Could not update salary'
        );

      });

  }


  // =========================
  // PROCESS SALARY
  // =========================

  function saveSalary() {

    if (month == '' || year == '') {

      Alert.alert(
        'Please select month and year'
      );

      return;
    }


    const body = {

      cnic:
        selectedEmployee.cnic,

      month:
        month,

      year:
        parseInt(year),

      bonus:
        parseInt(bonus) || 0,

      deduction:
        parseInt(deduction) || 0,

    };


    fetch(
      `${API}/ProcessSalary`,
      {
        method:'POST',

        headers:{
          'Content-Type':'application/json',
        },

        body:JSON.stringify(body),
      }
    )

      .then(response => {

        if (!response.ok) {
          throw new Error();
        }

        Alert.alert(
          'Success',
          'Salary record saved'
        );


        loadSalaryHistory(
          selectedEmployee.cnic
        );


        setScreen('history');

      })

      .catch(error => {

        Alert.alert(
          'Error',
          'Could not save salary'
        );

      });

  }


  // =========================
  // FILTER EMPLOYEES
  // =========================

  const filteredEmployees =
    employees.filter(item => {

      const searchText =
        search.toLowerCase();


      const matchesSearch =

        item.name
          .toLowerCase()
          .includes(searchText)

        ||

        item.cnic
          .toString()
          .includes(searchText);


      let matchesFilter = true;


      if (filter == 'Active') {

        matchesFilter =
          item.isActive == true;

      }


      if (filter == 'Inactive') {

        matchesFilter =
          item.isActive == false;

      }


      return (
        matchesSearch &&
        matchesFilter
      );

    });


  // =========================
  // NET SALARY
  // =========================

  const baseSalary =
    Number(
      selectedEmployee?.baseSalary || 0
    );


  const calculatedNet =
    baseSalary
    + (parseInt(bonus) || 0)
    - (parseInt(deduction) || 0);


  // =====================================================
  // SCREEN 1 - EMPLOYEE LIST
  // =====================================================

  if (screen == 'employees') {

    return (

      <View style={styles.container}>


        <Text style={styles.heading}>
          Employees
        </Text>


        <TextInput
          style={styles.input}
          placeholder="Search name or CNIC"
          placeholderTextColor="gray"
          value={search}
          onChangeText={setSearch}
        />


        <View style={styles.filterRow}>


          {['All','Active','Inactive'].map(
            item => (

              <Pressable
                key={item}
                style={[
                  styles.filterButton,

                  filter == item &&
                  styles.selectedFilter
                ]}

                onPress={() =>
                  setFilter(item)
                }
              >

                <Text>
                  {item}
                </Text>

              </Pressable>

            )
          )}


        </View>


        <FlatList

          data={filteredEmployees}

          keyExtractor={item =>
            item.cnic.toString()
          }

          renderItem={({item}) => (

            <Pressable
              style={styles.employeeCard}

              onPress={() =>
                openEmployee(item)
              }
            >

              <View style={{flex:1}}>

                <Text style={styles.employeeName}>
                  {item.name}
                </Text>


                <Text style={styles.normalText}>

                  {item.designation}
                  {' · '}
                  {item.location}

                </Text>


                <Text style={styles.normalText}>

                  Base: PKR{' '}
                  {Number(
                    item.baseSalary || 0
                  ).toLocaleString()}

                </Text>

              </View>


              <Text>

                {item.isActive
                  ? '🟢 Active'
                  : '🔴 Inactive'}

              </Text>


            </Pressable>

          )}

        />


      </View>

    );

  }


  // =====================================================
  // SCREEN 2 - SALARY HISTORY
  // =====================================================

  if (screen == 'history') {

    return (

      <View style={styles.container}>


        <Pressable
          onPress={() =>
            setScreen('employees')
          }
        >
          <Text style={styles.back}>
            {'< Employees'}
          </Text>
        </Pressable>


        <Text style={styles.heading}>
          Employee
        </Text>


        <View style={styles.employeeHeader}>

          <Text style={styles.employeeName}>
            {selectedEmployee?.name}
          </Text>


          <Text style={styles.normalText}>

            {selectedEmployee?.designation}
            {' · '}
            {selectedEmployee?.location}

          </Text>


          <Text style={styles.normalText}>
            CNIC {selectedEmployee?.cnic}
          </Text>


          <Text style={styles.label}>
            Base salary
          </Text>


          <Text style={styles.bigSalary}>

            PKR{' '}
            {baseSalary.toLocaleString()}

          </Text>

        </View>


        <Text style={styles.title}>
          Salary history
        </Text>


        <FlatList

          data={salaryHistory}

          keyExtractor={item =>
            item.salid.toString()
          }

          renderItem={({item}) => (

            <View style={styles.salaryCard}>


              <View style={styles.rowBetween}>

                <Text style={styles.employeeName}>
                  {item.date}
                </Text>


                <Text>

                  {item.status
                    ? 'Paid'
                    : 'Pending'}

                </Text>

              </View>


              <Text style={styles.normalText}>

                Bonus PKR{' '}
                {Number(
                  item.bonus || 0
                ).toLocaleString()}

                {' · '}

                Deductions PKR{' '}
                {Number(
                  item.deduction || 0
                ).toLocaleString()}

              </Text>


              <View style={styles.rowBetween}>

                <Text style={styles.salaryAmount}>

                  PKR{' '}

                  {Number(
                    item.netsal || 0
                  ).toLocaleString()}

                </Text>


                {!item.status && (

                  <Pressable
                    style={styles.smallButton}

                    onPress={() =>
                      markPaid(item.salid)
                    }
                  >

                    <Text style={styles.buttonText}>
                      Mark paid
                    </Text>

                  </Pressable>

                )}


              </View>


            </View>

          )}

        />


        <Pressable
          style={styles.mainButton}

          onPress={() =>
            setScreen('process')
          }
        >

          <Text style={styles.buttonText}>
            Process salary
          </Text>

        </Pressable>


      </View>

    );

  }


  // =====================================================
  // SCREEN 3 - PROCESS SALARY
  // =====================================================

  return (

    <ScrollView
      style={styles.container}
    >


      <Pressable
        onPress={() =>
          setScreen('history')
        }
      >

        <Text style={styles.back}>
          {'< Salary history'}
        </Text>

      </Pressable>


      <Text style={styles.heading}>
        Process salary
      </Text>


      <View style={styles.employeeHeader}>

        <Text style={styles.employeeName}>
          {selectedEmployee?.name}
        </Text>


        <Text style={styles.normalText}>

          Base: PKR{' '}

          {baseSalary.toLocaleString()}

        </Text>

      </View>


      <Text style={styles.label}>
        Month
      </Text>


      <Dropdown
        style={styles.input}
        data={monthData}
        labelField="label"
        valueField="value"
        value={month}
        onChange={item =>
          setMonth(item.value)
        }
      />


      <Text style={styles.label}>
        Year
      </Text>


      <TextInput
        style={styles.input}
        value={year}
        onChangeText={setYear}
        keyboardType="numeric"
      />


      <Text style={styles.label}>
        Bonus (PKR)
      </Text>


      <TextInput
        style={styles.input}
        value={bonus}
        onChangeText={setBonus}
        keyboardType="numeric"
      />


      <Text style={styles.label}>
        Deductions (PKR)
      </Text>


      <TextInput
        style={styles.input}
        value={deduction}
        onChangeText={setDeduction}
        keyboardType="numeric"
      />


      <View style={styles.netBox}>

        <Text style={styles.employeeName}>
          Net salary
        </Text>


        <Text style={styles.employeeName}>

          PKR{' '}

          {calculatedNet.toLocaleString()}

        </Text>

      </View>


      <Pressable
        style={styles.mainButton}
        onPress={saveSalary}
      >

        <Text style={styles.buttonText}>
          Save salary record
        </Text>

      </Pressable>


    </ScrollView>

  );

}



// =====================================================
// STYLES
// =====================================================

const styles = StyleSheet.create({

  container:{
    flex:1,
    padding:20,
    backgroundColor:'#151A22',
  },

  heading:{
    color:'white',
    fontSize:22,
    fontWeight:'bold',
    marginBottom:20,
  },

  title:{
    color:'white',
    fontSize:20,
    fontWeight:'bold',
    marginVertical:15,
  },

  label:{
    color:'#AAB6C8',
    marginTop:15,
    marginBottom:7,
  },

  input:{
    borderWidth:1,
    borderColor:'#384354',
    backgroundColor:'#222A36',
    color:'white',
    padding:14,
    marginBottom:12,
    borderRadius:10,
  },

  filterRow:{
    flexDirection:'row',
    marginBottom:12,
  },

  filterButton:{
    borderWidth:1,
    borderColor:'#384354',
    paddingVertical:9,
    paddingHorizontal:18,
    borderRadius:20,
    marginRight:8,
  },

  selectedFilter:{
    backgroundColor:'#5B8DEF',
  },

  employeeCard:{
    flexDirection:'row',
    alignItems:'center',
    borderWidth:1,
    borderColor:'#384354',
    borderRadius:14,
    padding:16,
    marginBottom:12,
  },

  employeeHeader:{
    backgroundColor:'#222A36',
    padding:16,
    borderRadius:15,
    marginBottom:10,
  },

  employeeName:{
    color:'white',
    fontSize:18,
    fontWeight:'bold',
    marginBottom:5,
  },

  normalText:{
    color:'#9FB4D4',
    marginBottom:7,
  },

  bigSalary:{
    color:'white',
    fontSize:28,
    fontWeight:'bold',
  },

  salaryCard:{
    borderWidth:1,
    borderColor:'#384354',
    borderRadius:14,
    padding:16,
    marginBottom:12,
  },

  rowBetween:{
    flexDirection:'row',
    justifyContent:'space-between',
    alignItems:'center',
  },

  salaryAmount:{
    color:'white',
    fontSize:20,
    fontWeight:'bold',
    marginTop:10,
  },

  mainButton:{
    backgroundColor:'#5B8DEF',
    padding:17,
    borderRadius:12,
    alignItems:'center',
    marginVertical:15,
  },

  smallButton:{
    backgroundColor:'#5B8DEF',
    padding:10,
    borderRadius:20,
  },

  buttonText:{
    color:'white',
    fontWeight:'bold',
  },

  back:{
    color:'#5B8DEF',
    marginBottom:10,
    fontSize:16,
  },

  netBox:{
    flexDirection:'row',
    justifyContent:'space-between',
    backgroundColor:'#222A36',
    padding:18,
    borderRadius:10,
    marginTop:10,
  },

});