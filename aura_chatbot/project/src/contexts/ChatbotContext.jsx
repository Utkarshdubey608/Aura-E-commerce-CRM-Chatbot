import { createContext, useContext, useState, useRef, useCallback, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

const ChatbotContext = createContext();
  const useremail = "johnwick@gmail.com"; // Replace with actual user email if needed

export function useChatbot() {
  return useContext(ChatbotContext);
}

export function ChatbotProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: uuidv4(),
      sender: 'bot',
      text: 'Hello! How can I help you today?',
      timestamp: new Date()
    }
  ]);
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const recognitionRef = useRef(null);
  const isSpeakingRef = useRef(false);
  const continuousRecognitionRef = useRef(null);
  const synth = window.speechSynthesis;

  const sessionId = sessionStorage.getItem('chatSessionId') || `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  sessionStorage.setItem('chatSessionId', sessionId);





  // 🔈 Select a soft female voice
  function getSoftFemaleVoice() {
    let voices = synth.getVoices();
    if (!voices.length) return null;

    const preferred = "Google UK English Female";
    let voice = voices.find(v => v.name === preferred);

    if (!voice) {
      const englishVoices = voices.filter(v => v.lang.startsWith('en'));
      voice = englishVoices.find(v => v.name.toLowerCase().includes('female')) || englishVoices[0] || voices[0];
    }
    return voice;
  }

  // Start continuous listening during TTS
  const startContinuousListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.log("❌ Speech recognition not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = true; // Keep listening continuously
    recognition.interimResults = true; // Get interim results for real-time logging
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      console.log("🎤 Continuous listening started during TTS...");
      setIsRecording(true);
    };

    recognition.onresult = (event) => {
      // Log all speech being heard in real-time
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;

        // Regex to match whole words:  stop, listen (case-insensitive)
        const stopWordsRegex = /\b(stop|listen)\b/i;
        const listenWordsRegex_exit = /\b(exit|mute)\b/i;

        if (stopWordsRegex.test(transcript)) {
          console.log("❗ Stop word detected in transcript!");
          //if word setected it stops the current tts and starts listening again
          window.speechSynthesis.cancel();

          setTimeout(() => {
          startListening();
        }, 500);
        }

         if (listenWordsRegex_exit.test(transcript)) {
          console.log("❗ exit word detected in transcript!");
          //if word setected it stops the current tts and starts listening again
          window.speechSynthesis.cancel();
        }


        
        if (event.results[i].isFinal) {
          console.log("🎯 Final transcript during TTS:", transcript);
        } else {
          console.log("🔄 Interim transcript during TTS:", transcript);
        }
      }
    };

    recognition.onerror = (event) => {
      console.error("❌ Continuous recognition error:", event.error);
    };

    recognition.onend = () => {
      console.log("🔇 Continuous listening ended");
      setIsRecording(false);
    };

    recognition.start();
    continuousRecognitionRef.current = recognition;
  };

  // Stop continuous listening
  const stopContinuousListening = () => {
    if (continuousRecognitionRef.current) {
      continuousRecognitionRef.current.stop();
      continuousRecognitionRef.current = null;
      setIsRecording(false);
      console.log("🔇 Stopped continuous listening");
    }
  };

  const speakText = (text) => {
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = getSoftFemaleVoice();

    utterance.voice = voice;
    utterance.rate = 0.95;
    utterance.pitch = 1.3;
    utterance.lang = "en-US";

    utterance.onstart = () => {
      console.log("🔊 TTS started, enabling microphone...");
      isSpeakingRef.current = true;
      setIsSpeaking(true);
      // Start continuous listening when TTS begins
      startContinuousListening();
    };

    utterance.onend = () => {
      console.log("🔇 TTS ended, stopping continuous listening...");
      isSpeakingRef.current = false;
      setIsSpeaking(false);
      // Stop continuous listening when TTS ends
      stopContinuousListening();
      // Resume normal listening after a brief delay
      setTimeout(() => {
        startListening();
      }, 500);
    };

    utterance.onerror = (event) => {
      console.error("❌ TTS error:", event.error);
      isSpeakingRef.current = false;
      setIsSpeaking(false);
      stopContinuousListening();
    };

    synth.cancel(); // Stop any current speech
    synth.speak(utterance);
  };

  const addMessage = (text, sender = 'user', attachment = null) => {
    setMessages(prev => [
      ...prev,
      {
        id: uuidv4(),
        sender,
        text,
        attachment,
        timestamp: new Date()
      }
    ]);
  };

  const handleBotResponse = async (text) => {
    if (!text?.trim()) return;
    try {
  const response = await fetch('http://localhost:5001/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, type: "voice",session_id: sessionId,useremail: useremail })
      });

      const data = await response.json();
      const reply = data.data || "I'm not sure I understood that.";
      addMessage(reply, 'bot');
      speakText(reply); 
    } catch (error) {
      const errMsg = "🚫 Error contacting server. Please try again.";
      console.error(error);
      addMessage(errMsg, 'bot');
      speakText(errMsg);
    }
  };

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      addMessage("❌ Speech recognition not supported in this browser.", 'bot');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      console.log("🎤 Normal listening started...");
      if (isSpeakingRef.current) {
        synth.cancel();
        isSpeakingRef.current = false;
        setIsSpeaking(false);
      }
      setIsRecording(true);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      console.log("🎯 User said:", transcript);
      if (transcript.trim()) {
        addMessage(transcript, 'user');
        handleBotResponse(transcript);
      } else {
        const msg = "🤔 Didn't catch that. Please try again.";
        addMessage(msg, 'bot');
        speakText(msg);
      }
    };

    recognition.onerror = (event) => {
      console.error("❌ Recognition error:", event.error);
      setIsRecording(false);
    };

    recognition.onend = () => {
      console.log("🔇 Normal listening ended");
      setIsRecording(false);
    };

    recognition.start();
    recognitionRef.current = recognition;
  };

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      stopContinuousListening();
      setIsRecording(false);
    } else {
      startListening();
    }
  };

  const toggleChatbot = () => setIsOpen(prev => !prev);

  const clearMessages = () => {
    setMessages([
      {
        id: uuidv4(),
        sender: 'bot',
        text: 'Hello! How can I help you today?',
        timestamp: new Date()
      }
    ]);
  };

  // Cleanup function to stop all recognition when component unmounts
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (continuousRecognitionRef.current) {
        continuousRecognitionRef.current.stop();
      }
      synth.cancel();
    };
  }, []);

  useEffect(() => {
    // Preload voices
    if (typeof window !== 'undefined') {
      window.speechSynthesis.onvoiceschanged = () => {
        getSoftFemaleVoice(); // Preload voice
      };
    }
  }, []);

  const value = {
    isOpen,
    messages,
    isRecording,
    isSpeaking,
    toggleChatbot,
    addMessage,
    clearMessages,
    toggleRecording
  };

  return (
    <ChatbotContext.Provider value={value}>
      {children}
    </ChatbotContext.Provider>
  );
}