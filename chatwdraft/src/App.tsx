import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Plus, Expand, X, Paperclip, MessageCircle, Sparkles, MousePointer2, ArrowUp, FileText, File, FolderOpen, ChevronLeft, MoreHorizontal } from 'lucide-react';

const mockChats = [
  { id: 1, title: "Liability assessment questions", date: "Jan 5, 2026" },
  { id: 2, title: "Settlement calculation review", date: "Jan 3, 2026" },
  { id: 3, title: "Medical documentation analysis", date: "Dec 28, 2025" },
];

const documentContent = {
  title: "Redacted Demand (Based Expulsion)",
  lastEdited: "Last edited: Jan 1, 2026",
  subject: "RE: Demand for Settlement - Personal Injury Claim of Jane Doe v. ABC Corporation",
  paragraphs: [
    { id: 1, text: "Dear Counsel," },
    { id: 2, text: "This letter serves as formal demand for settlement of all claims arising from the incident that occurred on March 15, 2023, at ABC Corporation's facility located at 123 Main Street, Anytown, State. Our client, Jane Doe, sustained serious injuries as a direct result of your client's negligence and failure to maintain safe premises.", selectable: true },
    { id: 3, text: "On the date in question, Ms. Doe was lawfully present at the facility as an invitee. While walking through the main hallway, she slipped and fell on a wet surface that had been recently mopped by facility staff. Despite the obvious hazard, no warning signs were posted, and no barriers were erected to prevent access to the dangerous area. This failure to warn constitutes negligence and demonstrates ABC Corporation's breach of its duty of care to invitees.", selectable: true },
    { id: 4, text: "As a result of the fall, Ms. Doe suffered a fractured wrist requiring surgical intervention, multiple contusions, and ongoing chronic pain. The medical records, attached as Exhibit A, clearly document the extent of her injuries. She underwent surgery on March 20, 2023, followed by eight weeks of physical therapy. Despite these treatments, she continues to experience limited range of motion and persistent discomfort that impacts her daily activities and ability to work.", selectable: true },
    { id: 5, text: "The economic damages in this case are substantial. Ms. Doe has incurred medical expenses totaling $47,500, including emergency room treatment, surgery, follow-up care, physical therapy, and ongoing pain management. Additionally, she lost wages amounting to $15,000 during her recovery period. These economic damages total $62,500 and are fully documented in the attached exhibits." },
    { id: 6, text: "Beyond the economic losses, Ms. Doe has suffered significant non-economic damages. She experienced severe pain and suffering during her recovery. The injury has permanently impaired her ability to engage in activities she previously enjoyed, including tennis and gardening. She continues to experience anxiety when visiting commercial establishments due to this traumatic incident." },
  ]
};

