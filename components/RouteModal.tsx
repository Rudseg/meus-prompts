import React, { useState, useEffect } from 'react';
import { Card, Button } from './Common';
import { X, Copy, Check } from 'lucide-react';

interface RouteModalProps {
  url: string | null;
  onClose: () => void;
}

export const RouteModal: React.FC<RouteModalProps> = ({ url, onClose }) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (url) {
      setCopied(false);
    }
  }, [url]);

  if (!url) {
    return null;
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(err => {
      alert('Falha ao copiar. Por favor, copie manualmente.');
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <Card className="w-full max-w-lg" title="Link da Rota" action={<button onClick={onClose}><X /></button>}>
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Para abrir a rota no Google Maps, copie o link abaixo e cole em uma nova aba do seu navegador.
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              readOnly
              value={url}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-700 bg-gray-50 text-sm"
              onFocus={(e) => e.target.select()}
            />
            <Button onClick={handleCopy} variant="secondary" className="w-28">
              {copied ? <Check className="w-4 h-4 mr-2 text-green-500" /> : <Copy className="w-4 h-4 mr-2" />}
              {copied ? 'Copiado!' : 'Copiar'}
            </Button>
          </div>
          <div className="flex justify-end">
            <Button onClick={onClose}>Fechar</Button>
          </div>
        </div>
      </Card>
    </div>
  );
};