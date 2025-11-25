import React, { useState, useRef, useMemo, useEffect } from 'react';
import { ChatMessage, UserRole, OSStatus, User, Client } from '../types';
import { Send, Phone, Video, MoreVertical, Search, Paperclip, Mic, CheckCheck, FileText, Cloud, Loader2, Briefcase, Users, PhoneOff, MicOff, VideoOff, Headset } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { supabase } from '../src/integrations/supabase/client';

const Chat: React.FC = () => {
  const { technicians, clients, currentUser, orders } = useData();
  
  const [activeChatId, setActiveChatId] = useState<string>('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messageInput, setMessageInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Estados para Chamada de Vídeo/Áudio (Simulação Visual)
  const [isInCall, setIsInCall] = useState(false);
  const [callType, setCallType] = useState<'audio' | 'video' | null>(null);
  const [callStatus, setCallStatus] = useState<'dialing' | 'connected'>('dialing');
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // --- LÓGICA DE PERMISSÕES DE CONTATO ---
  const { availableTechnicians, availableClients } = useMemo(() => {
    if (!currentUser) return { availableTechnicians: [], availableClients: [] };

    let techs: User[] = [];
    let clis: Client[] = [];

    const admins = technicians.filter(t => t.role === UserRole.ADMIN && t.id !== currentUser.id);

    if (currentUser.role === UserRole.ADMIN) {
      techs = technicians.filter(t => t.id !== currentUser.id);
      clis = clients;
    } else if (currentUser.role === UserRole.TECHNICIAN) {
      const otherTechs = technicians.filter(t => t.role === UserRole.TECHNICIAN && t.id !== currentUser.id);
      techs = [...admins, ...otherTechs];
      
      const myActiveClientIds = new Set(
        orders
          .filter(o => o.technicianId === currentUser.id && o.status !== OSStatus.FINISHED && o.status !== OSStatus.CANCELLED)
          .map(o => o.client.id)
      );
      clis = clients.filter(c => myActiveClientIds.has(c.id));
    } else if (currentUser.role === UserRole.CLIENT) {
      const myActiveOS = orders.find(o => o.client.id === currentUser.id && o.status !== OSStatus.FINISHED && o.status !== OSStatus.CANCELLED);
      const assignedTechId = myActiveOS?.technicianId;
      const assignedTech = technicians.find(t => t.id === assignedTechId);
      
      techs = [...admins];
      if (assignedTech) techs.push(assignedTech);
      clis = [];
    }

    return {
      availableTechnicians: techs.filter(t => t.name.toLowerCase().includes(searchTerm.toLowerCase())),
      availableClients: clis.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()))
    };
  }, [technicians, clients, currentUser, orders, searchTerm]);

  // --- LÓGICA DE DADOS DO CHAT ---

  useEffect(() => {
    const isAvailable = availableTechnicians.some(t => t.id === activeChatId) || availableClients.some(c => c.id === activeChatId);
    if (!activeChatId || !isAvailable) {
      if (availableTechnicians.length > 0) setActiveChatId(availableTechnicians[0].id);
      else if (availableClients.length > 0) setActiveChatId(availableClients[0].id);
      else setActiveChatId('');
    }
  }, [availableTechnicians, availableClients, activeChatId]);

  useEffect(() => {
    if (!activeChatId || !currentUser) return;

    // 1. Fetch initial messages
    const fetchMessages = async () => {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .or(`and(sender_id.eq.${currentUser.id},receiver_id.eq.${activeChatId}),and(sender_id.eq.${activeChatId},receiver_id.eq.${currentUser.id})`)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Error fetching messages:', error);
      } else {
        setMessages(data as ChatMessage[]);
      }
    };

    fetchMessages();

    // 2. Set up the real-time subscription
    const channel = supabase
      .channel(`public:chat_messages`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
        },
        (payload) => {
          const newMessage = payload.new as ChatMessage;
          // Client-side filter to ensure the message belongs to the active chat
          if (
            (newMessage.sender_id === currentUser.id && newMessage.receiver_id === activeChatId) ||
            (newMessage.sender_id === activeChatId && newMessage.receiver_id === currentUser.id)
          ) {
            setMessages((currentMessages) => {
              if (currentMessages.some((msg) => msg.id === newMessage.id)) {
                return currentMessages;
              }
              return [...currentMessages, newMessage];
            });
          }
        }
      )
      .subscribe();

    // 3. Clean up the subscription
    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeChatId, currentUser]);

  const activeContact = useMemo(() => {
    const allContacts: (User | Client)[] = [...technicians, ...clients];
    const contact = allContacts.find(c => c.id === activeChatId);
    if (!contact) return null;
    
    const isTech = 'role' in contact;
    return {
        ...contact,
        avatarUrl: isTech ? contact.avatarUrl : contact.photoUrl,
        type: isTech ? 'technician' : 'client'
    };
  }, [activeChatId, technicians, clients]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || !currentUser || !activeChatId) return;

    const content = messageInput;
    setMessageInput('');

    const { error } = await supabase.from('chat_messages').insert({
      sender_id: currentUser.id,
      receiver_id: activeChatId,
      content: content,
      message_type: 'text'
    });

    if (error) {
      console.error('Error sending message:', error);
      setMessageInput(content); // Restore input on error
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !currentUser || !activeChatId) return;

    setIsUploading(true);
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}.${fileExt}`;
    const filePath = `public/${currentUser.id}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('chat_attachments')
      .upload(filePath, file);

    if (uploadError) {
      alert('Erro ao enviar anexo. Verifique se o bucket "chat_attachments" existe e é público.');
      console.error(uploadError);
      setIsUploading(false);
      return;
    }

    const { data } = supabase.storage.from('chat_attachments').getPublicUrl(filePath);
    const publicUrl = data.publicUrl;
    const messageType = file.type.startsWith('image/') ? 'image' : 'file';

    const { error: insertError } = await supabase.from('chat_messages').insert({
      sender_id: currentUser.id,
      receiver_id: activeChatId,
      content: file.name,
      message_type: messageType,
      attachment_url: publicUrl
    });

    if (insertError) console.error('Error saving attachment message:', insertError);
    
    setIsUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // --- Lógica de Chamada (Simulação Visual) ---
  const startCall = async (type: 'audio' | 'video') => {
    setIsInCall(true);
    setCallType(type);
    setCallStatus('dialing');
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: type === 'video' });
        streamRef.current = stream;
        if (localVideoRef.current && type === 'video') localVideoRef.current.srcObject = stream;
        setTimeout(() => setCallStatus('connected'), 2000);
    } catch (error) {
        console.error("Erro ao acessar mídia", error);
        alert("Não foi possível acessar a câmera ou microfone.");
        endCall();
    }
  };
  const endCall = () => {
    if (streamRef.current) streamRef.current.getTracks().forEach(track => track.stop());
    setIsInCall(false);
  };
  const toggleMute = () => setIsMuted(!isMuted);
  const toggleVideo = () => setIsVideoOff(!isVideoOff);

  return (
    <div className="h-[calc(100vh-8rem)] bg-white rounded-2xl shadow-sm border border-gray-200 flex overflow-hidden relative">
      
      {isInCall && activeContact && (
          <div className="absolute inset-0 z-50 bg-gray-900 flex flex-col items-center justify-center text-white">
              <div className="absolute top-8 font-medium">{callStatus === 'dialing' ? 'Chamando...' : 'Em chamada'}</div>
              <div className="z-10 flex flex-col items-center gap-4 mb-12">
                  <img src={activeContact.avatarUrl} alt={activeContact.name} className="w-32 h-32 rounded-full object-cover border-4 border-gray-700" />
                  <h2 className="text-2xl font-bold">{activeContact.name}</h2>
                  <p className="text-gray-400">{callStatus === 'dialing' ? 'Aguardando...' : '00:12'}</p>
              </div>
              {callType === 'video' && (
                  <div className="absolute top-4 right-4 w-32 h-48 bg-black rounded-lg overflow-hidden border border-gray-600">
                      {!isVideoOff && <video ref={localVideoRef} autoPlay muted playsInline className="w-full h-full object-cover" />}
                  </div>
              )}
              <div className="z-10 flex items-center gap-6 bg-gray-800/80 p-4 rounded-full">
                  <button onClick={toggleMute} className={`p-4 rounded-full ${isMuted ? 'bg-white text-gray-900' : 'bg-gray-700/50'}`}><MicOff className="w-6 h-6" /></button>
                  <button onClick={endCall} className="p-4 bg-red-500 rounded-full"><PhoneOff className="w-8 h-8" /></button>
                  {callType === 'video' && <button onClick={toggleVideo} className={`p-4 rounded-full ${isVideoOff ? 'bg-white text-gray-900' : 'bg-gray-700/50'}`}><VideoOff className="w-6 h-6" /></button>}
              </div>
          </div>
      )}

      <div className="w-full md:w-80 border-r border-gray-200 flex flex-col bg-gray-50">
        <div className="p-4 border-b border-gray-200 bg-white">
          <h2 className="text-lg font-bold text-gray-800 mb-3">Mensagens</h2>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Buscar..." className="w-full pl-9 pr-4 py-2 bg-gray-100 border-none rounded-lg text-sm" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {availableTechnicians.length > 0 && (
              <>
                <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase bg-gray-100 flex items-center gap-2 sticky top-0">
                    {currentUser?.role === UserRole.CLIENT ? <Headset className="w-3 h-3" /> : <Briefcase className="w-3 h-3" />} 
                    {currentUser?.role === UserRole.CLIENT ? 'Suporte & Técnico' : 'Equipe Interna'}
                </div>
                {availableTechnicians.map(tech => (
                    <div key={tech.id} onClick={() => setActiveChatId(tech.id)} className={`px-4 py-3 flex items-center gap-3 cursor-pointer ${activeChatId === tech.id ? 'bg-white border-l-4 border-l-emerald-500' : 'hover:bg-gray-100 border-l-4 border-l-transparent'}`}>
                        <img src={tech.avatarUrl} alt={tech.name} className="w-10 h-10 rounded-full object-cover" />
                        <div className="flex-1 min-w-0">
                            <h3 className="text-sm font-medium truncate">{tech.name}</h3>
                            <p className="text-xs text-gray-500 truncate">{tech.role === UserRole.ADMIN ? 'Administrativo' : 'Técnico'}</p>
                        </div>
                    </div>
                ))}
              </>
          )}
          {currentUser?.role !== UserRole.CLIENT && availableClients.length > 0 && (
              <>
                <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase bg-gray-100 flex items-center gap-2 sticky top-0 mt-2">
                    <Users className="w-3 h-3" /> Clientes
                </div>
                {availableClients.map(client => (
                    <div key={client.id} onClick={() => setActiveChatId(client.id)} className={`px-4 py-3 flex items-center gap-3 cursor-pointer ${activeChatId === client.id ? 'bg-white border-l-4 border-l-blue-500' : 'hover:bg-gray-100 border-l-4 border-l-transparent'}`}>
                        {client.photoUrl ? <img src={client.photoUrl} alt={client.name} className="w-10 h-10 rounded-full object-cover" /> : <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center font-bold">{client.name.charAt(0)}</div>}
                        <div className="flex-1 min-w-0">
                            <h3 className="text-sm font-medium truncate">{client.name}</h3>
                            <p className="text-xs text-gray-500 truncate">{client.address.split(',')[0]}</p>
                        </div>
                    </div>
                ))}
              </>
          )}
          {availableTechnicians.length === 0 && availableClients.length === 0 && <div className="p-4 text-center text-sm text-gray-400">Nenhum contato disponível.</div>}
        </div>
      </div>

      <div className="hidden md:flex flex-1 flex-col bg-[#e5ddd5]/30">
        {activeContact && currentUser ? (
        <>
            <div className="h-16 px-6 border-b border-gray-200 bg-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <img src={activeContact.avatarUrl} alt={activeContact.name} className="w-10 h-10 rounded-full object-cover" />
                    <div>
                        <h3 className="font-bold text-gray-900">{activeContact.name}</h3>
                        <span className="text-xs text-emerald-600">Online</span>
                    </div>
                </div>
                <div className="flex items-center gap-4 text-gray-500">
                    <button onClick={() => startCall('audio')} className="hover:text-emerald-600"><Phone className="w-5 h-5" /></button>
                    <button onClick={() => startCall('video')} className="hover:text-emerald-600"><Video className="w-5 h-5" /></button>
                    <button className="hover:text-emerald-600"><MoreVertical className="w-5 h-5" /></button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png')]">
            {messages.map((msg) => {
                const isMe = msg.sender_id === currentUser.id;
                return (
                <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] rounded-lg px-4 py-2 shadow-sm ${isMe ? 'bg-emerald-500 text-white rounded-tr-none' : 'bg-white text-gray-800 rounded-tl-none'}`}>
                        {msg.message_type === 'image' ? (
                            <a href={msg.attachment_url} target="_blank" rel="noopener noreferrer"><img src={msg.attachment_url} alt="Anexo" className="max-w-full w-64 h-auto rounded-lg" /></a>
                        ) : msg.message_type === 'file' ? (
                            <a href={msg.attachment_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-2 rounded-lg bg-black/10 hover:bg-black/20"><FileText className="w-6 h-6" /> <span className="text-sm font-semibold">{msg.content}</span></a>
                        ) : (
                            <p className="text-sm">{msg.content}</p>
                        )}
                        <div className={`flex items-center justify-end gap-1 mt-1 text-[10px] ${isMe ? 'text-emerald-100' : 'text-gray-400'}`}>
                            <span>{new Date(msg.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
                            {isMe && <CheckCheck className="w-3 h-3" />}
                        </div>
                    </div>
                </div>
                );
            })}
            <div ref={messagesEndRef} />
            </div>

            <div className="p-4 bg-white border-t border-gray-200">
                <form onSubmit={handleSendMessage} className="flex items-end gap-3">
                    <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileUpload} />
                    <button type="button" onClick={() => fileInputRef.current?.click()} className="p-2 text-gray-400 hover:text-gray-600" disabled={isUploading}>
                        {isUploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Paperclip className="w-5 h-5" />}
                    </button>
                    <div className="flex-1 bg-gray-100 rounded-2xl flex items-center px-4 py-2">
                        <input type="text" value={messageInput} onChange={(e) => setMessageInput(e.target.value)} placeholder="Digite uma mensagem..." className="flex-1 bg-transparent border-none outline-none text-sm" />
                    </div>
                    <button type="submit" className="p-3 bg-emerald-500 text-white rounded-full hover:bg-emerald-600" disabled={!messageInput.trim()}>
                        <Send className="w-5 h-5" />
                    </button>
                </form>
            </div>
        </>
        ) : (
            <div className="flex-1 flex items-center justify-center p-4 text-center text-gray-500">Selecione um contato para começar.</div>
        )}
      </div>
    </div>
  );
};

export default Chat;