export default function DocumentChatExperience() {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [historyOpen, setHistoryOpen] = useState(false);
  const [currentChat, setCurrentChat] = useState(null);
  const [contextStatus, setContextStatus] = useState('optimal'); // 'optimal', 'acceptable', 'overloaded'

  // Consolidated selection state
  const [selection, setSelection] = useState({
    text: '',
    paragraphId: null,
    isLocked: false,
    showTooltip: false,
    tooltipPosition: { top: 0, left: 0 }
  });
  const messagesEndRef = useRef(null);
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (messages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setHistoryOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const handleSelectionChange = () => {
      if (selection.isLocked) return;
      if (selection.text) return; // Don't auto-clear once selected
      const windowSelection = window.getSelection();
      const text = windowSelection.toString().trim();
      if (text.length === 0 && selection.showTooltip) {
        setSelection(prev => ({ ...prev, showTooltip: false }));
      }
    };
    document.addEventListener('selectionchange', handleSelectionChange);
    return () => document.removeEventListener('selectionchange', handleSelectionChange);
  }, [selection.isLocked, selection.text, selection.showTooltip]);

  const handleTextSelect = (e, paragraph) => {
    if (!paragraph.selectable) return;
    const windowSelection = window.getSelection();
    const text = windowSelection.toString().trim();

    if (text.length > 0) {
      const rect = e.currentTarget.getBoundingClientRect();
      setSelection({
        text,
        paragraphId: paragraph.id,
        isLocked: false,
        showTooltip: true,
        tooltipPosition: {
          top: rect.top - 45,
          left: rect.left + rect.width / 2 - 120
        }
      });
    }
  };

  const handleAskAssistant = () => {
    setSelection(prev => ({ ...prev, isLocked: true, showTooltip: false }));
    inputRef.current?.focus();
  };

  const handleSend = () => {
    const hasActiveSelection = selection.text.length > 0;
    if (!inputValue.trim() && !hasActiveSelection) return;

    const newMessage = {
      id: Date.now(),
      type: 'user',
      content: inputValue || 'Explain this section to me',
      hasSelection: hasActiveSelection,
    };
    setMessages(prev => [...prev, newMessage]);
    setInputValue('');

    // Clear selection state completely
    setSelection({
      text: '',
      paragraphId: null,
      isLocked: false,
      showTooltip: false,
      tooltipPosition: { top: 0, left: 0 }
    });

    setTimeout(() => {
      setMessages(prev => [...prev, {
        id: Date.now(),
        type: 'assistant',
        content: 'Based on the document and your original sources, this section establishes the foundational liability claim. It outlines premises liability law which requires property owners to maintain safe conditions for invitees. The key elements cited are: duty of care, breach through failure to warn, and direct causation of injuries. This aligns with the case precedents in your source documents.',
      }]);
    }, 1000);
  };

  const handleNewChat = () => {
    setMessages([]);
    setCurrentChat(null);
    setHistoryOpen(false);
    setSelection({
      text: '',
      paragraphId: null,
      isLocked: false,
      showTooltip: false,
      tooltipPosition: { top: 0, left: 0 }
    });
  };

  const handleSelectChat = (chat) => {
    setCurrentChat(chat);
    setHistoryOpen(false);
    setMessages([
      { id: 1, type: 'user', content: 'What are the key liability factors in this case?' },
      { id: 2, type: 'assistant', content: 'Based on your sources, the key liability factors include: premises liability for failure to maintain safe conditions, negligence in not posting warning signs, and breach of duty of care to invitees...' },
    ]);
  };

  const dismissSelection = () => {
    // Completely reset selection state
    setSelection({
      text: '',
      paragraphId: null,
      isLocked: false,
      showTooltip: false,
      tooltipPosition: { top: 0, left: 0 }
    });
    // Clear browser selection
    window.getSelection().removeAllRanges();
  };

  return (
    <div className="w-full h-screen bg-gray-50 flex font-sans text-sm overflow-hidden">
      {/* Left Sidebar */}
      <div className="w-48 flex-shrink-0 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-100">
          <span className="font-semibold text-gray-900">Navigation</span>
        </div>
        <nav className="flex-1 p-2">
          <a href="#" className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:bg-gray-50 rounded-md">
            <FolderOpen className="w-4 h-4" />
            Documents
          </a>
          <a href="#" className="flex items-center gap-2 px-3 py-2 text-teal-700 bg-teal-50 rounded-md font-medium">
            <File className="w-4 h-4" />
            Demand Letter
          </a>
          <a href="#" className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:bg-gray-50 rounded-md">
            <FolderOpen className="w-4 h-4" />
            Case Files
          </a>
        </nav>
      </div>

      {/* Main Document Area */}
      <div className="flex-1 flex flex-col min-w-0 relative overflow-hidden">
        {/* Document Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button className="p-1 hover:bg-gray-100 rounded">
              <ChevronLeft className="w-4 h-4 text-gray-400" />
            </button>
            <span className="text-gray-400">|</span>
            <span className="text-gray-600">Select text in the document to start</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-400">
            {documentContent.lastEdited}
          </div>
        </div>

        {/* Document Content */}
        <div className="flex-1 overflow-auto p-8">
          <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <h1 className="text-xl font-semibold text-gray-900 mb-1">{documentContent.title}</h1>
            <p className="text-xs text-gray-400 mb-6">{documentContent.lastEdited}</p>
            
            <p className="text-xs text-gray-500 mb-6">{documentContent.subject}</p>
            
            <div className="space-y-4">
              {documentContent.paragraphs.map(para => (
                <p
                  key={para.id}
                  onMouseUp={(e) => handleTextSelect(e, para)}
                  className={`text-sm leading-relaxed transition-colors ${
                    para.selectable
                      ? 'cursor-text hover:bg-amber-50'
                      : 'text-gray-700'
                  } ${
                    selection.paragraphId === para.id
                      ? 'bg-amber-100 rounded px-1 -mx-1'
                      : 'text-gray-700'
                  }`}
                >
                  {para.text}
                </p>
              ))}
            </div>
          </div>
        </div>

        {/* Selection Tooltip */}
        {selection.showTooltip && (
          <div
            className="fixed z-50 bg-white rounded-lg shadow-lg border border-gray-200 flex overflow-hidden"
            style={{ top: selection.tooltipPosition.top, left: selection.tooltipPosition.left }}
          >
            <button
              onClick={dismissSelection}
              className="px-3 py-2 text-xs text-gray-600 hover:bg-gray-50 flex items-center gap-1.5 border-r border-gray-100"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Redraft Selection
            </button>
            <button
              onClick={handleAskAssistant}
              className="px-3 py-2 text-xs text-gray-600 hover:bg-gray-50 flex items-center gap-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              Ask assistant
            </button>
          </div>
        )}
      </div>

      {/* Right Chat Panel */}
      <div style={{ width: '672px' }} className="flex-shrink-0 bg-white border-l border-gray-200 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setHistoryOpen(!historyOpen)}
              className="flex items-center gap-1.5 text-sm font-medium text-gray-900 hover:text-gray-600 transition-colors"
            >
              {currentChat ? currentChat.title : 'New Chat'}
              <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${historyOpen ? 'rotate-180' : ''}`} />
            </button>
            
            {historyOpen && (
              <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                {currentChat && (
                  <>
                    <button
                      onClick={handleNewChat}
                      className="w-full px-3 py-2.5 text-left hover:bg-gray-50 transition-colors flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-900">New Chat</span>
                    </button>
                    <div className="border-t border-gray-100 my-1"></div>
                  </>
                )}
                <div className="px-3 py-2 text-xs font-medium text-gray-400 uppercase tracking-wide">
                  Previous Chats
                </div>
                {mockChats.map(chat => (
                  <button
                    key={chat.id}
                    onClick={() => handleSelectChat(chat)}
                    className="w-full px-3 py-2.5 text-left hover:bg-gray-50 transition-colors"
                  >
                    <div className="text-sm text-gray-900 truncate">{chat.title}</div>
                    <div className="text-xs text-gray-400 mt-0.5">{chat.date}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-1">
            <button onClick={handleNewChat} className="p-1.5 hover:bg-gray-100 rounded-md transition-colors" title="New chat">
              <Plus className="w-4 h-4 text-gray-500" />
            </button>
            <button className="p-1.5 hover:bg-gray-100 rounded-md transition-colors">
              <Expand className="w-4 h-4 text-gray-500" />
            </button>
            <button className="p-1.5 hover:bg-gray-100 rounded-md transition-colors text-xs text-gray-500">
              Close
            </button>
          </div>
        </div>

        {/* Chat Content */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden">
          {/* Empty State */}
          {messages.length === 0 && (
            <div className="p-6" style={{ backgroundColor: '#2A5057' }}>
              <h3 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
                <MessageCircle className="w-5 h-5" />
                Chat with Document
              </h3>
              <p className="text-sm text-white mb-4">
                Ask questions and interrogate your documents
              </p>
              <p className="text-sm text-slate-300 mb-2">
                Responses are grounded in the original sources used to create this document
              </p>
              <div className="flex items-center gap-3">
                <button className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white/10 border border-white/20 text-white rounded-full text-xs font-medium hover:bg-white/20 transition-colors">
                  <MousePointer2 className="w-3.5 h-3.5" />
                  original sources
                </button>
                <span className="text-xs text-slate-300">+ Add or adjust sources</span>
              </div>
            </div>
          )}

          {/* Messages */}
          {messages.map(msg => (
            <div key={msg.id} className={`px-4 py-4 max-w-full ${msg.type === 'assistant' ? 'bg-gray-50' : ''}`}>
              {msg.hasSelection && (
                <div className="inline-flex items-center gap-1.5 px-2 py-1 bg-gray-100 text-gray-700 rounded-md text-xs mb-2">
                  <MousePointer2 className="w-3 h-3" />
                  Selection
                </div>
              )}
              <p className="text-sm text-gray-700 leading-relaxed break-words overflow-hidden">{msg.content}</p>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="border-t border-gray-100 p-3 flex-shrink-0">
          {selection.isLocked && messages.length === 0 && (
            <div className="flex items-center justify-between text-sm text-gray-600 mb-4 px-1">
              <span className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4" />
                Ask AI Assistant a question about your selection
              </span>
              <button
                onClick={dismissSelection}
                className="p-1 hover:bg-gray-100 rounded transition-colors"
              >
                <X className="w-3.5 h-3.5 text-gray-400" />
              </button>
            </div>
          )}
          
          <div className="relative border border-gray-200 rounded-lg focus-within:ring-2 focus-within:ring-teal-500 focus-within:border-transparent">
            {/* Selection chip inside input */}
            {selection.text && (
              <div className="px-3 pt-2 pr-10 flex items-center gap-2">
                <div className={`inline-flex items-center gap-1.5 px-2 py-1 bg-gray-100 rounded-md text-xs ${contextStatus === 'overloaded' ? 'text-red-500' : 'text-gray-700'}`}>
                  <MousePointer2 className="w-3 h-3" />
                  Selection
                  <button onClick={dismissSelection} className="ml-1 hover:opacity-70">
                    <X className="w-3 h-3" />
                  </button>
                </div>
                <div className="relative group">
                  <button 
                    onClick={() => setContextStatus(prev => prev === 'optimal' ? 'acceptable' : prev === 'acceptable' ? 'overloaded' : 'optimal')}
                    className={`text-xs transition-colors ${contextStatus === 'overloaded' ? 'text-red-500 hover:text-red-600' : 'text-gray-400 hover:text-gray-600'}`}
                  >
                    {contextStatus === 'optimal' ? 'Optimal' : contextStatus === 'acceptable' ? 'Acceptable' : 'Overloaded'}
                  </button>
                  <div className={`absolute bottom-full left-0 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 ${contextStatus === 'overloaded' ? 'w-48' : 'whitespace-nowrap'}`}>
                    {contextStatus === 'optimal' && 'Current AI workload will yield our best output quality.'}
                    {contextStatus === 'acceptable' && 'Current AI workload is usable, but could be improved.'}
                    {contextStatus === 'overloaded' && 'Current AI workload may degrade quality. Select less for more reliable results.'}
                    <div className="absolute top-full left-3 border-4 border-transparent border-t-gray-900"></div>
                  </div>
                </div>
              </div>
            )}
            
            {/* Send button top right */}
            <button
              onClick={handleSend}
              className="absolute right-2 top-2 p-1.5 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
            >
              <ArrowUp className="w-3.5 h-3.5 text-gray-500" />
            </button>
            
            <textarea
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }}}
              placeholder="Ask Supio AI Assistant"
              rows={2}
              className={`w-full px-3 pr-10 text-sm resize-none focus:outline-none bg-transparent ${selection.text ? 'pt-2' : 'pt-3'} pb-1`}
            />
            
            <div className="flex items-center justify-between px-2 pb-2">
              <div className="flex items-center gap-1">
                <button className="p-1.5 hover:bg-gray-100 rounded transition-colors">
                  <Paperclip className="w-4 h-4 text-gray-400" />
                </button>
                <button className="flex items-center gap-1 px-2 py-1 hover:bg-gray-100 rounded transition-colors text-xs text-gray-500">
                  <MessageCircle className="w-3.5 h-3.5" />
                  Chat
                  <ChevronDown className="w-3 h-3" />
                </button>
                <button className="flex items-center gap-1 px-2 py-1 hover:bg-gray-100 rounded transition-colors text-xs text-gray-500">
                  <FileText className="w-3.5 h-3.5" />
                  Prompts
                </button>
                <button className="flex items-center gap-1.5 px-2.5 py-1 bg-white border border-gray-200 text-gray-600 rounded-full text-xs font-medium hover:bg-gray-50 transition-colors">
                  <MousePointer2 className="w-3.5 h-3.5" />
                  original sources
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}