import { useState, useEffect, useRef } from 'react';

const SCANNER_TIMEOUT = parseInt(import.meta.env.VITE_SCANNER_TIMEOUT || '100');

/**
 * Hook para detectar entrada de scanner de código de barras
 * Diferencia entre tipeo manual y scanner por velocidad de entrada
 */
export const useScanner = (onScan?: (code: string) => void) => {
  const [scannedCode, setScannedCode] = useState<string>('');
  const bufferRef = useRef<string>('');
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      // Ignorar si hay un input/textarea enfocado (excepto si es Enter)
      const target = event.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA'
      ) {
        if (event.key !== 'Enter') return;
      }

      // Limpiar timeout previo
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      // Si es Enter, procesar el buffer como código escaneado
      if (event.key === 'Enter') {
        if (bufferRef.current.length > 0) {
          const code = bufferRef.current;
          setScannedCode(code);
          if (onScan) {
            onScan(code);
          }
          bufferRef.current = '';
        }
        return;
      }

      // Agregar carácter al buffer
      if (event.key.length === 1) {
        bufferRef.current += event.key;
        
        // Timeout para detectar pausa (tipeo manual vs scanner)
        timeoutRef.current = setTimeout(() => {
          // Si pasó el timeout, es tipeo manual, limpiar buffer
          bufferRef.current = '';
        }, SCANNER_TIMEOUT);
      }
    };

    window.addEventListener('keypress', handleKeyPress);

    return () => {
      window.removeEventListener('keypress', handleKeyPress);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [onScan]);

  const resetScanner = () => {
    setScannedCode('');
    bufferRef.current = '';
  };

  return {
    scannedCode,
    resetScanner,
  };
};
