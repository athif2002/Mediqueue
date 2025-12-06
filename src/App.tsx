import { useState } from 'react';
import MainScreen from './components/MainScreen';
import AdminScreen from './components/AdminScreen';

function App() {
  const [isAdminView, setIsAdminView] = useState(false);

  return (
    <>
      {isAdminView ? (
        <AdminScreen onBackClick={() => setIsAdminView(false)} />
      ) : (
        <MainScreen onAdminClick={() => setIsAdminView(true)} />
      )}
    </>
  );
}

export default App;
