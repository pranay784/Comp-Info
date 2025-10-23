
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Chat, FunctionDeclaration, Type } from '@google/genai';
import { getCompanyDetails } from '../services/geminiService';
import { ChatMessage, CompanyDetails } from '../types';
import { CloseIcon, SendIcon } from './icons';

interface ChatbotProps {
    onClose: () => void;
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const getCompanyDetailsFunctionDeclaration: FunctionDeclaration = {
  name: 'getCompanyDetails',
  description: 'Get detailed information about a specific company, including a business summary, stock ticker, and photo URL.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      companyName: {
        type: Type.STRING,
        description: 'The name of the company to look up.',
      },
    },
    required: ['companyName'],
  },
};

const Chatbot: React.FC<ChatbotProps> = ({ onClose }) => {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const chatRef = useRef<Chat | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        chatRef.current = ai.chats.create({
            model: 'gemini-2.5-flash',
            config: {
                systemInstruction: 'You are a helpful business intelligence assistant. If the user asks for information about a company, use the getCompanyDetails tool.',
                tools: [{ functionDeclarations: [getCompanyDetailsFunctionDeclaration] }],
            },
        });
        setMessages([{ role: 'model', content: "Hello! How can I help you today? You can ask me to look up companies." }]);
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage: ChatMessage = { role: 'user', content: input };
        setMessages(prev => [...prev, userMessage]);
        const currentInput = input;
        setInput('');
        setIsLoading(true);

        try {
            if (!chatRef.current) throw new Error("Chat not initialized");

            const stream = await chatRef.current.sendMessageStream({ message: currentInput });

            let modelResponse = '';
            setMessages(prev => [...prev, { role: 'model', content: '' }]);

            for await (const chunk of stream) {
                if (chunk.functionCalls) {
                    const fc = chunk.functionCalls[0];
                    if (fc.name === 'getCompanyDetails') {
                        const { companyName } = fc.args;
                        
                        setMessages(prev => {
                           const newMessages = [...prev];
                           newMessages[newMessages.length-1].content = `Looking up details for ${companyName}...`;
                           return newMessages;
                        });
                        
                        // FIX: Cast companyName to string to resolve TypeScript error.
                        const details = await getCompanyDetails(companyName as string);

                        // FIX: The function response must be sent inside a `message` property.
                        const finalStream = await chatRef.current.sendMessageStream({ message: [{
                            functionResponse: {
                                name: 'getCompanyDetails',
                                response: { result: details as unknown as object }
                            }
                        }]});
                        
                        let finalAnswer = '';
                        for await (const finalChunk of finalStream) {
                            finalAnswer += finalChunk.text;
                            setMessages(prev => {
                                const newMessages = [...prev];
                                newMessages[newMessages.length-1].content = finalAnswer;
                                return newMessages;
                            });
                        }
                    }
                    setIsLoading(false);
                    return;
                }

                modelResponse += chunk.text;
                setMessages(prev => {
                    const newMessages = [...prev];
                    newMessages[newMessages.length - 1].content = modelResponse;
                    return newMessages;
                });
            }
        } catch (error) {
            console.error("Chatbot error:", error);
            const errorMessage: ChatMessage = { role: 'model', content: "Sorry, I encountered an error. Please try again." };
            setMessages(prev => {
                const newMessages = [...prev];
                if(newMessages[newMessages.length - 1].role === 'model'){
                    newMessages[newMessages.length - 1] = errorMessage;
                } else {
                    newMessages.push(errorMessage);
                }
                return newMessages;
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed bottom-20 right-5 w-full max-w-md h-[70vh] bg-gray-800 rounded-lg shadow-2xl flex flex-col z-50 border border-gray-700">
            <header className="flex items-center justify-between p-4 bg-gray-900 rounded-t-lg">
                <h3 className="text-lg font-bold text-cyan-400">Gemini Assistant</h3>
                <button onClick={onClose} className="text-gray-400 hover:text-white">
                    <CloseIcon />
                </button>
            </header>

            <div className="flex-1 p-4 overflow-y-auto space-y-4">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xs md:max-w-sm px-4 py-2 rounded-2xl ${msg.role === 'user' ? 'bg-cyan-600 text-white' : 'bg-gray-700'}`}>
                            <div className="whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: msg.content.replace(/\n/g, '<br />') }}></div>
                        </div>
                    </div>
                ))}
                {isLoading && messages[messages.length - 1].role === 'user' && (
                     <div className="flex justify-start">
                        <div className="max-w-xs md:max-w-sm px-4 py-2 rounded-2xl bg-gray-700">
                           <div className="flex items-center space-x-1">
                               <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                               <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse [animation-delay:0.2s]"></div>
                               <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse [animation-delay:0.4s]"></div>
                           </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className="p-4 border-t border-gray-700 bg-gray-800 rounded-b-lg">
                <div className="flex items-center bg-gray-700 rounded-full">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Ask about a company..."
                        className="flex-1 bg-transparent px-5 py-3 border-none focus:ring-0"
                        disabled={isLoading}
                    />
                    <button onClick={handleSend} disabled={isLoading || !input.trim()} className="p-3 text-cyan-400 disabled:text-gray-500 hover:text-cyan-300 disabled:cursor-not-allowed">
                        <SendIcon />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Chatbot;