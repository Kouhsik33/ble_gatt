import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import RoleSelectionScreen from './src/screens/RoleSelectionScreen';
import TeacherScreen from './src/screens/TeacherScreen';
import StudentScreen from './src/screens/StudentScreen';

const Stack = createStackNavigator();

const App = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="RoleSelection">
        <Stack.Screen 
          name="RoleSelection" 
          component={RoleSelectionScreen} 
          options={{ title: 'Select Role' }}
        />
        <Stack.Screen 
          name="Teacher" 
          component={TeacherScreen} 
          options={{ title: 'Teacher Mode' }}
        />
        <Stack.Screen 
          name="Student" 
          component={StudentScreen} 
          options={{ title: 'Student Mode' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default App;