import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { auth } from "@/lib/auth";
import { formatDistanceToNow } from "date-fns";
import { Link } from "wouter";

interface ChatMessage {
  id: string;
  message: string;
  isBot: boolean;
  timestamp: Date;
}

interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: Date;
  updatedAt: Date;
}

// Typing suggestions for auto-complete
const TYPING_SUGGESTIONS = [
  "What are civic alerts?",
  "How do I register to vote?",
  "Tell me about government services",
  "What's happening in Kenya politics?",
  "How can I participate in civic activities?",
  "What are the current civic issues?",
  "Tell me about IEBC",
  "How do I apply for government jobs?",
];

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      message: "Hujambo! 👋 I'm Sauti, your AI civic assistant for Kenya. I can help you with:\n\n• Civic alerts and important announcements\n• Government services and procedures\n• Voting information\n• Current civic news\n• Your civic questions\n\nWhat would you like to know?",
      isBot: true,
      timestamp: new Date(),
    },
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatSession[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const { toast } = useToast();

  const chatMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await apiRequest("POST", "/api/chat", { message });
      return response.json();
    },
    onSuccess: (data) => {
      const botMessage: ChatMessage = {
        id: `bot-${Date.now()}`,
        message: data.response,
        isBot: true,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, botMessage]);
      saveToHistory();
    },
    onError: (error: any) => {
      console.error('Chat error:', error);
      let errorMessage = "Sorry, I'm having trouble responding right now. Please try again later.";
      
      if (error.message?.includes?.("403") || error.message?.includes?.("Invalid token")) {
        errorMessage = "Your session has expired. Please log out and log back in to continue.";
        setTimeout(() => {
          window.location.href = '/login';
        }, 2000);
      } else if (error.message === "Access token required" || error.message?.includes?.("401")) {
        errorMessage = "Please log in to your account to start chatting.";
      }
      
      toast({
        title: "Chat error",
        description: errorMessage,
        variant: "destructive",
      });
      
      const botErrorMessage: ChatMessage = {
        id: `error-${Date.now()}`,
        message: errorMessage,
        isBot: true,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, botErrorMessage]);
    },
  });

  // Initialize speech recognition
  useEffect(() => {
    const SpeechRecognition = window.webkitSpeechRecognition || (window as any).SpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      
      recognitionRef.current.onstart = () => setIsListening(true);
      recognitionRef.current.onend = () => setIsListening(false);
      
      recognitionRef.current.onresult = (event: any) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            setInputMessage(prev => prev + transcript);
          } else {
            interim += transcript;
          }
        }
      };
      
      recognitionRef.current.onerror = (event: any) => {
        toast({
          title: "Microphone error",
          description: "Unable to process audio input",
          variant: "destructive",
        });
      };
    }
  }, [toast]);

  // Load chat history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('chat_history');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setChatHistory(parsed.map((session: any) => ({
          ...session,
          createdAt: new Date(session.createdAt),
          updatedAt: new Date(session.updatedAt),
          messages: session.messages.map((msg: any) => ({
            ...msg,
            timestamp: new Date(msg.timestamp),
          })),
        })));
      } catch (e) {
        console.error('Failed to load chat history:', e);
      }
    }
  }, []);

  // Auto-complete suggestions based on input
  useEffect(() => {
    if (inputMessage.length < 2) {
      setSuggestions([]);
      return;
    }
    const filtered = TYPING_SUGGESTIONS.filter(s =>
      s.toLowerCase().includes(inputMessage.toLowerCase())
    );
    setSuggestions(filtered);
  }, [inputMessage]);

  const handleMicrophoneClick = () => {
    if (!recognitionRef.current) {
      toast({
        title: "Microphone not supported",
        description: "Your browser doesn't support speech recognition",
        variant: "destructive",
      });
      return;
    }
    
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  const saveToHistory = () => {
    const title = messages.find(m => !m.isBot)?.message || "New conversation";
    const session: ChatSession = {
      id: `session-${Date.now()}`,
      title: title.substring(0, 50),
      messages: messages,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    const updated = [session, ...chatHistory].slice(0, 20); // Keep last 20 sessions
    setChatHistory(updated);
    localStorage.setItem('chat_history', JSON.stringify(updated));
  };

  const loadFromHistory = (session: ChatSession) => {
    setMessages(session.messages);
    setShowHistory(false);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    if (!auth.isAuthenticated()) {
      const errorMessage: ChatMessage = {
        id: `auth-error-${Date.now()}`,
        message: "Please log in to your account to start chatting with me.",
        isBot: true,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
      return;
    }

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      message: inputMessage,
      isBot: false,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    chatMutation.mutate(inputMessage);
    setInputMessage("");
    setSuggestions([]);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInputMessage(suggestion);
    setSuggestions([]);
  };

  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollElement = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollElement) {
        scrollElement.scrollTop = scrollElement.scrollHeight;
      }
    }
  }, [messages]);

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <div className="border-b bg-card/50 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-foreground">Sauti Assistant</h1>
            <p className="text-sm text-muted-foreground">Your AI civic helper powered by Groq</p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowHistory(!showHistory)}
              className="gap-2"
            >
              <i className="fas fa-history"></i>
              History {chatHistory.length > 0 && `(${chatHistory.length})`}
            </Button>
            <Link href="/">
              <Button variant="outline" size="sm">
                ← Back
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Chat History Sidebar */}
        {showHistory && (
          <div className="w-64 border-r bg-muted/30 flex flex-col">
            <div className="p-4 border-b">
              <h3 className="font-semibold text-sm">Chat History</h3>
            </div>
            <ScrollArea className="flex-1">
              <div className="p-3 space-y-2">
                {chatHistory.length === 0 ? (
                  <p className="text-xs text-muted-foreground p-2">No history yet</p>
                ) : (
                  chatHistory.map(session => (
                    <button
                      key={session.id}
                      onClick={() => loadFromHistory(session)}
                      className="w-full text-left p-3 rounded-lg hover:bg-muted transition-colors text-sm truncate"
                    >
                      <p className="font-medium truncate">{session.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDistanceToNow(session.updatedAt, { addSuffix: true })}
                      </p>
                    </button>
                  ))
                )}
              </div>
            </ScrollArea>
          </div>
        )}

        {/* Messages Area */}
        <ScrollArea className="flex-1 overflow-hidden">
          <div ref={scrollAreaRef} className="max-w-4xl mx-auto px-4 py-8 w-full">
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.isBot ? 'justify-start' : 'justify-end'}`}
                >
                  <div
                    className={`max-w-2xl rounded-lg px-4 py-3 ${
                      message.isBot
                        ? 'bg-muted text-foreground'
                        : 'bg-primary text-primary-foreground'
                    }`}
                  >
                    <div className="whitespace-pre-wrap break-words leading-relaxed text-base">
                      {message.message.split('\n').map((line, idx) => (
                        <div key={idx} className={line.trim() === '' ? 'h-2' : ''}>
                          {line}
                        </div>
                      ))}
                    </div>
                    <p className="text-xs opacity-70 mt-2">
                      {formatDistanceToNow(message.timestamp, { addSuffix: true })}
                    </p>
                  </div>
                </div>
              ))}
              {chatMutation.isPending && (
                <div className="flex justify-start">
                  <div className="bg-muted text-foreground rounded-lg px-4 py-3">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-current rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </ScrollArea>
      </div>

      {/* Input Area with Advanced Features */}
      <div className="border-t bg-card/50 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 w-full">
          {/* Typing Suggestions */}
          {suggestions.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              {suggestions.map((suggestion, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSuggestionClick(suggestion)}
                  className="text-xs px-3 py-1 rounded-full bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}
          
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <Input
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Ask me anything... (or use microphone)"
              className="flex-1 text-base py-3"
              disabled={chatMutation.isPending || isListening}
              autoFocus
            />
            
            <Button
              type="button"
              onClick={handleMicrophoneClick}
              disabled={chatMutation.isPending}
              variant={isListening ? "default" : "outline"}
              size="icon"
              className="px-4"
              title="Click to use microphone"
            >
              <i className={`fas fa-microphone${isListening ? ' animate-pulse' : ''}`}></i>
            </Button>
            
            <Button
              type="submit"
              disabled={chatMutation.isPending || !inputMessage.trim()}
              className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-3"
            >
              <i className="fas fa-paper-plane mr-2"></i>
              Send
            </Button>
          </form>
          
          <div className="flex justify-between items-center mt-3 text-xs text-muted-foreground">
            <p>Powered by Groq AI • Press Enter to send</p>
            <p>{isListening && "🎤 Listening..."}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
