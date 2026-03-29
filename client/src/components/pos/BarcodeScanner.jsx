import { useEffect, useRef, useState } from 'react';
import Quagga from '@ericblade/quagga2';
import { Camera, X, Loader2 } from 'lucide-react';

const BarcodeScanner = ({ onScan, onClose }) => {
  const scannerRef = useRef(null);
  const [error, setError] = useState(null);
  const [starting, setStarting] = useState(true);

  useEffect(() => {
    let mounted = true;

    Quagga.init({
      inputStream: {
        name: "Live",
        type: "LiveStream",
        target: scannerRef.current,
        constraints: {
          facingMode: "environment"
        },
      },
      locator: {
        patchSize: "medium",
        halfSample: true,
      },
      numOfWorkers: navigator.hardwareConcurrency || 4,
      frequency: 10,
      decoder: {
        readers: [
          "code_128_reader",
          "ean_reader",
          "ean_8_reader",
          "upc_reader",
          "upc_e_reader",
          "code_39_reader",
          "code_93_reader",
          "i2of5_reader",
        ]
      },
      locate: true,
    }, (err) => {
      if (!mounted) return;
      if (err) {
        console.error('Quagga init error:', err);
        setError('Camera access denied. Please allow camera permissions.');
        setStarting(false);
        return;
      }
      Quagga.start();
      setStarting(false);
    });

    Quagga.onDetected((data) => {
      if (!mounted) return;
      const code = data.codeResult.code;
      if (code && code.length >= 4) {
        // Play a beep sound for feedback
        try {
          const ctx = new (window.AudioContext || window.webkitAudioContext)();
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = 1200;
          osc.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.15);
        } catch (e) {}

        Quagga.stop();
        onScan(code);
        onClose();
      }
    });

    return () => {
      mounted = false;
      Quagga.stop();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl overflow-hidden max-w-xl w-full relative shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800">
          <div className="flex items-center gap-2 text-blue-400">
            <Camera size={18} />
            <span className="text-sm font-bold uppercase tracking-wider">Barcode Scanner</span>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-800 rounded-xl transition-all text-slate-400 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* Camera View */}
        <div ref={scannerRef} className="w-full h-80 bg-black relative overflow-hidden">
          {/* Scanning overlay */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
            {/* Corners */}
            <div className="w-[70%] h-[50%] relative">
              <div className="absolute top-0 left-0 w-8 h-8 border-t-3 border-l-3 border-blue-500 rounded-tl-lg" />
              <div className="absolute top-0 right-0 w-8 h-8 border-t-3 border-r-3 border-blue-500 rounded-tr-lg" />
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-3 border-l-3 border-blue-500 rounded-bl-lg" />
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-3 border-r-3 border-blue-500 rounded-br-lg" />
              
              {/* Scanning line animation */}
              <div className="absolute left-2 right-2 h-0.5 bg-gradient-to-r from-transparent via-blue-500 to-transparent animate-scan-line" />
            </div>
          </div>

          {/* Loading state */}
          {starting && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black z-20 gap-3">
              <Loader2 className="animate-spin text-blue-500" size={32} />
              <p className="text-slate-400 text-sm">Starting camera...</p>
            </div>
          )}

          {/* Error state */}
          {error && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black z-20 gap-3 p-8">
              <Camera className="text-red-400" size={32} />
              <p className="text-red-400 text-sm text-center">{error}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-5 text-center space-y-4">
          <p className="text-slate-400 text-sm">
            Point your camera at a <span className="text-blue-400 font-bold">barcode</span> to scan it
          </p>
          <button 
            onClick={onClose}
            className="w-full py-3 bg-slate-800 hover:bg-slate-700 rounded-xl font-bold transition-all active:scale-[0.98]"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default BarcodeScanner;
