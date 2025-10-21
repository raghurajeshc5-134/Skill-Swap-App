import React, { useState, useEffect, useRef } from 'react';
import { useSocket } from '../contexts/SocketContext';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { Send, Search, Users, Circle } from 'lucide-react';
import toast from 'react-hot-toast';

const Messages = () => {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  
  const socketContext = useSocket();
  const { socket, onlineUsers } = socketContext || { socket: null, onlineUsers: [] };
  const { user } = useAuth();
  const messagesEndRef = useRef(null);

  console.log('Messages component loaded, user:', user);

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (selectedConversation) {
      fetchMessages(selectedConversation._id);
    }
  }, [selectedConversation]);

  useEffect(() => {
    if (socket) {
      socket.on('receive_message', (messageData) => {
        if (selectedConversation && 
            (messageData.from === selectedConversation._id || 
             messageData.to === selectedConversation._id)) {
          setMessages(prev => [...prev, messageData]);
        }
        
        // Update conversations list with new message
        setConversations(prev => 
          prev.map(conv => 
            conv._id === messageData.from || conv._id === messageData.to
              ? { ...conv, lastMessage: messageData }
              : conv
          ).sort((a, b) => 
            new Date(b.lastMessage?.createdAt || 0) - new Date(a.lastMessage?.createdAt || 0)
          )
        );
      });
    }

    return () => {
      if (socket) {
        socket.off('receive_message');
      }
    };
  }, [socket, selectedConversation]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchConversations = async () => {
    try {
      const response = await axios.get('/api/messages/conversations');
      console.log('Conversations response:', response.data);
      setConversations(response.data.conversations || []);
    } catch (error) {
      console.error('Failed to load conversations:', error);
      toast.error(error.response?.data?.message || 'Failed to load conversations');
      setConversations([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (userId) => {
    try {
      const response = await axios.get(`/api/messages/${userId}`);
      setMessages(response.data.messages);
    } catch (error) {
      toast.error('Failed to load messages');
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    
    if (!newMessage.trim() || !selectedConversation) return;

    setSending(true);
    
    const messageData = {
      to: selectedConversation._id,
      text: newMessage.trim(),
      from: user.id,
      createdAt: new Date().toISOString()
    };

    try {
      // Optimistically add message to UI
      setMessages(prev => [...prev, messageData]);
      setNewMessage('');

      // Send via Socket.IO for real-time
      if (socket) {
        socket.emit('send_message', messageData);
      }

      // Also save to database via API
      await axios.post('/api/messages', {
        to: selectedConversation._id,
        text: messageData.text
      });

    } catch (error) {
      toast.error('Failed to send message');
      // Remove optimistic message on error
      setMessages(prev => prev.filter(msg => msg !== messageData));
    } finally {
      setSending(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const isUserOnline = (userId) => {
    return onlineUsers.includes(userId);
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-blue"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="flex" style={{ height: 'calc(100vh - 200px)', minHeight: '500px', maxHeight: '700px' }}>
            {/* Conversations Sidebar */}
            <div className="w-1/3 border-r border-gray-200">
              <div className="p-4 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-text-dark">Messages</h2>
              </div>
              
              <div className="p-4 border-b border-gray-200">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Search conversations..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-blue focus:border-transparent"
                  />
                </div>
              </div>

              <div className="overflow-y-auto" style={{ height: 'calc(100% - 140px)' }}>
                {conversations.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Users size={48} className="mx-auto mb-4 text-gray-300" />
                    <p>No conversations yet</p>
                    <p className="text-sm">Start a conversation by connecting with someone!</p>
                  </div>
                ) : (
                  conversations.map((conversation) => (
                    <div
                      key={conversation._id}
                      className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                        selectedConversation?._id === conversation._id ? 'bg-blue-50' : ''
                      }`}
                      onClick={() => setSelectedConversation(conversation.user)}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="relative">
                          <img
                            src={conversation.user.avatar || '/images/default-avatar.png'}
                            alt={conversation.user.name}
                            className="w-12 h-12 rounded-full"
                          />
                          {isUserOnline(conversation.user._id) && (
                            <Circle 
                              size={12} 
                              fill="#10B981" 
                              className="text-green-500 absolute -top-1 -right-1" 
                            />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start">
                            <h3 className="font-semibold text-text-dark truncate">
                              {conversation.user.name}
                            </h3>
                            {conversation.unreadCount > 0 && (
                              <span className="bg-primary-blue text-white text-xs px-2 py-1 rounded-full">
                                {conversation.unreadCount}
                              </span>
                            )}
                          </div>
                          {conversation.lastMessage && (
                            <p className="text-sm text-gray-600 truncate">
                              {conversation.lastMessage.text}
                            </p>
                          )}
                          {conversation.lastMessage && (
                            <p className="text-xs text-gray-400 mt-1">
                              {formatTime(conversation.lastMessage.createdAt)}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col">
              {selectedConversation ? (
                <>
                  {/* Chat Header */}
                  <div className="p-4 border-b border-gray-200">
                    <div className="flex items-center space-x-3">
                      <div className="relative">
                        <img
                          src={selectedConversation.avatar || '/images/default-avatar.png'}
                          alt={selectedConversation.name}
                          className="w-10 h-10 rounded-full"
                        />
                        {isUserOnline(selectedConversation._id) && (
                          <Circle 
                            size={10} 
                            fill="#10B981" 
                            className="text-green-500 absolute -top-1 -right-1" 
                          />
                        )}
                      </div>
                      <div>
                        <h3 className="font-semibold text-text-dark">
                          {selectedConversation.name}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {isUserOnline(selectedConversation._id) ? 'Online' : 'Offline'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                    {messages.map((message, index) => {
                      const fromId = message.from?._id || message.from;
                      const isMyMessage = fromId === user.id || fromId.toString() === user.id;
                      
                      return (
                        <div
                          key={index}
                          className={`flex ${
                            isMyMessage ? 'justify-end' : 'justify-start'
                          }`}
                        >
                          <div
                            className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                              isMyMessage
                                ? 'bg-primary-blue text-white rounded-br-none'
                                : 'bg-white text-gray-900 rounded-bl-none shadow-sm'
                            }`}
                          >
                            <p className="text-sm">{message.text}</p>
                            <p
                              className={`text-xs mt-1 ${
                                isMyMessage
                                  ? 'text-blue-100'
                                  : 'text-gray-500'
                              }`}
                            >
                              {formatTime(message.createdAt)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Message Input */}
                  <div className="p-4 border-t border-gray-200">
                    <form onSubmit={sendMessage} className="flex space-x-4">
                      <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type your message..."
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-blue focus:border-transparent"
                        disabled={sending}
                      />
                      <button
                        type="submit"
                        disabled={!newMessage.trim() || sending}
                        className="bg-primary-blue text-white px-6 py-2 rounded-2xl hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                      >
                        <Send size={20} />
                      </button>
                    </form>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center text-gray-500">
                  <div className="text-center">
                    <Users size={48} className="mx-auto mb-4 text-gray-300" />
                    <p>Select a conversation to start messaging</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Messages;