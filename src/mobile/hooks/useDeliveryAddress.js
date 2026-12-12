import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { isValidCoords } from '../utils/geo';

// A szállítási cím (szöveg + koordináta) és a címválasztó láthatósága (korábban az App.js-ben).
export default function useDeliveryAddress() {
  const [address, setAddress] = useState('');
  const [coords, setCoords] = useState(null);
  const [pickerVisible, setPickerVisible] = useState(false);

  // induláskor visszatöltjük a mentett címet
  useEffect(() => {
    const load = async () => {
      try {
        const [[, savedAddress], [, savedCoords]] = await AsyncStorage.multiGet([
          'deliveryAddress',
          'deliveryCoords',
        ]);
        if (savedAddress) setAddress(savedAddress);
        if (savedCoords) {
          const parsed = JSON.parse(savedCoords);
          setCoords(isValidCoords(parsed) ? parsed : null);
        }
      } catch (e) {
        console.log('Mentett cím betöltési hiba:', e);
      }
    };
    load();
  }, []);

  // a címválasztóból megerősített cím: állapotba és tárolóba is kerül
  const confirmAddress = async ({ address: newAddress, coords: newCoords }) => {
    const validCoords = isValidCoords(newCoords) ? newCoords : null;
    setAddress(newAddress);
    setCoords(validCoords);
    try {
      await AsyncStorage.multiSet([
        ['deliveryAddress', newAddress],
        ['deliveryCoords', JSON.stringify(validCoords)],
      ]);
    } catch (e) {
      console.log('Cím mentési hiba:', e);
    }
  };

  // a kosárban kézzel átírt címhez a régi koordináta már nem tartozik
  const editAddressText = (text) => {
    setAddress(text);
    setCoords(null);
  };

  return {
    address,
    coords,
    pickerVisible,
    openPicker: () => setPickerVisible(true),
    closePicker: () => setPickerVisible(false),
    confirmAddress,
    editAddressText,
  };
}