
import React, { useState, useRef, useMemo, useEffect } from 'react';
import { ChatMessage, UserRole, OSStatus } from '../types';
import { Send, Phone, Video, MoreVertical, Search, Paperclip, Mic, CheckCheck, FileText, Cloud, Loader2, Briefcase, Users, PhoneOff, MicOff, VideoOff, Headset } from 'lucide-react';
import { useData } from '../contexts/DataContext';

const Chat: React.FC = () => {
  const { settings, technicians, clients, currentUser, orders } = useData();
  
  // Tenta iniciar com o primeiro técnico, se não houver, tenta o primeiro cliente
  const [activeChatId, setActiveChatId] = useState<string>('');
  
  const [messageInput, setMessageInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Estados para Chamada de Vídeo/Áudio
  const [isInCall, setIsInCall] = useState(false);
  const [callType, setCallType] = useState<'audio' | 'video' | null>(null);
  const [callStatus, setCallStatus] = useState<'dialing' | 'connected'>('dialing');
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Mock Messages (Incluindo conversa com Cliente)
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 1, text: 'Bom dia! A OS 2024-001 foi finalizada?', timestamp: '09:00', senderId: 'u1', type: 'text' },
    { id: 2, text: 'Bom dia Roberto! Sim, acabei de enviar as fotos no app.', timestamp: '09:02', senderId: 't1', type: 'text' },
    { id: 3, text: 'Olá, gostaria de saber a previsão de chegada do técnico.', timestamp: '10:15', senderId: 'c1', type: 'text' },
    { id: 4, text: 'O técnico Carlos já está a caminho, Sr. Cliente.', timestamp: '10:18', senderId: 'u1', type: 'text' },
  ]);

  // Filtros de contatos baseados no Role
  const { availableTechnicians, availableClients } = useMemo(() => {
      let techs = technicians;
      let clis = clients;

      if (currentUser.role === UserRole.CLIENT) {
          // Cliente vê apenas: Admin e Técnico da sua OS ativa
          const myActiveOS = orders.find(o => o.client.id === currentUser.id && o.technicianId);
          const allowedTechIds = new Set(['u1']); // u1 = Admin/Suporte
          if (myActiveOS && myActiveOS.technicianId) {
              allowedTechIds.add(myActiveOS.technicianId);
          }

          techs = technicians.filter(t => allowedTechIds.has(t.id) || t.role === UserRole.ADMIN);
          clis = []; 
      } else if (currentUser.role === UserRole.TECHNICIAN) {
          // TÉCNICO: Vê apenas clientes com OS ATIVAS atribuídas a ele
          const myActiveClientIds = new Set(
              orders
                  .filter(o => 
                      o.technicianId === currentUser.id && 
                      o.status !== OSStatus.FINISHED && 
                      o.status !== OSStatus.CANCELLED
                  )
                  .map(o => o.client.id)
          );
          
          clis = clients.filter(c => myActiveClientIds.has(c.id));
      }

      return {
          availableTechnicians: techs.filter(t => t.name.toLowerCase().includes(searchTerm.toLowerCase())),
          availableClients: clis.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()))
      };
  }, [technicians, clients, currentUser, orders, searchTerm]);

  // Set initial active chat
  useEffect(() => {
      // Se não há chat ativo OU o chat ativo não está mais na lista de disponíveis, reseta
      const isAvailable = availableTechnicians.some(t => t.id === activeChatId) || availableClients.some(c => c.id === activeChatId);
      
      if (!activeChatId || !isAvailable) {
          if (availableTechnicians.length > 0) setActiveChatId(availableTechnicians[0].id);
          else if (availableClients.length > 0) setActiveChatId(availableClients[0].id);
          else setActiveChatId('');
      }
  }, [availableTechnicians, availableClients, activeChatId]);


  // Helper para identificar quem é o contato ativo (Técnico ou Cliente)
  const activeContact = useMemo(() => {
    // Procura em todas as listas globais para garantir dados mesmo se filtrado temporariamente
    const tech = technicians.find(t => t.id === activeChatId);
    if (tech) return { ...tech, type: 'technician' };
    
    const client = clients.find(c => c.id === activeChatId);
    if (client) return { ...client, avatarUrl: client.photoUrl, type: 'client' };

    return null;
  }, [activeChatId, technicians, clients]);

  // --- Lógica de Chamada ---

  const startCall = async (type: 'audio' | 'video') => {
    setIsInCall(true);
    setCallType(type);
    setCallStatus('dialing');
    setIsMuted(false);
    setIsVideoOff(false);

    try {
        const constraints = {
            audio: true,
            video: type === 'video'
        };
        
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        streamRef.current = stream;

        if (localVideoRef.current && type === 'video') {
            localVideoRef.current.srcObject = stream;
        }

        // Simula atendimento após 2 segundos
        setTimeout(() => {
            setCallStatus('connected');
        }, 2000);

    } catch (error) {
        console.error("Erro ao acessar mídia", error);
        alert("Não foi possível acessar a câmera ou microfone. Verifique as permissões.");
        endCall();
    }
  };

  const endCall = () => {
    if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
    }
    setIsInCall(false);
    setCallType(null);
    setCallStatus('dialing');
  };

  const toggleMute = () => {
      if (streamRef.current) {
          streamRef.current.getAudioTracks().forEach(track => track.enabled = !track.enabled);
          setIsMuted(!isMuted);
      }
  };

  const toggleVideo = () => {
      if (streamRef.current && callType === 'video') {
          streamRef.current.getVideoTracks().forEach(track => track.enabled = !track.enabled);
          setIsVideoOff(!isVideoOff);
      }
  };

  // Efeito para garantir que o vídeo seja anexado se o status mudar ou se renderizar
  useEffect(() => {
      if (isInCall && callType === 'video' && streamRef.current && localVideoRef.current) {
          localVideoRef.current.srcObject = streamRef.current;
      }
  }, [isInCall, callType, callStatus]);


  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim()) return;

    const newMessage: ChatMessage = {
      id: Date.now(),
      text: messageInput,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      senderId: currentUser.id,
      type: 'text'
    };

    setMessages(prev => [...prev, newMessage]);
    setMessageInput('');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileUrl = URL.createObjectURL(file);
    const isImage = file.type.startsWith('image/');
    const driveEnabled = !!settings.googleDriveFolderId;

    const newMessage: ChatMessage = {
      id: Date.now(),
      text: isImage ? '📷 Imagem enviada' : '📎 Arquivo enviado',
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      senderId: currentUser.id,
      type: isImage ? 'image' : 'file',
      attachmentUrl: fileUrl,
      fileName: file.name,
      savedToDrive: false
    };

    setMessages(prev => [...prev, newMessage]);
    
    if (driveEnabled) {
        setTimeout(() => {
             setMessages(currentMessages => 
                currentMessages.map(msg => 
                    msg.id === newMessage.id ? { ...msg, savedToDrive: true } : msg
                )
             );
        }, 2500);
    }
    
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const currentChatMessages = messages.filter(msg => {
      if (msg.senderId === activeChatId) return true;
      if (msg.senderId === currentUser.id) return true;
      return false;
  });

  return (
    <div className="h-[calc(100vh-8rem)] bg-white rounded-2xl shadow-sm border border-gray-200 flex overflow-hidden relative">
      
      {/* --- CALL OVERLAY --- */}
      {isInCall && activeContact && (
          <div className="absolute inset-0 z-50 bg-gray-900 flex flex-col items-center justify-center text-white">
              {/* Background Blur or Video */}
              <div className="absolute inset-0 overflow-hidden opacity-50">
                  {callType === 'video' && !isVideoOff ? (
                       /* Simulação: Em um app real, aqui seria o vídeo remoto. Como é mock, deixamos escuro ou blur */
                       <div className="w-full h-full bg-gray-800" />
                  ) : (
                       <div className="w-full h-full bg-gray-900" />
                  )}
              </div>

              {/* Status Header */}
              <div className="absolute top-8 font-medium tracking-wide opacity-80 z-10">
                  {callStatus === 'dialing' ? 'Chamando...' : (callType === 'video' ? 'Chamada de Vídeo' : 'Chamada de Áudio')}
              </div>

              {/* Main User Avatar / Info */}
              <div className="z-10 flex flex-col items-center gap-4 mb-12">
                  <div className={`relative ${callStatus === 'dialing' ? 'animate-pulse' : ''}`}>
                      {activeContact.avatarUrl ? (
                          <img 
                            src={activeContact.avatarUrl} 
                            alt={activeContact.name} 
                            className="w-32 h-32 rounded-full object-cover border-4 border-gray-700 shadow-2xl" 
                          />
                      ) : (
                          <div className="w-32 h-32 rounded-full bg-blue-600 flex items-center justify-center text-4xl font-bold border-4 border-gray-700 shadow-2xl">
                              {activeContact.name.charAt(0)}
                          </div>
                      )}
                      {callStatus === 'connected' && (
                          <div className="absolute bottom-1 right-1 w-6 h-6 bg-emerald-500 border-2 border-white rounded-full"></div>
                      )}
                  </div>
                  <h2 className="text-2xl font-bold">{activeContact.name}</h2>
                  <p className="text-gray-400">
                      {callStatus === 'dialing' ? 'Aguardando resposta...' : '00:12'}
                  </p>
              </div>

              {/* Local Video (PIP) */}
              {callType === 'video' && (
                  <div className="absolute top-4 right-4 w-32 h-48 bg-black rounded-lg overflow-hidden border border-gray-600 shadow-lg z-20">
                      {!isVideoOff ? (
                          <video 
                              ref={localVideoRef} 
                              autoPlay 
                              muted 
                              playsInline 
                              className="w-full h-full object-cover transform -scale-x-100" 
                          />
                      ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gray-800">
                              <VideoOff className="w-8 h-8 text-gray-500" />
                          </div>
                      )}
                  </div>
              )}

              {/* Controls */}
              <div className="z-10 flex items-center gap-6 bg-gray-800/80 backdrop-blur-md p-4 rounded-full">
                  <button 
                    onClick={toggleMute}
                    className={`p-4 rounded-full transition-colors ${isMuted ? 'bg-white text-gray-900' : 'bg-gray-700/50 hover:bg-gray-600 text-white'}`}
                  >
                      {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
                  </button>
                  
                  <button 
                    onClick={endCall}
                    className="p-4 bg-red-500 hover:bg-red-600 text-white rounded-full transition-transform hover:scale-110 shadow-lg shadow-red-500/30"
                  >
                      <PhoneOff className="w-8 h-8" />
                  </button>

                  {callType === 'video' && (
                      <button 
                        onClick={toggleVideo}
                        className={`p-4 rounded-full transition-colors ${isVideoOff ? 'bg-white text-gray-900' : 'bg-gray-700/50 hover:bg-gray-600 text-white'}`}
                      >
                          {isVideoOff ? <VideoOff className="w-6 h-6" /> : <Video className="w-6 h-6" />}
                      </button>
                  )}
              </div>
          </div>
      )}

      {/* Sidebar List */}
      <div className="w-full md:w-80 border-r border-gray-200 flex flex-col bg-gray-50">
        <div className="p-4 border-b border-gray-200 bg-white">
          <h2 className="text-lg font-bold text-gray-800 mb-3">Mensagens</h2>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Buscar..." 
              className="w-full pl-9 pr-4 py-2 bg-gray-100 border-none rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto scrollbar-thin">
          
          {/* Seção Equipe / Suporte */}
          {availableTechnicians.length > 0 && (
              <>
                <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase bg-gray-100 flex items-center gap-2 sticky top-0">
                    {currentUser.role === UserRole.CLIENT ? <Headset className="w-3 h-3" /> : <Briefcase className="w-3 h-3" />} 
                    {currentUser.role === UserRole.CLIENT ? 'Suporte & Técnico' : 'Equipe Interna'}
                </div>
                {availableTechnicians.map(tech => (
                    <div 
                    key={tech.id}
                    onClick={() => setActiveChatId(tech.id)}
                    className={`px-4 py-3 flex items-center gap-3 cursor-pointer transition-colors border-b border-gray-100 last:border-0 ${activeChatId === tech.id ? 'bg-white border-l-4 border-l-emerald-500 shadow-sm' : 'hover:bg-gray-100 border-l-4 border-l-transparent'}`}
                    >
                    <div className="relative">
                        <img src={tech.avatarUrl} alt={tech.name} className="w-10 h-10 rounded-full object-cover" />
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></span>
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-baseline">
                        <h3 className={`text-sm font-medium truncate ${activeChatId === tech.id ? 'text-gray-900' : 'text-gray-700'}`}>{tech.name}</h3>
                        </div>
                        <p className="text-xs text-gray-500 truncate">{tech.role === UserRole.ADMIN ? 'Administrativo' : 'Técnico'}</p>
                    </div>
                    </div>
                ))}
              </>
          )}

          {/* Seção Clientes (Só aparece se não for cliente) */}
          {currentUser.role !== UserRole.CLIENT && availableClients.length > 0 && (
              <>
                <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase bg-gray-100 flex items-center gap-2 sticky top-0 mt-2">
                    <Users className="w-3 h-3" /> Clientes
                </div>
                {availableClients.map(client => (
                    <div 
                    key={client.id}
                    onClick={() => setActiveChatId(client.id)}
                    className={`px-4 py-3 flex items-center gap-3 cursor-pointer transition-colors border-b border-gray-100 last:border-0 ${activeChatId === client.id ? 'bg-white border-l-4 border-l-blue-500 shadow-sm' : 'hover:bg-gray-100 border-l-4 border-l-transparent'}`}
                    >
                    <div className="relative">
                        {client.photoUrl ? (
                            <img src={client.photoUrl} alt={client.name} className="w-10 h-10 rounded-full object-cover" />
                        ) : (
                            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                                {client.name.charAt(0)}
                            </div>
                        )}
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-baseline">
                        <h3 className={`text-sm font-medium truncate ${activeChatId === client.id ? 'text-gray-900' : 'text-gray-700'}`}>{client.name}</h3>
                        </div>
                        <p className="text-xs text-gray-500 truncate">{client.address.split(',')[0]}</p>
                    </div>
                    </div>
                ))}
              </>
          )}

          {availableTechnicians.length === 0 && availableClients.length === 0 && (
              <div className="p-4 text-center text-sm text-gray-400">Nenhum contato encontrado.</div>
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="hidden md:flex flex-1 flex-col bg-[#e5ddd5]/30">
        {activeContact ? (
        <>
            {/* Chat Header */}
            <div className="h-16 px-6 border-b border-gray-200 bg-white flex items-center justify-between">
            <div className="flex items-center gap-3">
                {activeContact.avatarUrl ? (
                    <img src={activeContact.avatarUrl} alt={activeContact.name} className="w-10 h-10 rounded-full object-cover" />
                ) : (
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                        {activeContact.name.charAt(0)}
                    </div>
                )}
                <div>
                <h3 className="font-bold text-gray-900">{activeContact.name}</h3>
                <span className={`text-xs flex items-center gap-1 ${(activeContact as any).type === 'technician' ? 'text-emerald-600' : 'text-blue-600'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${(activeContact as any).type === 'technician' ? 'bg-emerald-600' : 'bg-blue-600'}`}></span>
                    {(activeContact as any).type === 'technician' ? 'Online agora' : 'Cliente'}
                </span>
                </div>
            </div>
            <div className="flex items-center gap-4 text-gray-500">
                <button 
                    onClick={() => startCall('audio')}
                    className="hover:text-emerald-600 transition-colors p-2 hover:bg-gray-100 rounded-full" 
                    title="Ligar"
                >
                    <Phone className="w-5 h-5" />
                </button>
                <button 
                    onClick={() => startCall('video')}
                    className="hover:text-emerald-600 transition-colors p-2 hover:bg-gray-100 rounded-full" 
                    title="Chamada de Vídeo"
                >
                    <Video className="w-5 h-5" />
                </button>
                <button className="hover:text-emerald-600 transition-colors"><MoreVertical className="w-5 h-5" /></button>
            </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png')] bg-repeat opacity-90">
            {currentChatMessages.map((msg) => {
                const isMe = msg.senderId === currentUser.id;
                const hasAttachment = msg.type === 'image' || msg.type === 'file';
                const driveConfigured = !!settings.googleDriveFolderId;

                return (
                <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <div 
                    className={`
                        max-w-[70%] rounded-lg px-4 py-2 shadow-sm relative
                        ${isMe ? 'bg-emerald-500 text-white rounded-tr-none' : 'bg-white text-gray-800 rounded-tl-none'}
                    `}
                    >
                    {/* Render Logic */}
                    {msg.type === 'image' ? (
                        <div className="mb-1">
                            <img 
                                src={msg.attachmentUrl} 
                                alt="Anexo" 
                                className="max-w-full w-64 h-auto rounded-lg border border-black/10" 
                            />
                        </div>
                    ) : msg.type === 'file' ? (
                        <div className={`flex items-center gap-3 p-3 rounded-lg mb-1 ${isMe ? 'bg-emerald-600' : 'bg-gray-100'}`}>
                            <div className="bg-white/20 p-2 rounded">
                                <FileText className={`w-6 h-6 ${isMe ? 'text-white' : 'text-gray-600'}`} />
                            </div>
                            <div className="flex flex-col overflow-hidden">
                                <span className={`text-sm font-semibold truncate ${isMe ? 'text-white' : 'text-gray-800'}`}>{msg.fileName}</span>
                                <span className={`text-xs ${isMe ? 'text-emerald-100' : 'text-gray-500'}`}>Documento</span>
                            </div>
                        </div>
                    ) : (
                        <p className="text-sm leading-relaxed">{msg.text}</p>
                    )}

                    <div className={`flex items-center justify-end gap-1 mt-1 text-[10px] ${isMe ? 'text-emerald-100' : 'text-gray-400'}`}>
                        {/* Drive Sync Indicator */}
                        {hasAttachment && driveConfigured && isMe && (
                            <div className="mr-1" title={msg.savedToDrive ? "Salvo no Google Drive" : "Enviando para Drive..."}>
                                {msg.savedToDrive ? (
                                    <Cloud className="w-3 h-3 text-white/80" />
                                ) : (
                                    <Loader2 className="w-3 h-3 animate-spin text-white/80" />
                                )}
                            </div>
                        )}
                        
                        <span>{msg.timestamp}</span>
                        {isMe && <CheckCheck className="w-3 h-3" />}
                    </div>
                    </div>
                </div>
                );
            })}
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-gray-200">
            <form onSubmit={handleSendMessage} className="flex items-end gap-3">
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    onChange={handleFileUpload}
                />
                <button 
                    type="button" 
                    onClick={triggerFileInput}
                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                    title="Anexar arquivo"
                >
                <Paperclip className="w-5 h-5" />
                </button>
                <div className="flex-1 bg-gray-100 rounded-2xl flex items-center px-4 py-2 focus-within:ring-1 focus-within:ring-emerald-500 ring-offset-1">
                <input 
                    type="text" 
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    placeholder="Digite uma mensagem..." 
                    className="flex-1 bg-transparent border-none outline-none text-sm text-gray-800 placeholder-gray-500 max-h-32"
                />
                </div>
                {messageInput.trim() ? (
                <button type="submit" className="p-3 bg-emerald-500 text-white rounded-full hover:bg-emerald-600 shadow-md transition-transform transform active:scale-95">
                    <Send className="w-5 h-5" />
                </button>
                ) : (
                <button type="button" className="p-3 bg-gray-100 text-gray-500 rounded-full hover:bg-gray-200">
                    <Mic className="w-5 h-5" />
                </button>
                )}
            </form>
            </div>
        </>
        ) : (
            <div className="flex-1 flex items-center justify-center p-4 text-center text-gray-500">
                Selecione um contato para começar.
            </div>
        )}
      </div>

      {/* Mobile Overlay Placeholder */}
      <div className="md:hidden flex-1 flex items-center justify-center p-4 text-center text-gray-500">
        Selecione uma conversa para começar.
      </div>
    </div>
  );
};

export default Chat;
