import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView, Platform } from 'react-native';
import { BleManager } from 'react-native-ble-plx';
import { PermissionUtils } from '../utils/PermissionUtils';

const STUDENT_SERVICE_UUID = '0000180D-0000-1000-8000-00805F9B34FB';
const REGISTRATION_CHARACTERISTIC_UUID = '00002A37-0000-1000-8000-00805F9B34FB';
const ACK_CHARACTERISTIC_UUID = '00002A38-0000-1000-8000-00805F9B34FB';

const StudentScreen = () => {
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [isAdvertising, setIsAdvertising] = useState(false);
  const [attendanceStatus, setAttendanceStatus] = useState('');
  const [hasPermissions, setHasPermissions] = useState(false);
  const [bleManager] = useState(new BleManager());

  useEffect(() => {
    checkPermissions();

    const subscription = bleManager.onStateChange((state) => {
      if (state === 'PoweredOn') {
        checkPermissions();
      }
    }, true);

    return () => subscription.remove();
  }, []);

  const checkPermissions = async () => {
    const hasPerms = await PermissionUtils.checkBluetoothPermissions();
    setHasPermissions(hasPerms);
  };

  const requestPermissions = async () => {
    const granted = await PermissionUtils.requestBluetoothPermissions();
    setHasPermissions(granted);
  };

  const startAdvertising = async () => {
    if (!hasPermissions) {
      Alert.alert('Permissions Required', 'Please grant Bluetooth permissions first');
      await requestPermissions();
      return;
    }

    if (!registrationNumber.trim()) {
      Alert.alert('Error', 'Please enter your registration number');
      return;
    }

    try {
      // Check if Bluetooth is enabled
      const state = await bleManager.state();
      if (state !== 'PoweredOn') {
        Alert.alert('Bluetooth Off', 'Please enable Bluetooth to start advertising');
        return;
      }

      setIsAdvertising(true);
      setAttendanceStatus('Advertising registration number...');
      
      // For demonstration - in real app you'd use bleManager.startAdvertising()
      console.log(`Advertising registration: ${registrationNumber}`);
      
    } catch (error) {
      console.error('Error starting advertising:', error);
      Alert.alert('Error', 'Failed to start advertising: ' + error.message);
      setIsAdvertising(false);
    }
  };

  const stopAdvertising = () => {
    setIsAdvertising(false);
    setAttendanceStatus('Advertising stopped');
  };

  if (!hasPermissions) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Student Mode</Text>
        <View style={styles.permissionContainer}>
          <Text style={styles.permissionText}>
            Bluetooth permissions are required to advertise your registration number
          </Text>
          <TouchableOpacity style={styles.permissionButton} onPress={requestPermissions}>
            <Text style={styles.permissionButtonText}>Grant Permissions</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Student Mode</Text>
      
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Registration Number:</Text>
        <TextInput
          style={styles.input}
          value={registrationNumber}
          onChangeText={setRegistrationNumber}
          placeholder="Enter your registration number"
          editable={!isAdvertising}
        />
      </View>

      {!isAdvertising ? (
        <TouchableOpacity style={styles.button} onPress={startAdvertising}>
          <Text style={styles.buttonText}>Start Advertising</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity style={styles.stopButton} onPress={stopAdvertising}>
          <Text style={styles.buttonText}>Stop Advertising</Text>
        </TouchableOpacity>
      )}

      <View style={styles.statusContainer}>
        <Text style={styles.statusLabel}>Status:</Text>
        <Text style={styles.statusText}>{attendanceStatus}</Text>
      </View>

      <View style={styles.instructions}>
        <Text style={styles.instructionsTitle}>Instructions:</Text>
        <Text style={styles.instructionsText}>
          1. Ensure Bluetooth is enabled on your device
          2. Enter your registration number
          3. Click "Start Advertising"
          4. Keep the app open until teacher scans your device
          5. You'll receive acknowledgment when attendance is marked
        </Text>
      </View>
    </ScrollView>
  );
};

// ... keep the same styles as before, but add permissionContainer styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  permissionText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
    color: '#666',
  },
  permissionButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  permissionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
   container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 20,
    color: '#333',
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: 'white',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  stopButton: {
    backgroundColor: '#FF3B30',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  statusContainer: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    marginBottom: 20,
  },
  statusLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#333',
  },
  statusText: {
    fontSize: 14,
    color: '#666',
  },
  instructions: {
    backgroundColor: '#E8F4FD',
    padding: 15,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#007AFF',
  },
  instructionsText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  // ... rest of the styles from previous implementation
});

export default StudentScreen;