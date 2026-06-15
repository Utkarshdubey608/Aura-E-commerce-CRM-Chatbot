import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiInfo } from 'react-icons/fi';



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
// Voice Recording Overlay Component
const VoiceRecordingOverlay = ({ isRecording, onClose }) => {
  const [audioLevel, setAudioLevel] = useState(0);

  useEffect(() => {
    if (isRecording) {
      const interval = setInterval(() => {
        setAudioLevel(Math.random() * 100);
      }, 100);
      return () => clearInterval(interval);
    }
  }, [isRecording]);

  return (
    <AnimatePresence>
      {isRecording && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/40 backdrop-blur-md z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            className="bg-white/10 backdrop-blur-2xl rounded-3xl p-8 border border-white/20 shadow-2xl max-w-sm w-full mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Animated AI Icon */}
            <div className="flex justify-center mb-8">
              <motion.div
                animate={{
                  scale: [1, 1.1, 1],
                  rotate: [0, 5, -5, 0],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="relative"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full blur-xl opacity-60"></div>
                <div className="relative bg-white/20 backdrop-blur-sm rounded-full p-6 border border-white/30">
                  <AIIcon size={48} className="text-white" />
                </div>
              </motion.div>
            </div>

            {/* Voice Visualization */}
            <div className="flex justify-center items-center space-x-1 mb-8">
              {[...Array(7)].map((_, i) => (
                <motion.div
                  key={i}
                  className="w-1 bg-gradient-to-t from-blue-400 to-purple-500 rounded-full"
                  animate={{
                    height: [8, Math.max(8, audioLevel * 0.8 * (1 + Math.sin(i * 0.5))), 8],
                    opacity: [0.3, 1, 0.3]
                  }}
                  transition={{
                    duration: 0.6,
                    repeat: Infinity,
                    delay: i * 0.1,
                    ease: "easeInOut"
                  }}
                />
              ))}
            </div>

            {/* Status Text */}
            <div className="text-center mb-6">
              <motion.h3
                animate={{ opacity: [1, 0.7, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-white text-xl font-semibold mb-2"
              >
              </motion.h3>
              <p className="text-white/70 text-sm">
                Speak clearly for better recognition
              </p>
            </div>

            {/* Controls */}
            <div className="flex flex-col items-center space-y-4">
              {/* Info Message with Icon */}
              <div className="flex items-center space-x-2 text-white/70 text-sm">
                <FiInfo className="text-blue-400 text-base" />
                <p className="text-white/80 text-sm">
                Say <span className="text-red-400 font-semibold">stop</span>, 
                <span className="text-red-400 font-semibold"> listen</span> to ask next question, and 
                <span className="text-red-400 font-semibold"> mute</span>, 
                <span className="text-red-400 font-semibold"> exit</span> to exit voice mode.
              </p>

              </div>

              {/* Exit Voice Mode Button */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  window.speechSynthesis.cancel();
                }}
                className="bg-red-500/20 backdrop-blur-sm border border-red-400/30 text-red-300 px-6 py-3 rounded-full font-medium transition-all hover:bg-red-500/30"
              >
                Exit Voice Mode
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};


export default VoiceRecordingOverlay;