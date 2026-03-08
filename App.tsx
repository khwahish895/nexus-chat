
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { User, UserRole, Message, Group } from './types';
import { MOCK_USERS, MOCK_GROUPS, INITIAL_MESSAGES } from './constants';
import { Icon } from './components/Icon';
import { UserDashboard } from './components/Dashboards/UserDashboard';
import { AdminDashboard } from './components/Dashboards/AdminDashboard';
import { moderateMessage, chatWithAI, getAISummary } from './services/gemini';

// --- Sub-components (Internal for scoping) ---

const SidebarItem: React.FC<{
  active?: boolean;
  onClick: () => void;
  icon?: keyof typeof import('lucide-react');
  label: string;
  count?: number;
  avatar?: string;
  status?: string;
}> = ({ active, onClick, icon, label, count, avatar, status }) => (
  <div
    onClick={onClick}
    className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-all duration-200 border-l-4 ${
      active 
        ? 'bg-blue-50 border-blue-600 text-blue-700' 
        : 'hover:bg-slate-50 border-transparent text-slate-600'
    }`}
  >
    {avatar ? (
      <div className="relative">
        <img src={avatar} className="w-10 h-10 rounded-full object-cover" alt={label} />
        {status === 'online' && <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></span>}
      </div>
    ) : (
      <div className={`p-2 rounded-lg ${active ? 'bg-blue-100' : 'bg-slate-100'}`}>
        <Icon name={icon as any} size={18} />
      </div>
    )}
    <div className="flex-1 overflow-hidden">
      <p className="text-sm font-semibold truncate">{label}</p>
      {status && status !== 'online' && <p className="text-[10px] text-slate-400 truncate">{status}</p>}
    </div>
    {count && (
      <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
        {count}
      </span>
    )}
  </div>
);

// --- Main App Component ---

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [view, setView] = useState<'chats' | 'dashboard' | 'admin'>('chats');
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [isTyping, setIsTyping] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  // File attachment state
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const messageEndRef = useRef<HTMLDivElement>(null);
  
  // Log file attachment state changes
  useEffect(() => {
    console.log('[DEBUG] Attached file state:', attachedFile ? {
      name: attachedFile.name,
      type: attachedFile.type,
      size: attachedFile.size
    } : 'null');
  }, [attachedFile]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      console.log('[DEBUG] File selected:', file.name, file.type, file.size);
      setAttachedFile(file);
    }
  };

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeChatId, view]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !activeChatId) return;

    const content = inputMessage.trim();
    
    // If no message and no file, return
    if (!content && !attachedFile) return;

    setInputMessage('');
    let fileContent = '';
    let fileType: 'text' | 'image' | 'file' | 'system' = 'text';

    // Process file if attached
    if (attachedFile) {
      console.log('[DEBUG] Processing attached file:', attachedFile.name);
      fileType = attachedFile.type.startsWith('image/') ? 'image' : 'file';
      
      // Read file content for text files
      if (attachedFile.type === 'text/plain' || attachedFile.name.endsWith('.txt')) {
        fileContent = await attachedFile.text();
        console.log('[DEBUG] File content read:', fileContent.substring(0, 100) + '...');
      } else {
        fileContent = `[Attached file: ${attachedFile.name}]`;
      }
    }

    // Combine message with file content if applicable
    const fullContent = content + (fileContent ? (content ? '\\n' : '') + fileContent : '');

    // AI Moderation Step
    const moderation = await moderateMessage(content || fullContent);
    
    const newMessage: Message = {
      id: Date.now().toString(),
      senderId: currentUser.id,
      receiverId: activeChatId,
      content: fullContent,
      timestamp: new Date().toISOString(),
      status: 'sent',
      type: fileType,
      isFlagged: moderation.isToxic,
      fileName: attachedFile?.name
    };

    setMessages(prev => [...prev, newMessage]);
    setAttachedFile(null);

    // Simulate AI response if chatting with AI bot
    if (activeChatId === 'ai-bot') {
      setIsTyping(true);
      const aiHistory = messages
        .filter(m => m.receiverId === 'ai-bot' || m.senderId === 'ai-bot')
        .slice(-6)
        .map(m => ({ role: m.senderId === 'ai-bot' ? 'model' : 'user' as any, text: m.content }));
      
      // If file was attached, tell the AI about it
      const messageWithFileContext = attachedFile 
        ? `User has attached a file: ${attachedFile.name}. ${content}`
        : content;
      
      const response = await chatWithAI(messageWithFileContext, aiHistory);
      setIsTyping(false);
      
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        senderId: 'ai-bot',
        receiverId: currentUser.id,
        content: response,
        timestamp: new Date().toISOString(),
        status: 'read',
        type: 'text'
      };
      setMessages(prev => [...prev, aiMessage]);
    }
  };

  const handleSummarize = async () => {
    if (!activeChatId) return;
    setIsSummarizing(true);
    const chatMsgs = messages
      .filter(m => m.receiverId === activeChatId)
      .map(m => {
        const sender = MOCK_USERS.find(u => u.id === m.senderId)?.name || 'Unknown';
        return `${sender}: ${m.content}`;
      });
    
    if (chatMsgs.length === 0) {
      setSummary("No messages to summarize yet.");
    } else {
      const res = await getAISummary(chatMsgs);
      setSummary(res);
    }
    setIsSummarizing(false);
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl overflow-hidden p-8 text-center">
          <div className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 transform rotate-12">
            <Icon name="Zap" size={40} className="text-white -rotate-12" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 mb-2">NexusChat</h1>
          <p className="text-slate-500 mb-8">Sign in to your project environment</p>
          
          <div className="space-y-3">
            {MOCK_USERS.map(user => (
              <button
                key={user.id}
                onClick={() => {
                  setCurrentUser(user);
                  if (user.role === UserRole.ADMIN) setView('admin');
                }}
                className="w-full flex items-center gap-4 p-4 rounded-xl border-2 border-slate-100 hover:border-blue-500 hover:bg-blue-50 transition-all text-left"
              >
                <img src={user.avatar} className="w-12 h-12 rounded-full" alt={user.name} />
                <div className="flex-1">
                  <p className="font-bold text-slate-800">{user.name}</p>
                  <p className="text-xs text-slate-500 uppercase tracking-widest">{user.role}</p>
                </div>
                <Icon name="ArrowRight" className="text-slate-300" />
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const activeChatEntity = activeChatId?.startsWith('g') 
    ? MOCK_GROUPS.find(g => g.id === activeChatId) 
    : MOCK_USERS.find(u => u.id === activeChatId);

  const displayedMessages = messages.filter(m => 
    m.receiverId === activeChatId || (m.senderId === activeChatId && m.receiverId === currentUser.id)
  );

  return (
    <div className="h-screen flex bg-white overflow-hidden text-slate-900">
      {/* Sidebar */}
      <aside className="w-80 flex-shrink-0 border-r border-slate-100 flex flex-col bg-white">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Icon name="Zap" size={16} className="text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">NexusChat</span>
          </div>
          <div className="flex gap-1">
            <button className="p-2 hover:bg-slate-50 rounded-lg text-slate-400"><Icon name="Plus" size={20}/></button>
            <button className="p-2 hover:bg-slate-50 rounded-lg text-slate-400"><Icon name="Search" size={20}/></button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar py-2">
          {/* Main Navigation */}
          <div className="px-4 mb-4">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Main</p>
            <SidebarItem 
              label="Messages" 
              icon="MessageCircle" 
              active={view === 'chats'} 
              onClick={() => setView('chats')} 
            />
            <SidebarItem 
              label="Dashboard" 
              icon="LayoutDashboard" 
              active={view === 'dashboard'} 
              onClick={() => setView('dashboard')} 
            />
            {currentUser.role === UserRole.ADMIN && (
              <SidebarItem 
                label="Admin Panel" 
                icon="ShieldCheck" 
                active={view === 'admin'} 
                onClick={() => setView('admin')} 
              />
            )}
          </div>

          {/* Groups */}
          <div className="px-4 mb-4">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Groups</p>
            {MOCK_GROUPS.map(group => (
              <SidebarItem 
                key={group.id} 
                label={group.name} 
                avatar={group.avatar}
                active={activeChatId === group.id && view === 'chats'} 
                onClick={() => { setActiveChatId(group.id); setView('chats'); setSummary(null); }} 
              />
            ))}
          </div>

          {/* Direct Messages */}
          <div className="px-4">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Direct Messages</p>
            {MOCK_USERS.filter(u => u.id !== currentUser.id).map(user => (
              <SidebarItem 
                key={user.id} 
                label={user.name} 
                avatar={user.avatar}
                status={user.status}
                active={activeChatId === user.id && view === 'chats'} 
                onClick={() => { setActiveChatId(user.id); setView('chats'); setSummary(null); }} 
              />
            ))}
          </div>
        </div>

        {/* User Profile Mini Card */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center gap-3">
          <img src={currentUser.avatar} className="w-10 h-10 rounded-full border border-slate-200" alt="me" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold truncate">{currentUser.name}</p>
            <p className="text-[10px] text-slate-500 uppercase">{currentUser.role}</p>
          </div>
          <button 
            onClick={() => setCurrentUser(null)} 
            className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors"
          >
            <Icon name="LogOut" size={18} />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative">
        {view === 'dashboard' && <UserDashboard user={currentUser} />}
        {view === 'admin' && <AdminDashboard />}
        {view === 'chats' && (
          activeChatId ? (
            <>
              {/* Chat Header */}
              <header className="h-16 flex-shrink-0 border-b border-slate-100 flex items-center justify-between px-6 bg-white z-10">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <img 
                      src={'avatar' in activeChatEntity! ? (activeChatEntity as any).avatar : ''} 
                      className="w-10 h-10 rounded-full object-cover" 
                      alt="chat" 
                    />
                    {'status' in activeChatEntity! && (activeChatEntity as any).status === 'online' && (
                      <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></span>
                    )}
                  </div>
                  <div>
                    <h2 className="font-bold text-slate-900">{'name' in activeChatEntity! ? activeChatEntity.name : ''}</h2>
                    <p className="text-xs text-slate-400">
                      {'status' in activeChatEntity! ? (activeChatEntity as any).status : (activeChatEntity as any).description}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  {activeChatId.startsWith('g') && (
                    <button 
                      onClick={handleSummarize}
                      disabled={isSummarizing}
                      className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold hover:bg-blue-100 transition-colors"
                    >
                      <Icon name="Sparkles" size={14} />
                      {isSummarizing ? 'Summarizing...' : 'AI Summary'}
                    </button>
                  )}
                  <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-400"><Icon name="Phone" size={20}/></button>
                  <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-400"><Icon name="Video" size={20}/></button>
                  <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-400"><Icon name="Info" size={20}/></button>
                </div>
              </header>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50 relative">
                {summary && (
                  <div className="sticky top-0 z-20 mb-6 bg-blue-600 text-white p-4 rounded-2xl shadow-xl flex gap-4 animate-in fade-in slide-in-from-top-4 duration-500">
                    <div className="bg-white/20 p-2 rounded-lg h-fit">
                      <Icon name="Bot" className="text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-1">
                        <h4 className="font-bold text-sm">Conversation Summary</h4>
                        <button onClick={() => setSummary(null)}><Icon name="X" size={14}/></button>
                      </div>
                      <div className="text-xs leading-relaxed whitespace-pre-wrap opacity-90">
                        {summary}
                      </div>
                    </div>
                  </div>
                )}

                {displayedMessages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-slate-400">
                    <Icon name="MessageSquareDashed" size={48} className="mb-4 opacity-20" />
                    <p>No messages yet. Start the conversation!</p>
                  </div>
                ) : (
                  displayedMessages.map((msg, idx) => {
                    const isMe = msg.senderId === currentUser.id;
                    const sender = MOCK_USERS.find(u => u.id === msg.senderId);
                    
                    return (
                      <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} animate-in fade-in duration-300`}>
                        {!isMe && (
                          <span className="text-[10px] font-bold text-slate-400 ml-11 mb-1">{sender?.name}</span>
                        )}
                        <div className={`flex items-end gap-3 max-w-[80%] ${isMe ? 'flex-row-reverse' : ''}`}>
                          {!isMe && <img src={sender?.avatar} className="w-8 h-8 rounded-full border border-slate-200" alt="avatar" />}
                          <div className="flex flex-col">
                            <div className={`px-4 py-2.5 rounded-2xl shadow-sm text-sm relative ${
                              isMe ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none'
                            } ${msg.isFlagged ? 'border-red-500 border-2 bg-red-50' : ''}`}>
                              {msg.isFlagged && (
                                <div className="text-[10px] font-bold text-red-600 mb-1 flex items-center gap-1">
                                  <Icon name="ShieldAlert" size={12} /> MODERATED: TOXIC CONTENT DETECTED
                                </div>
                              )}
                              {msg.content}
                            </div>
                            <div className={`flex items-center gap-1 mt-1 ${isMe ? 'justify-end' : 'justify-start'}`}>
                              <span className="text-[9px] text-slate-400">
                                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                              {isMe && <Icon name={msg.status === 'read' ? 'CheckCheck' : 'Check'} size={12} className="text-blue-500" />}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                {isTyping && (
                  <div className="flex items-center gap-2 text-slate-400 text-xs ml-11 italic">
                    <span className="flex gap-1">
                      <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce"></span>
                      <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                      <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                    </span>
                    Nexus AI is typing...
                  </div>
                )}
                <div ref={messageEndRef} />
              </div>

              {/* Chat Input */}
              <div className="p-4 bg-white border-t border-slate-100">
                <form onSubmit={handleSendMessage} className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-2xl p-2 px-4 shadow-inner focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition-all">
                  <input
                    type="file"
                    id="file-input"
                    onChange={handleFileSelect}
                    className="hidden"
                    accept=".txt,.pdf,.doc,.docx,.png,.jpg,.jpeg"
                  />
                  <label htmlFor="file-input" className="text-slate-400 hover:text-blue-600 transition-colors cursor-pointer">
                    <Icon name="Paperclip" />
                  </label>
                  {attachedFile && (
                    <div className="flex items-center gap-2 bg-blue-50 px-3 py-1.5 rounded-lg text-xs text-blue-600">
                      <Icon name="File" size={14} />
                      <span className="truncate max-w-[150px]">{attachedFile.name}</span>
                      <button
                        type="button"
                        onClick={() => {
                          console.log('[DEBUG] File removed');
                          setAttachedFile(null);
                        }}
                        className="hover:text-red-500"
                      >
                        <Icon name="X" size={14} />
                      </button>
                    </div>
                  )}
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder="Type your message here..."
                    className="flex-1 bg-transparent border-none outline-none text-sm py-2 placeholder:text-slate-400"
                  />
                  <div className="flex items-center gap-2">
                    <button type="button" className="text-slate-400 hover:text-blue-600 transition-colors">
                      <Icon name="Smile" />
                    </button>
                    <button 
                      type="submit" 
                      disabled={!inputMessage.trim()}
                      className={`p-2 rounded-xl transition-all ${
                        inputMessage.trim() ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' : 'bg-slate-200 text-slate-400'
                      }`}
                    >
                      <Icon name="Send" size={18} />
                    </button>
                  </div>
                </form>
                <div className="flex justify-between items-center mt-2 px-2">
                   <p className="text-[10px] text-slate-400">Press Enter to send. <span className="font-bold">Nexus AI</span> moderates all content.</p>
                   <div className="flex gap-4 text-[10px] font-bold text-slate-300 uppercase tracking-tighter">
                      <span>Encryption: AES-256</span>
                      <span>Latency: 24ms</span>
                   </div>
                </div>
              </div>
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center bg-slate-50/50 p-12 text-center">
              <div className="w-24 h-24 bg-white rounded-3xl shadow-xl flex items-center justify-center mb-6 border border-slate-100 text-blue-600">
                <Icon name="MessagesSquare" size={48} />
              </div>
              <h2 className="text-2xl font-bold text-slate-800 mb-2">Select a Conversation</h2>
              <p className="text-slate-500 max-w-xs mb-8">Choose a person or group from the sidebar to start collaborating in real-time.</p>
              
              <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <Icon name="Zap" className="text-blue-500 mb-2" />
                  <p className="text-xs font-bold text-slate-800">Fast Sync</p>
                  <p className="text-[10px] text-slate-500">Under 50ms delivery</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <Icon name="Shield" className="text-emerald-500 mb-2" />
                  <p className="text-xs font-bold text-slate-800">Secure AI</p>
                  <p className="text-[10px] text-slate-500">Auto-moderated content</p>
                </div>
              </div>
            </div>
          )
        )}
      </main>
    </div>
  );
}
