import { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaPaperPlane, FaPaperclip, FaTimes, FaClock, FaImage, FaSearch } from 'react-icons/fa';
import { FiInfo } from 'react-icons/fi';
import { useChatbot } from '../../contexts/ChatbotContext';
import ChatMessage from './ChatMessage';
import VoiceRecordingOverlay from './Voicerecordingoverlay.jsx';










// AI Icon Component
const AIIcon = ({ className, size = 24 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    className={className}
  >
    <defs>
      <linearGradient id="aiGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#6366f1" />
        <stop offset="50%" stopColor="#8b5cf6" />
        <stop offset="100%" stopColor="#06b6d4" />
      </linearGradient>
    </defs>
    <path
      d="M12 2L2 7L12 12L22 7L12 2Z"
      stroke="url(#aiGradient)"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="url(#aiGradient)"
      fillOpacity="0.2"
    />
    <path
      d="M2 17L12 22L22 17"
      stroke="url(#aiGradient)"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M2 12L12 17L22 12"
      stroke="url(#aiGradient)"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle
      cx="12"
      cy="12"
      r="3"
      fill="url(#aiGradient)"
      fillOpacity="0.6"
    />
  </svg>
);

// Continue Conversation Component
const ContinueConversation = ({ onContinue, onDismiss, useremail, sessionId, trendingProducts, setTrendingProducts }) => {
  // Mock recent searches - replace with actual data from your backend/context
    const [recentSearches, setRecentSearches] = useState(null);

  if (recentSearches === null) {
    // Fetch only once
  fetch('http://localhost:5001/get-leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ useremail: useremail, session_id: sessionId}),
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setRecentSearches(data.leads);
          setTrendingProducts(data.top_leads);
          console.log('Recent searches:', data);
        } else {
          setRecentSearches([]);
        }
      })
      .catch(err => {
        console.error('Fetch failed:', err);
        setRecentSearches([]);
      });

    return null; // Or loading...
  }

