import { useState } from 'react';
import PixelCityScene from './components/PixelCityScene.jsx';
import DateModal from './components/DateModal.jsx';
import ConfirmationAlert from './components/ConfirmationAlert.jsx';

export default function App() {
  const [viewState, setViewState] = useState('idle'); // 'idle' | 'modal' | 'confirmed'
  const [confirmedData, setConfirmedData] = useState(null);

  const handleOpenModal = () => {
    setViewState('modal');
  };

  const handleCloseModal = () => {
    setViewState('idle');
  };

  const handleConfirmed = (cita) => {
    setConfirmedData(cita);
    setViewState('confirmed');
  };

  const handleCloseConfirmation = () => {
    setViewState('idle');
  };

  return (
    <div className="app-shell">
      <PixelCityScene isModalOpen={viewState !== 'idle'} />

      <div className="landing-hud">
        <button
          type="button"
          className="pixel-btn pixel-btn--cta"
          onClick={handleOpenModal}
        >
          No me abras
        </button>
      </div>

      {viewState === 'modal' && (
        <DateModal onClose={handleCloseModal} onConfirmed={handleConfirmed} />
      )}

      {viewState === 'confirmed' && confirmedData && (
        <ConfirmationAlert cita={confirmedData} onClose={handleCloseConfirmation} />
      )}
    </div>
  );
}
