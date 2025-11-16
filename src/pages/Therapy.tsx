import { useState } from 'react';
import { Send, Sparkles, Heart, Smile, TrendingUp, Book } from 'lucide-react';

interface TherapyProps {
  onNavigate: (page: string) => void;
}

const THERAPIST_RESPONSES = [
  {
    keywords: ['anxiety', 'anxious', 'nervous', 'worried', 'stress', 'stressed'],
    responses: [
      "I understand you are feeling anxious. That is a valid emotion. Let us explore what is triggering these feelings. Would grounding techniques like the 5-4-3-2-1 method help you right now? Name 5 things you see, 4 you can touch, 3 you hear, 2 you smell, 1 you taste.",
      "Anxiety can feel overwhelming, but remember that it is temporary. Your body may feel tense, but you have the strength to work through this. Would you like to try some breathing exercises together?",
      "It is completely normal to feel anxious. Many people experience this. Let us focus on what you can control right now. What is one small thing you could do today to help yourself feel a bit better?"
    ]
  },
  {
    keywords: ['depression', 'depressed', 'sad', 'hopeless', 'empty', 'numb'],
    responses: [
      "I hear that you are feeling down. Depression can make everything feel heavy and meaningless, but these feelings can change with time and support. You reached out today, which shows courage. What is one small activity that usually brings you even a tiny bit of joy?",
      "Sadness is a natural emotion, and it is okay to feel it. But if these feelings persist, please consider talking to a professional counselor who can provide deeper support. In the meantime, know that you are not alone.",
      "Depression often whispers that you don't matter, but that is not true. You deserve compassion, especially from yourself. Even small acts of self-care like drinking water or stepping outside can help."
    ]
  },
  {
    keywords: ['sleep', 'insomnia', 'tired', 'exhausted', 'fatigue'],
    responses: [
      "Sleep issues can significantly impact your mental health. Let us explore some sleep hygiene tips: consistent bedtime, limiting screens 30 minutes before sleep, and creating a calm environment. What challenges do you face with sleep?",
      "I understand exhaustion deeply affects your well-being. Your body is signaling a need for rest. Have you considered a relaxation routine before bed, such as journaling or gentle stretching?",
      "When sleep is difficult, be patient with yourself. Anxiety about not sleeping often makes it worse. Try focusing on rest rather than sleep. Even quiet relaxation is beneficial for your body and mind."
    ]
  },
  {
    keywords: ['relationship', 'lonely', 'alone', 'isolated', 'friend', 'family'],
    responses: [
      "Relationships and connections are vital to our well-being. It sounds like you are feeling disconnected. Reaching out to even one person you trust can make a difference. Is there someone you could talk to today?",
      "Loneliness is painful, but it is also an opportunity to practice self-compassion. Consider engaging in activities you enjoy or joining communities with shared interests. Connection does not always have to come from one person.",
      "Social isolation can worsen anxiety and depression. Even small interactions, like a brief phone call or message to someone you care about, can help. You are worthy of connection and support."
    ]
  },
  {
    keywords: ['help', 'emergency', 'crisis', 'hurt', 'harm', 'suicide'],
    responses: [
      "I am glad you reached out. If you are in immediate crisis, please contact emergency services or the National Suicide Prevention Lifeline at 988. Your life has value, and there are trained professionals ready to help you right now.",
      "What you are feeling right now is temporary, even though it might not feel that way. You deserve professional support. Please reach out to a crisis hotline, emergency room, or counselor. You are not alone.",
      "Your safety is the most important thing. If you are having thoughts of harming yourself, please tell someone immediately. Contact 988 (US Suicide & Crisis Lifeline) or go to your nearest emergency room. You matter."
    ]
  }
];

const DEFAULT_RESPONSES = [
  "Thank you for sharing that. It takes courage to open up. How does that make you feel?",
  "I am listening. Can you tell me more about what you are experiencing?",
  "That sounds challenging. What has helped you cope with similar feelings in the past?",
  "I appreciate your honesty. Remember, you are not alone in this journey. What support would be most helpful for you right now?",
  "Your feelings are valid and important. Let us explore this together. What would be a first step toward feeling better?"
];

function generateTherapistResponse(userMessage: string): string {
  const lowerMessage = userMessage.toLowerCase();

  for (const group of THERAPIST_RESPONSES) {
    if (group.keywords.some(keyword => lowerMessage.includes(keyword))) {
      return group.responses[Math.floor(Math.random() * group.responses.length)];
    }
  }

  return DEFAULT_RESPONSES[Math.floor(Math.random() * DEFAULT_RESPONSES.length)];
}