const formatTimeAgo = (timestamp) => {
  const time = new Date(timestamp); // Parses ISO string like "2025-06-21T11:58:30.830491"
  const now = new Date();
  const diff = now - time;

  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
};


  return (
    <motion.div
      initial={{ opacity: 0, y: -20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20, scale: 0.95 }}
      transition={{ 
        duration: 0.4,
        type: "spring",
        stiffness: 300,
        damping: 30
      }}
      className="mb-4 bg-white/10 backdrop-blur-2xl rounded-2xl border border-white/20 overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(139, 92, 246, 0.1))'
      }}
    >
      {/* Header */}
      <div className="p-4 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-gradient-to-r from-blue-500/30 to-purple-600/30 backdrop-blur-sm rounded-full p-2 border border-white/20">
            <FaClock className="text-blue-300" size={14} />
          </div>
          <div>
            <h4 className="text-white font-semibold text-sm">Insights</h4>
            <p className="text-white/60 text-xs">Recommendations & Trends</p>
          </div>
        </div>
        <motion.button
          onClick={onDismiss}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          className="text-white/40 hover:text-white/80 p-1 rounded-full hover:bg-white/10 transition-colors"
        >
          <FaTimes size={12} />
        </motion.button>
      </div>

      {/* Recommendations Section */}
      <div className="p-4">
        <h5 className="text-white/80 font-semibold text-xs mb-2">Recommendations based on your searches</h5>
        <div className="max-h-48 overflow-y-auto">
          {recentSearches.map((search, index) => (
            <motion.button
              key={search.id}
              onClick={() => onContinue(search)}
              whileHover={{ scale: 1.02, x: 4 }}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="w-full p-3 mb-2 last:mb-0 bg-white/5 hover:bg-white/15 backdrop-blur-sm rounded-xl border border-white/10 hover:border-white/20 transition-all duration-300 flex items-center space-x-3 text-left group"
            >
              {/* Image */}
              <div className="relative">
                <div className="w-12 h-12 rounded-xl overflow-hidden border border-white/20 bg-white/10 flex items-center justify-center">
                  {search.image ? (
                    <img 
                      src={search.image} 
                      alt={search.query}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div className="w-full h-full bg-gradient-to-br from-blue-400/20 to-purple-500/20 flex items-center justify-center" style={{ display: search.image ? 'none' : 'flex' }}>
                    <FaSearch className="text-white/40" size={16} />
                  </div>
                </div>
                {/* Glow effect */}
                <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-400/20 to-purple-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-md -z-10"></div>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium truncate group-hover:text-blue-200 transition-colors">
                  {search.query}
                </p>
                <div className="flex items-center space-x-2 mt-1">
                  <span className="text-white/50 text-xs">{formatTimeAgo(search.timestamp)}</span>
                  <span className="text-white/30 text-xs">•</span>
                  <span className="text-white/40 text-xs capitalize">{search.type}</span>
                </div>
              </div>

              {/* Arrow */}
              <motion.div
                className="text-white/30 group-hover:text-blue-300 transition-colors"
                animate={{ x: [0, 4, 0] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M9 18L15 12L9 6"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </motion.div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Trending Products Section */}
      <div className="px-4 pt-2 pb-4">
        <h5 className="text-white/80 font-semibold text-xs mb-2">Trending Products</h5>
        <div className="w-full">
    
          {trendingProducts.map((product) => (
            <motion.div
              key={product.id}
              onClick={() => onContinue({ query: product.query, id: product.id, type: product.type })}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className="mb-2 cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-white/70 text-sm">{product.query}</span>
                <span className="text-white/50 text-xs">{product.count} searches</span>
              </div>
              <div className="h-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full mt-1" style={{ width: `${Math.min(product.count * 10, 100)}%` }}></div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 py-3 bg-white/5 backdrop-blur-sm border-t border-white/10">
        <p className="text-white/40 text-xs text-center">
          Tap any item to continue that conversation
        </p>
      </div>

    </motion.div>
  );
};

// Siri Recording Animation Component
const SiriRecordingAnimation = ({ isRecording }) => {
  return (
    <div className="flex items-center space-x-1">
      {[...Array(3)].map((_, i) => (
        <motion.div
          key={i}
          className="w-1 bg-gradient-to-t from-red-400 to-pink-500 rounded-full"
          animate={isRecording ? {
            height: [8, 16, 8],
            opacity: [0.5, 1, 0.5]
          } : { height: 8, opacity: 0.5 }}
          transition={{
            duration: 0.8,
            repeat: isRecording ? Infinity : 0,
            delay: i * 0.1,
            ease: "easeInOut"
          }}
          style={{ height: 8 }}
        />
      ))}
    </div>
  );
};

function Chatbot() {
  const { 
    isOpen, 
    messages, 
    isRecording,
    toggleChatbot, 
    addMessage, 
    toggleRecording 
  } = useChatbot();
  
  const [inputMessage, setInputMessage] = useState('');
  const [attachment, setAttachment] = useState(null);
  const [showContinueConversation, setShowContinueConversation] = useState(true);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const [trendingProducts, setTrendingProducts] = useState([]);
  const sessionId = sessionStorage.getItem('chatSessionId') || `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  sessionStorage.setItem('chatSessionId', sessionId);
  const useremail = "johnwick@gmail.com";

  const suggestions = [
    "price history of iPhone 14",
    "review summary of airpods",
    "Best laptop under ₹50,000",
    "Latest smartphones",
    "Compare iPhone 13 and Galaxy S21",
    "Top smartwatches 2025",
    "Budget 4K TVs"
  ];

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (messagesEndRef.current && isOpen) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  // Show continue conversation when chatbot opens
  useEffect(() => {
    if (isOpen) {
      setShowContinueConversation(true);
    } else {
      setShowContinueConversation(false);
    }
  }, [isOpen]);








  const analyzeImage = async (file) => {
    try {
      const formData = new FormData();
      formData.append('image', file);
      
  const response = await fetch('http://localhost:5001/analyze-image', {
        method: 'POST',
        body: formData,
      });
      
      const data = await response.json();
      if (data.success) {
        return data.description;
      } else {
        throw new Error(data.error || 'Failed to analyze image');
      }
    } catch (error) {
      console.error('Error analyzing image:', error);
      return null;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    

    if (inputMessage.trim() || attachment) {
      const userMsg = inputMessage.trim();
      let finalMessage = userMsg;
      
      // If there's an image attachment, analyze it first
      if (attachment && attachment.file && attachment.type.startsWith('image/')) {
        addMessage('Analyzing image...', 'bot');
        
        const imageDescription = await analyzeImage(attachment.file);
        
        if (imageDescription) {
          finalMessage = userMsg 
            ? `Image shows: ${imageDescription}. User query: ${userMsg}`
            : `What can you tell me about this image that shows: ${imageDescription}`;
          
          addMessage(`Image identified: ${imageDescription}`, 'bot');
        } else {
          addMessage('Sorry, I could not analyze the image. Please try again.', 'bot');
          return;
        }
      }
      
      addMessage(userMsg, 'user', attachment);
      setInputMessage('');
      setAttachment(null);

      try {
  const res = await fetch('http://localhost:5001/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: finalMessage, type: "text", session_id: sessionId, useremail: useremail }),
        });

        const data = await res.json();
        if (data.data) {
          // Ensure we're adding a string, not an object
          const messageText = typeof data.data === 'string' ? data.data : JSON.stringify(data.data);
          addMessage(messageText, 'bot');
        } else {
          addMessage("Sorry, I didn't understand that.", 'bot');
        }
      } catch (error) {
        console.error('Error connecting to chatbot API:', error);
        addMessage('Error contacting chatbot. Please try again later.', 'bot');
      }
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAttachment({
        name: file.name,
        type: file.type,
        size: file.size,
        file: file // Add the actual file object for image analysis
      });
    }
  };

  const handleSuggestionClick = async (text) => {
   
    
    addMessage(text, 'user');
    try {
  const res = await fetch('http://localhost:5001/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, type: "text", session_id: sessionId, useremail: useremail }),
      });

      const data = await res.json();
      if (data.data) {
        // Ensure we're adding a string, not an object
        const messageText = typeof data.data === 'string' ? data.data : JSON.stringify(data.data);
        addMessage(messageText, 'bot');
      } else {
        addMessage("Sorry, I didn't understand that.", 'bot');
      }
    } catch (error) {
      console.error('Error connecting to chatbot API:', error);
      addMessage('Error contacting chatbot. Please try again later.', 'bot');
    }
  };

  const handleContinueConversation = async (search) => {
    
    
    // Add the search query as a user message
    addMessage(search.query, 'user');
    
    try {
  const res = await fetch('http://localhost:5001/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: `review summary of ${search.query}`, 
          type: "text", 
          session_id: sessionId, 
          useremail: useremail 
        }),
      });

      const data = await res.json();
      if (data.data) {
        const messageText = typeof data.data === 'string' ? data.data : JSON.stringify(data.data);
        addMessage(messageText, 'bot');
      } else {
        addMessage("Sorry, I didn't understand that.", 'bot');
      }
    } catch (error) {
      console.error('Error connecting to chatbot API:', error);
      addMessage('Error contacting chatbot. Please try again later.', 'bot');
    }
  };

  const handleVoiceRecording = () => {
    toggleRecording();
  };




  
  return (
    <>
      {/* Voice Recording Overlay */}
      <VoiceRecordingOverlay 
        isRecording={isRecording} 
        onClose={() => toggleRecording()} 
      />

      {/* Chatbot Toggle Button */}
      <motion.button
        className="fixed bottom-6 right-6 bg-white/10 backdrop-blur-2xl text-white rounded-full w-16 h-16 flex items-center justify-center shadow-2xl z-30 border border-white/20 transition-all duration-300"
        whileHover={{ 
          scale: 1.1,
          boxShadow: "0 25px 50px rgba(99, 102, 241, 0.3)",
          background: "rgba(255, 255, 255, 0.2)"
        }}
        whileTap={{ scale: 0.95 }}
        onClick={toggleChatbot}
        style={{
          background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.2), rgba(139, 92, 246, 0.2))',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-blue-400/20 to-purple-500/20 rounded-full blur-xl"></div>
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="relative z-10"
            >
              <FaTimes size={22} />
            </motion.div>
          ) : (
            <motion.div
              key="ai"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="relative z-10"
            >
              <AIIcon size={28} />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>
      
      {/* Chatbot Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.9 }}
            transition={{ 
              duration: 0.3,
              type: "spring",
              stiffness: 300,
              damping: 30
            }}
            className="fixed bottom-24 right-6 w-full max-w-md bg-white/10 backdrop-blur-2xl rounded-3xl shadow-2xl overflow-hidden z-30 flex flex-col border border-white/20"
            style={{ 
              height: '65vh', 
              maxHeight: 'calc(100vh - 120px)',
              background: 'linear-gradient(135deg, rgba(0, 0, 0, 0.61), rgba(255, 255, 255, 0.05))'
            }}
          >
            {/* Chatbot Header */}
            <div className="bg-gradient-to-r from-blue-500/20 to-purple-600/20 backdrop-blur-xl text-white p-5 flex justify-between items-center relative overflow-hidden border-b border-white/10">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-400/10 to-purple-500/10"></div>
              <div className="relative z-10 flex items-center space-x-3">
                <div className="bg-white/20 backdrop-blur-sm rounded-full p-2 border border-white/30">
                  <AIIcon size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-lg"> XENO CRM chatbot</h3>
                  <p className="text-white/70 text-sm">Always here to help</p>
                </div>
              </div>
              <button 
                onClick={toggleChatbot}
                className="relative z-10 text-white/60 hover:text-white transition-colors p-2 rounded-full hover:bg-white/10 backdrop-blur-sm"
              >
                <FaTimes size={18} />
              </button>
            </div>
            
            {/* Messages Container */}
            <div className="flex-1 overflow-y-auto p-5 bg-gradient-to-b from-transparent to-white/5">
              {/* Continue Conversation Component */}
              <AnimatePresence>
                {showContinueConversation && (
                <ContinueConversation
                  onContinue={handleContinueConversation}
                  onDismiss={() => setShowContinueConversation(false)}
                  useremail={useremail}
                  sessionId={sessionId}
                  trendingProducts={trendingProducts}
                  setTrendingProducts={setTrendingProducts}
                />
                )}
              </AnimatePresence>

              <AnimatePresence>
                {messages.map((message) => (
                  <ChatMessage 
                    key={message.id} 
                    message={message} 
                  />
                ))}
              </AnimatePresence>
              <div ref={messagesEndRef} />
            </div>
            
            {/* Recording Indicator */}
            <AnimatePresence>
              {isRecording && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-red-500/10 backdrop-blur-sm px-6 py-4 flex items-center justify-center space-x-3 border-t border-red-300/20"
                >
                  <SiriRecordingAnimation isRecording={isRecording} />
                  <motion.span 
                    className="text-red-300 font-medium text-sm"
                    animate={{ opacity: [1, 0.5, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    Listening...
                  </motion.span>
                </motion.div>
              )}
            </AnimatePresence>
            
            {/* Attachment Preview */}
            <AnimatePresence>
              {attachment && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-blue-500/10 backdrop-blur-sm px-5 py-3 flex items-center justify-between border-t border-blue-300/20"
                >
                  <div className="flex items-center space-x-2 truncate">
                    <div className="w-8 h-8 bg-blue-400/20 backdrop-blur-sm rounded-lg flex items-center justify-center border border-blue-400/30">
                      <FaPaperclip className="text-blue-300" size={12} />
                    </div>
                    <div className="truncate">
                      <p className="text-sm font-medium text-blue-200">{attachment.name}</p>
                      <p className="text-xs text-blue-300/70">{(attachment.size / 1024).toFixed(1)} KB</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setAttachment(null)}
                    className="text-blue-300/60 hover:text-blue-200 p-1 rounded-full hover:bg-blue-400/20 transition-colors backdrop-blur-sm"
                  >
                    <FaTimes size={14} />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Suggested Prompts */}
            <div className="overflow-hidden border-t border-white/10">
              <motion.div
                initial={{ x: '120%' }}
                animate={{ x: '-400%' }}
                transition={{
                  repeat: Infinity,
                  repeatType: "loop",
                  duration: 40,
                  ease: "linear"
                }}
                className="whitespace-nowrap px-4 py-2 text-sm flex gap-4"
              >
                {suggestions.map((suggestion, idx) => (
                  <motion.button
                    key={idx}
                    onClick={() => handleSuggestionClick(suggestion)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white/80 hover:text-white px-3 py-1 rounded-full border border-white/20 transition-all shadow-sm"
                  >
                    {suggestion}
                  </motion.button>
                ))}
              </motion.div>
            </div>
            
            {/* Input Form */}
            <div className="p-4 inset-0 bg-gradient-to-r from-blue-400/10 to-purple-500/10 backdrop-blur-sm border-t border-white/10">
              <div className="flex items-center space-x-2 bg-white/10 backdrop-blur-sm rounded-2xl px-4 py-3 border border-white/20 focus-within:bg-white/15 focus-within:border-white/30 transition-all duration-300">
                <motion.button
                  style={{ color: 'rgba(176, 175, 175, 0.88)' }}
                  type="button"
                  onClick={() => fileInputRef.current.click()}
                  className="text-white/60 hover:text-white transition-colors p-1 rounded-full hover:bg-white/10 backdrop-blur-sm"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <FaPaperclip size={16} />
                </motion.button>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                />
                
                <motion.button
                  type="button"
                  onClick={handleVoiceRecording}
                  className={`p-2 rounded-full transition-all duration-300 backdrop-blur-sm ${
                    isRecording 
                      ? 'text-red-300 bg-red-500/20 border border-red-400/30' 
                      : 'text-white/60 hover:text-white hover:bg-white/10'
                  }`}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  animate={isRecording ? {
                    boxShadow: ["0 0 0 0 rgba(239, 68, 68, 0.4)", "0 0 0 10px rgba(239, 68, 68, 0)"]
                  } : {}}
                  transition={isRecording ? { duration: 1.5, repeat: Infinity } : {}}
                >
                  <AIIcon size={16} />
                </motion.button>
                
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSubmit(e)}
                  placeholder="Type your message..."
                  className="flex-1 bg-transparent border-none focus:outline-none text-white placeholder-white/50 text-sm"
                  disabled={isRecording}
                />
                
                <motion.button
                  type="button"
                  style={{ color: 'rgba(195, 93, 175, 0.88)' }}
                  onClick={handleSubmit}
                  disabled={(!inputMessage.trim() && !attachment) || isRecording}
                  className={`p-2 rounded-full transition-all duration-300 backdrop-blur-sm ${
                    (!inputMessage.trim() && !attachment) || isRecording
                      ? 'text-white/30 cursor-not-allowed' 
                      : 'text-white bg-gradient-to-r from-blue-500/40 to-purple-600/40 hover:from-blue-500/60 hover:to-purple-600/60 border border-white/20'
                  }`}
                  whileHover={(!inputMessage.trim() && !attachment) || isRecording ? {} : { scale: 1.1 }}
                  whileTap={(!inputMessage.trim() && !attachment) || isRecording ? {} : { scale: 0.95 }}
                >
                  <FaPaperPlane size={14} />
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default Chatbot;