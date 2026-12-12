import { useCallback, useEffect, useState } from 'react';
import { BackHandler } from 'react-native';

// Egyszerű előzményverem a képernyők között (külső navigációs könyvtár nélkül).
export default function useNavigationStack(initialScreen = 'home') {
  const [currentScreen, setCurrentScreen] = useState(initialScreen);
  const [history, setHistory] = useState([]);

  const navigateTo = (screen) => {
    if (screen === currentScreen) return;
    setHistory((prev) => [...prev, currentScreen]);
    setCurrentScreen(screen);
  };

  const goBack = () => {
    if (history.length === 0) {
      setCurrentScreen('home');
      return;
    }
    setCurrentScreen(history[history.length - 1]);
    setHistory(history.slice(0, -1));
  };

  const resetTo = useCallback((screen, stack = []) => {
    setHistory(stack);
    setCurrentScreen(screen);
  }, []);

  // Android hardveres vissza gomb: az előző képernyőre lép, ha van hova
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (history.length > 0) {
        setCurrentScreen(history[history.length - 1]);
        setHistory(history.slice(0, -1));
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [history]);

  return { currentScreen, navigateTo, goBack, resetTo };
}