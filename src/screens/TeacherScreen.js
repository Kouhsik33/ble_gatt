import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, Platform } from 'react-native';
import { BleManager } from 'react-native-ble-plx';
import { PermissionUtils } from '../utils/PermissionUtils';

const STUDENT_SERVICE_UUID = '0000180D-0000-1000-8000-00805F9B34FB';
const REGISTRATION_CHARACTERISTIC_UUID = '00002A37-0000-1000-8000-00805F9B34FB';
const ACK_CHARACTERISTIC_UUID = '00002A38-0000-1000-8000-00805F9B34FB';

const TeacherScreen = () => {
  const [isScanning, setIsScanning] = useState(false);
  const [students, setStudents] = useState([]);
  const [hasPermissions, setHasPermissions] = useState(false);
  const [bleManager] = useState(new BleManager());
  const scanSubscription = useRef(null);

  useEffect(() => {
    checkPermissions();

    const stateSubscription = bleManager.onStateChange((state) => {
      console.log('Bluetooth state:', state);
      if (state === 'PoweredOn') {
        checkPermissions();
      }
    }, true);

    return () => {
      stateSubscription.remove();
      stopScanning();
    };
  }, []);

  const checkPermissions = async () => {
    const hasPerms = await PermissionUtils.checkBluetoothPermissions();
    setHasPermissions(hasPerms);
    
    if (!hasPerms) {
      Alert.alert(
        'Permissions Required',
        'This app needs Bluetooth permissions to scan for student devices',
        [
          {
            text: 'Request Permissions',
            onPress: requestPermissions
          },
          {
            text: 'Cancel',
            style: 'cancel'
          }
        ]
      );
    }
  };

  const requestPermissions = async () => {
    const granted = await PermissionUtils.requestBluetoothPermissions();
    setHasPermissions(granted);
    
    if (!granted) {
      Alert.alert(
        'Permissions Denied',
        'Bluetooth permissions are required for this app to function properly. Please enable them in app settings.',
        [{ text: 'OK' }]
      );
    }
  };

  const startScanning = async () => {
    if (!hasPermissions) {
      Alert.alert('Permissions Required', 'Please grant Bluetooth permissions first');
      await requestPermissions();
      return;
    }

    try {
      // Check if Bluetooth is enabled
      const state = await bleManager.state();
      if (state !== 'PoweredOn') {
        Alert.alert('Bluetooth Off', 'Please enable Bluetooth to start scanning');
        return;
      }

      setIsScanning(true);
      setStudents([]);
      
      scanSubscription.current = bleManager.startDeviceScan(
        [STUDENT_SERVICE_UUID],
        { allowDuplicates: false },
        (error, device) => {
          if (error) {
            console.error('Scan error:', error);
            if (error.errorCode === 101) { // Unauthorized
              setHasPermissions(false);
              Alert.alert('Permission Error', 'Bluetooth permission was denied');
            }
            stopScanning();
            return;
          }
          
          if (device && device.name) {
            // Simulate finding student devices
            if (device.name.includes('Student') || device.localName?.includes('Student')) {
              handleDiscoveredDevice(device);
            }
          }
        }
      );
      
    } catch (error) {
      console.error('Error starting scan:', error);
      Alert.alert('Error', 'Failed to start scanning: ' + error.message);
      setIsScanning(false);
    }
  };

  const handleDiscoveredDevice = (device) => {
    // Check if device already in list
    if (!students.find(s => s.id === device.id)) {
      const newStudent = {
        id: device.id,
        name: device.name || device.localName || 'Unknown Student',
        registration: `REG${Math.floor(1000 + Math.random() * 9000)}`, // Simulated reg number
        status: 'Detected'
      };
      
      setStudents(prev => [...prev, newStudent]);
      
      // Simulate reading registration number and sending ACK
      setTimeout(() => {
        markAttendance(device.id);
      }, 2000);
    }
  };

  const stopScanning = () => {
    if (scanSubscription.current) {
      bleManager.stopDeviceScan();
      scanSubscription.current = null;
    }
    setIsScanning(false);
  };

  const markAttendance = (deviceId) => {
    setStudents(prev => 
      prev.map(student => 
        student.id === deviceId 
          ? { ...student, status: 'Attendance Marked ✓' }
          : student
      )
    );
    
    console.log(`Attendance marked for device: ${deviceId}`);
  };

  const clearList = () => {
    setStudents([]);
  };

  if (!hasPermissions) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Teacher Mode</Text>
        <View style={styles.permissionContainer}>
          <Text style={styles.permissionText}>
            Bluetooth permissions are required to scan for student devices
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
      <Text style={styles.title}>Teacher Mode</Text>
      
      <View style={styles.controls}>
        {!isScanning ? (
          <TouchableOpacity style={styles.button} onPress={startScanning}>
            <Text style={styles.buttonText}>Start Scanning</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.stopButton} onPress={stopScanning}>
            <Text style={styles.buttonText}>Stop Scanning</Text>
          </TouchableOpacity>
        )}
        
        <TouchableOpacity style={styles.clearButton} onPress={clearList}>
          <Text style={styles.buttonText}>Clear List</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Detected Students:</Text>
      
      {students.length === 0 ? (
        <Text style={styles.emptyText}>
          {isScanning ? 'Scanning for students...' : 'No students detected yet'}
        </Text>
      ) : (
        students.map((student, index) => (
          <View key={student.id} style={styles.studentCard}>
            <Text style={styles.studentNumber}>#{index + 1}</Text>
            <View style={styles.studentInfo}>
              <Text style={styles.studentName}>{student.name}</Text>
              <Text style={styles.studentReg}>Reg: {student.registration}</Text>
            </View>
            <Text style={[
              styles.status, 
              student.status === 'Attendance Marked ✓' ? styles.statusSuccess : styles.statusDetected
            ]}>
              {student.status}
            </Text>
          </View>
        ))
      )}

      <View style={styles.instructions}>
        <Text style={styles.instructionsTitle}>Instructions:</Text>
        <Text style={styles.instructionsText}>
          1. Ensure Bluetooth is enabled on your device
          2. Click "Start Scanning" to begin detecting student devices
          3. Students must have the app open and advertising
          4. Detected students will appear in the list
          5. Attendance is automatically marked
          6. Click "Stop Scanning" when done
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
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
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    flex: 1,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  stopButton: {
    backgroundColor: '#FF3B30',
    padding: 15,
    borderRadius: 8,
    flex: 1,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  clearButton: {
    backgroundColor: '#8E8E93',
    padding: 15,
    borderRadius: 8,
    flex: 1,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    fontStyle: 'italic',
    marginVertical: 20,
  },
  studentCard: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  studentNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
    marginRight: 15,
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  studentReg: {
    fontSize: 14,
    color: '#666',
  },
  status: {
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusDetected: {
    backgroundColor: '#FFF9C4',
    color: '#F57C00',
  },
  statusSuccess: {
    backgroundColor: '#C8E6C9',
    color: '#2E7D32',
  },
  instructions: {
    backgroundColor: '#E8F4FD',
    padding: 15,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
    marginTop: 20,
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
});

export default TeacherScreen;