export default function Therapy({ onNavigate }: TherapyProps) {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    {
      type: 'ai',
      content: "Hello! I am your AI therapist companion. I am here to listen and support you with empathy and care. How are you feeling today? Please share what is on your mind.",
      time: '10:30 AM',
    },
  ]);

  const handleSendMessage = () => {
    if (message.trim()) {
      setMessages([
        ...messages,
        { type: 'user', content: message, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
      ]);
      const userMsg = message;
      setMessage('');

      setTimeout(() => {
        const response = generateTherapistResponse(userMsg);
        setMessages((prev) => [
          ...prev,
          {
            type: 'ai',
            content: response,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      }, 1000);
    }
  };

  const dailyTips = [
    {
      icon: Heart,
      title: 'Practice Gratitude',
      description: 'Take a moment to appreciate three things you are grateful for today.',
      color: 'from-pink-500 to-rose-500',
    },
    {
      icon: Smile,
      title: 'Mindful Breathing',
      description: 'Try the 4-7-8 breathing technique to calm your mind and reduce stress.',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      icon: TrendingUp,
      title: 'Set Small Goals',
      description: 'Break down your tasks into manageable steps to build momentum.',
      color: 'from-green-500 to-emerald-500',
    },
  ];

  const copingExercises = [
    'Deep Breathing Exercise',
    'Progressive Muscle Relaxation',
    'Guided Meditation',
    'Journaling Prompts',
    'Positive Affirmations',
    'Grounding Techniques',
  ];

  const motivationalQuotes = [
    {
      quote: "You are stronger than you think, braver than you believe, and more capable than you imagine.",
      author: "Synapse Care",
    },
    {
      quote: "Every small step forward is progress. Be proud of how far you've come.",
      author: "Synapse Care",
    },
    {
      quote: "Your mental health is a priority, not a luxury. Take time for yourself today.",
      author: "Synapse Care",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Therapy & Support
          </h1>
          <p className="text-xl text-gray-600">
            Your personal AI therapist is here to provide support, guidance, and coping strategies
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-green-500 to-blue-500 p-4 text-white">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-green-500" />
                </div>
                <div>
                  <h2 className="font-semibold">AI Therapist</h2>
                  <p className="text-sm text-green-100">Always here to support you</p>
                </div>
              </div>
            </div>

            <div className="h-96 overflow-y-auto p-6 space-y-4 bg-gray-50">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs md:max-w-md p-4 rounded-lg ${
                      msg.type === 'user'
                        ? 'bg-blue-500 text-white'
                        : 'bg-white text-gray-800 shadow-md'
                    }`}
                  >
                    <p className="text-sm">{msg.content}</p>
                    <p className={`text-xs mt-2 ${msg.type === 'user' ? 'text-blue-100' : 'text-gray-500'}`}>
                      {msg.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 border-t bg-white">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Type your message..."
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                <button
                  onClick={handleSendMessage}
                  className="px-6 py-3 bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-lg hover:from-green-600 hover:to-blue-600 transition-all shadow-md hover:shadow-lg"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-xl p-6 shadow-lg">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button className="w-full px-4 py-3 text-left font-medium text-white bg-gradient-to-r from-green-500 to-blue-500 rounded-lg hover:from-green-600 hover:to-blue-600 transition-all shadow-md">
                  Start Therapy
                </button>
                <button className="w-full px-4 py-3 text-left font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-all">
                  Track Mood
                </button>
                <button className="w-full px-4 py-3 text-left font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-all">
                  Get Motivation
                </button>
                <button
                  onClick={() => onNavigate('reports')}
                  className="w-full px-4 py-3 text-left font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-all"
                >
                  View Progress
                </button>
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-500 to-green-400 rounded-xl p-6 text-white shadow-lg">
              <h3 className="text-lg font-bold mb-2">Today's Motivation</h3>
              <p className="text-sm text-blue-50 mb-4">
                "{motivationalQuotes[0].quote}"
              </p>
              <p className="text-xs text-blue-100">— {motivationalQuotes[0].author}</p>
            </div>
          </div>
        </div>

        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Daily Tips & Wellness</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {dailyTips.map((tip, index) => {
              const Icon = tip.icon;
              return (
                <div
                  key={index}
                  className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all"
                >
                  <div className={`inline-flex p-3 rounded-lg bg-gradient-to-br ${tip.color} mb-4`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{tip.title}</h3>
                  <p className="text-gray-600 text-sm">{tip.description}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-2 bg-green-100 rounded-lg">
                <Book className="w-6 h-6 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Coping Exercises</h2>
            </div>
            <div className="space-y-3">
              {copingExercises.map((exercise, index) => (
                <button
                  key={index}
                  className="w-full text-left px-4 py-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors flex items-center justify-between group"
                >
                  <span className="text-gray-700 font-medium">{exercise}</span>
                  <span className="text-green-600 opacity-0 group-hover:opacity-100 transition-opacity">
                    Start →
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-lg">
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Sparkles className="w-6 h-6 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Motivational Quotes</h2>
            </div>
            <div className="space-y-4">
              {motivationalQuotes.map((item, index) => (
                <div key={index} className="p-4 bg-gradient-to-br from-blue-50 to-green-50 rounded-lg border border-blue-100">
                  <p className="text-gray-800 italic mb-2">"{item.quote}"</p>
                  <p className="text-sm text-gray-600">— {item.author}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
