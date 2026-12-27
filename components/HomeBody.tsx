import React, {useState} from 'react';
import {getProduct, SessionExpiredError} from '../api';
import {showError, showMessage} from '../message';
import HomeBodyContent from './HomeBodyContent';
import BarcodeScanner from './BarcodeScanner';

interface HomeBodyProps {
  token: string;
  onLogout: () => void;
}

export default function HomeBody({token, onLogout}: HomeBodyProps) {
  const [showScanner, setShowScanner] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleBarcodeRead = async (barcode: string) => {
    setShowScanner(false);
    setLoading(true);
    try {
      const {Product} = await getProduct(barcode, token);
      showMessage(`${Product?.name || 'Producto'} escaneado!`);
    } catch (error) {
      showError(error);
      if (error instanceof SessionExpiredError) {
        onLogout();
        return;
      }
    }
    setLoading(false);
  };

  if (showScanner) {
    return (
      <BarcodeScanner
        closeCamera={() => setShowScanner(false)}
        onBarcodeRead={handleBarcodeRead}
      />
    );
  }
  return (
    <HomeBodyContent
      loadingScan={loading}
      openCamera={() => setShowScanner(true)}
    />
  );
}
