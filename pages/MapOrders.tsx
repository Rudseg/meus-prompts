import React, { useEffect, useRef, useState, useMemo } from 'react';
import { Card, Button } from '../components/Common';
import { MAP_PIN_COLORS, STATUS_COLORS } from '../constants';
import { MapPin, Navigation, User, Layers } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { ServiceOrder, UserRole } from '../types';
import { RouteModal } from '../components/RouteModal';

const MapOrders: React.FC = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMap = useRef<any>(null);
  const [selectedStatus, setSelectedStatus] = useState<string | 'ALL'>('ALL');
  const [routeModalUrl, setRouteModalUrl] = useState<string | null>(null);
  
  const { orders, currentUser, clients } = useData();

  // Função para obter link de rota
  const getRouteLink = (lat: number, lng: number) => {
    return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving`;
  };

  // Lógica de Filtragem Combinada (Perfil + Status)
  const filteredOrders = useMemo(() => {
    let result = orders;

    // 1. Filtro por Perfil
    if (currentUser.role === UserRole.TECHNICIAN) {
        result = result.filter(o => o.technicianId === currentUser.id);
    } else if (currentUser.role === UserRole.CLIENT) {
        result = result.filter(o => o.client.id === currentUser.id);
    }

    // 2. Filtro por Status (Dropdown)
    if (selectedStatus !== 'ALL') {
        result = result.filter(o => o.status === selectedStatus);
    }

    return result;
  }, [orders, currentUser, selectedStatus]);

  // Inicializar Mapa
  useEffect(() => {
    const L = (window as any).L;
    
    if (mapRef.current && !leafletMap.current && L) {
      // Create Map (Centro SP Default)
      leafletMap.current = L.map(mapRef.current).setView([-23.550520, -46.633308], 13);

      // Add Tile Layer
      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 20
      }).addTo(leafletMap.current);

      // Add event listener for popups
      leafletMap.current.on('popupopen', (e: any) => {
        const container = e.popup.getElement();
        const routeButton = container?.querySelector('.route-button-popup');
        if (routeButton) {
          routeButton.onclick = () => {
            const url = routeButton.getAttribute('data-url');
            if (url) {
              setRouteModalUrl(url);
            }
          };
        }
      });
    }

    return () => {
      if (leafletMap.current) {
        leafletMap.current.remove();
        leafletMap.current = null;
      }
    };
  }, []);

  // Atualizar Marcadores quando a lista filtrada mudar
  useEffect(() => {
    const L = (window as any).L;
    if (!leafletMap.current || !L) return;

    // Limpar marcadores existentes
    leafletMap.current.eachLayer((layer: any) => {
      if (layer instanceof L.Marker) {
        leafletMap.current.removeLayer(layer);
      }
    });

    // Adicionar novos marcadores baseados na lista filtrada
    filteredOrders.forEach((order) => {
      const pinColor = MAP_PIN_COLORS[order.status];
      
      const iconHtml = `
        <div style="
          background-color: ${pinColor};
          width: 32px;
          height: 32px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 3px solid white;
          box-shadow: 0 4px 6px rgba(0,0,0,0.3);
        ">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
        </div>
      `;

      const customIcon = L.divIcon({
        html: iconHtml,
        className: 'custom-pin', 
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -32]
      });

      const routeLink = getRouteLink(order.client.lat, order.client.lng);

      L.marker([order.client.lat, order.client.lng], { icon: customIcon })
        .addTo(leafletMap.current)
        .bindPopup(`
          <div style="padding: 4px; min-width: 200px; font-family: sans-serif;">
            <span style="font-size: 10px; font-weight: bold; text-transform: uppercase; color: #6b7280; display: block; margin-bottom: 4px;">OS #${order.osNumber}</span>
            <h3 style="font-weight: bold; color: #111827; font-size: 14px; margin: 0 0 4px 0;">${order.client.name}</h3>
            <p style="font-size: 12px; color: #4b5563; margin: 0 0 8px 0;">${order.type}</p>
            <div style="display: flex; gap: 8px;">
              <button data-url="${routeLink}" class="route-button-popup" style="background-color: #10b981; color: white; font-size: 12px; padding: 6px 12px; border-radius: 4px; text-decoration: none; display: flex; align-items: center; justify-content: center; width: 100%; font-weight: 500; border: none; cursor: pointer;">
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 4px;"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
                Traçar Rota
              </button>
            </div>
          </div>
        `);
    });
    
    // Se houver pontos, ajusta o zoom para mostrar todos
    if (filteredOrders.length > 0) {
       const group = new L.featureGroup(filteredOrders.map((o: any) => L.marker([o.client.lat, o.client.lng])));
       leafletMap.current.fitBounds(group.getBounds().pad(0.1));
    }

  }, [filteredOrders]);

  const handleCenterMap = (lat: number, lng: number) => {
    if(leafletMap.current) {
        leafletMap.current.flyTo([lat, lng], 16);
    }
  };

  const handleRouteClick = (order: ServiceOrder) => {
    const clientForRoute = clients.find(c => c.id === order.client.id);
    if (clientForRoute && clientForRoute.lat && clientForRoute.lng && clientForRoute.lat !== 0 && clientForRoute.lng !== 0) {
        const routeUrl = `https://www.google.com/maps/dir/?api=1&destination=${clientForRoute.lat},${clientForRoute.lng}&travelmode=driving`;
        setRouteModalUrl(routeUrl);
    } else {
        alert('Coordenadas de GPS para este cliente não foram encontradas.');
    }
  };

  return (
    <div className="h-full flex flex-col lg:flex-row gap-4">
      
      {/* Sidebar Controls */}
      <div className="w-full lg:w-80 flex flex-col gap-4">
        <Card className="flex-1 flex flex-col max-h-[50vh] lg:max-h-full">
            <div className="mb-4">
                <div className="flex justify-between items-center mb-1">
                   <h2 className="font-bold text-lg text-gray-900">Mapa de Ordens</h2>
                   <Layers className="w-4 h-4 text-gray-400" />
                </div>
                <p className="text-sm text-gray-500">
                    {currentUser.role === UserRole.TECHNICIAN 
                        ? 'Suas ordens e rotas em tempo real.' 
                        : 'Localização em tempo real das operações.'}
                </p>
            </div>

            <div className="mb-3">
              <label className="text-xs font-semibold text-gray-500 mb-2 block uppercase">Filtrar por Status</label>
              <select 
                className="w-full text-sm border-gray-300 rounded-lg shadow-sm focus:ring-emerald-500 focus:border-emerald-500"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
              >
                <option value="ALL">Todos os Status</option>
                {Object.keys(STATUS_COLORS).map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>
            
            <div className="space-y-3 overflow-y-auto pr-2 flex-1">
                {filteredOrders.length === 0 ? (
                    <div className="text-center py-6 text-gray-400 text-sm">
                        Nenhuma OS encontrada para os filtros atuais.
                    </div>
                ) : filteredOrders.map(order => (
                    <div 
                      key={order.id} 
                      className="p-3 rounded-lg border border-gray-200 hover:border-emerald-500 hover:bg-emerald-50/30 transition-all bg-white group"
                    >
                        <div className="cursor-pointer" onClick={() => handleCenterMap(order.client.lat, order.client.lng)}>
                            <div className="flex justify-between items-start mb-1">
                                <span className="font-bold text-gray-800 text-sm">#{order.osNumber}</span>
                                <div className={`w-2 h-2 rounded-full`} style={{ backgroundColor: MAP_PIN_COLORS[order.status] }} />
                            </div>
                            <p className="text-xs text-gray-600 font-medium truncate">{order.client.name}</p>
                            <p className="text-xs text-gray-400 truncate mb-2">{order.client.address}</p>
                        </div>
                        <div className="flex gap-2">
                             <Button 
                                onClick={() => handleRouteClick(order)}
                                className="w-full text-xs bg-gray-100 hover:bg-emerald-100 hover:text-emerald-700 px-2 py-1.5 rounded flex items-center justify-center gap-1 text-gray-700 transition-colors font-medium"
                             >
                                <Navigation className="w-3 h-3" /> Traçar Rota
                             </Button>
                        </div>
                    </div>
                ))}
            </div>
        </Card>
      </div>

      {/* Map Area */}
      <div className="flex-1 bg-gray-200 rounded-xl border border-gray-300 relative overflow-hidden shadow-inner group h-[50vh] lg:h-auto">
        <div id="map" ref={mapRef} className="w-full h-full z-0" />
        
        {/* Legend Overlay */}
        <div className="absolute bottom-6 left-6 bg-white/90 backdrop-blur-sm p-3 rounded-lg shadow-lg z-[400] max-w-xs hidden sm:block">
           <h4 className="text-xs font-bold text-gray-700 mb-2 uppercase tracking-wider">Legenda</h4>
           <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              {Object.entries(MAP_PIN_COLORS).slice(0, 6).map(([status, color]) => (
                <div key={status} className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }}></span>
                  <span className="text-[10px] text-gray-600 truncate">{status}</span>
                </div>
              ))}
           </div>
        </div>
      </div>

      <RouteModal url={routeModalUrl} onClose={() => setRouteModalUrl(null)} />
    </div>
  );
};

export default MapOrders;