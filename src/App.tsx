/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home, 
  ClipboardList, 
  Sparkles, 
  User, 
  Plus, 
  CheckCircle2, 
  Circle, 
  Send,
  Cat,
  Calendar,
  Weight,
  Heart,
  ChevronRight,
  Loader2
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { cn } from './lib/utils';
import { CatProfile, Task, Message, TaskType } from './types';
import { chatWithCatExpert } from './services/geminiService';

// --- Types & Constants ---
type Tab = 'dashboard' | 'tasks' | 'ai' | 'profile';

const DEFAULT_CAT: CatProfile = {
  id: '1',
  name: '咪咪',
  breed: '中华田园猫',
  birthday: '2023-01-01',
  gender: 'female',
  weight: 4.5,
};

const DEFAULT_TASKS: Task[] = [
  { id: '1', title: '喂食猫粮', type: 'feed', completedDays: {} },
  { id: '2', title: '清理猫砂', type: 'litter', completedDays: {} },
  { id: '3', title: '更换饮水', type: 'water', completedDays: {} },
  { id: '4', title: '陪玩20分钟', type: 'play', completedDays: {} },
];

const TASK_ICONS: Record<TaskType, React.ReactNode> = {
  feed: <Cat className="w-5 h-5" />,
  litter: <ClipboardList className="w-5 h-5" />,
  water: <Sparkles className="w-5 h-5" />,
  play: <Heart className="w-5 h-5" />,
  medical: <Calendar className="w-5 h-5" />,
  other: <CheckCircle2 className="w-5 h-5" />,
};

// --- Hooks ---
function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(error);
    }
  };

  return [storedValue, setValue] as const;
}

// --- Components ---

const TabButton = ({ active, onClick, icon: Icon, label }: { active: boolean, onClick: () => void, icon: any, label: string }) => (
  <button 
    onClick={onClick}
    className={cn(
      "flex flex-col items-center justify-center gap-1 py-1 transition-all duration-300 relative px-4",
      active ? "text-brand-terracotta scale-110" : "text-brand-text opacity-40 hover:opacity-100"
    )}
  >
    <Icon className="w-6 h-6 stroke-[1.5px]" />
    <span className="text-[9px] font-bold tracking-[0.2em] uppercase mt-1">{label}</span>
    {active && (
      <motion.div 
        layoutId="activeTabIndicator"
        className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-brand-terracotta"
      />
    )}
  </button>
);

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [cat, setCat] = useLocalStorage<CatProfile>('mm_cat', DEFAULT_CAT);
  const [tasks, setTasks] = useLocalStorage<Task[]>('mm_tasks', DEFAULT_TASKS);
  const [messages, setMessages] = useLocalStorage<Message[]>('mm_chat', []);
  const [isTyping, setIsTyping] = useState(false);
  const [inputValue, setInputValue] = useState('');

  const today = new Date().toISOString().split('T')[0];

  // --- Handlers ---
  const toggleTask = (taskId: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        const completedDays = { ...t.completedDays };
        completedDays[today] = !completedDays[today];
        return { ...t, completedDays };
      }
      return t;
    }));
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isTyping) return;
    
    const userMsg: Message = { role: 'user', text: inputValue };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInputValue('');
    setIsTyping(true);

    const aiResponse = await chatWithCatExpert(messages, inputValue);
    const aiMsg: Message = { role: 'model', text: aiResponse };
    setMessages([...updatedMessages, aiMsg]);
    setIsTyping(false);
  };

  const getAge = (birthday: string) => {
    const birth = new Date(birthday);
    const now = new Date();
    let years = now.getFullYear() - birth.getFullYear();
    let months = now.getMonth() - birth.getMonth();
    if (months < 0) {
      years--;
      months += 12;
    }
    return `${years}岁 ${months}个月`;
  };

  // --- Views ---

  const Dashboard = () => {
    const completedTasksCount = tasks.filter(t => t.completedDays[today]).length;
    const progress = (completedTasksCount / tasks.length) * 100;

    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="space-y-10 pb-24 overflow-x-hidden"
      >
        <header className="px-8 pt-12">
          <h1 className="text-6xl font-serif font-normal italic tracking-tight leading-none text-brand-text mb-4">
            Hello, {cat.name}.
          </h1>
          <p className="text-brand-olive font-sans text-[10px] font-bold uppercase tracking-[0.3em]">
            Today &bull; {new Date().toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' })}
          </p>
        </header>

        {/* Cat Card - Artistic Style */}
        <div className="mx-8 p-10 bg-brand-card rounded-[60px] border border-brand-border flex flex-col gap-8 relative overflow-hidden group shadow-sm transition-shadow hover:shadow-md">
          {/* Decorative Corner Element */}
          <div className="absolute top-0 right-0 w-32 h-40 bg-brand-muted rounded-bl-[120px] flex items-center justify-center opacity-40 group-hover:opacity-100 transition-opacity">
            <div className="font-serif italic text-4xl text-brand-terracotta opacity-20 rotate-12 select-none">MEW</div>
          </div>

          <div className="relative z-10 flex items-center gap-6">
            <div className="w-24 h-24 rounded-full bg-white p-1 shadow-sm border border-brand-border overflow-hidden">
              <div className="w-full h-full rounded-full bg-brand-muted flex items-center justify-center text-brand-terracotta overflow-hidden">
                {cat.photo ? <img src={cat.photo} className="w-full h-full object-cover" /> : <Cat className="w-12 h-12" />}
              </div>
            </div>
            <div>
              <span className="px-3 py-1 rounded-full border border-brand-terracotta text-brand-terracotta text-[10px] font-bold uppercase tracking-widest">Active Today</span>
              <h2 className="text-3xl font-serif italic mt-3">{cat.breed}</h2>
            </div>
          </div>
          
          <div className="relative z-10 flex gap-10 items-end mt-4">
            <div>
              <div className="text-5xl font-bold leading-none">{cat.weight}<span className="text-xl font-light opacity-30 ml-1 italic">kg</span></div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-brand-olive mt-2">Current Weight</div>
            </div>
            <div className="w-px h-10 bg-brand-border"></div>
            <div>
              <div className="text-5xl font-bold leading-none">{getAge(cat.birthday).split(' ')[0]}<span className="text-xl font-light opacity-30 ml-1 italic">yr</span></div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-brand-olive mt-2">Life Age</div>
            </div>
          </div>
        </div>

        {/* Progress Card - Bento Style (Dark) */}
        <div className="mx-8 p-8 bg-brand-text text-white rounded-[40px] shadow-2xl relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/5 rounded-full blur-3xl" />
          <div className="flex justify-between items-center mb-8 relative z-10">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-50">Today's Schedule</h3>
            <span 
              onClick={() => setActiveTab('tasks')}
              className="text-[10px] font-bold italic text-brand-terracotta cursor-pointer hover:underline"
            >
              Manage Tasks &rarr;
            </span>
          </div>
          <div className="flex items-end justify-between mb-2">
            <p className="text-3xl font-serif italic">{completedTasksCount} / {tasks.length} Done</p>
            <p className="text-4xl font-serif italic opacity-30">{Math.round(progress)}%</p>
          </div>
          <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="h-full bg-brand-terracotta"
            />
          </div>
        </div>

        {/* Quick Log Section - Artistic */}
        <section className="px-8 pb-10">
          <div className="flex items-center justify-between mb-6">
            <h4 className="text-xl font-serif italic">Moments & Tips</h4>
            <div className="w-10 h-10 bg-brand-muted rounded-full flex items-center justify-center border border-brand-border">
               <Sparkles className="w-5 h-5 text-brand-terracotta" />
            </div>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-4 -mx-8 px-8 no-scrollbar">
            <div className="min-w-[240px] p-6 bg-brand-olive/10 border border-brand-olive/20 rounded-[32px] flex flex-col justify-between">
              <p className="text-sm text-brand-olive leading-relaxed font-medium italic">
                “Mochi has been extra playful this morning. Try some interactive toy play.”
              </p>
              <span className="text-[10px] font-bold uppercase tracking-tighter opacity-40 mt-6">Smart Suggestion</span>
            </div>
            <div className="min-w-[240px] p-6 bg-brand-terracotta/5 border border-brand-terracotta/10 rounded-[32px] flex flex-col justify-between">
              <p className="text-sm text-brand-terracotta leading-relaxed font-medium italic">
                “Ensure consistent hydration during active hours. Refresh the fountain.”
              </p>
              <span className="text-[10px] font-bold uppercase tracking-tighter opacity-40 mt-6">Daily Health</span>
            </div>
          </div>
        </section>

        {/* Hidden Background Lettering */}
        <div className="absolute -bottom-20 -right-20 text-[280px] font-bold text-brand-text/[0.03] select-none pointer-events-none font-serif rotate-[-10deg]">
          MEW
        </div>
      </motion.div>
    );
  };

  const Tasks = () => (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-8 pb-24 space-y-10"
    >
      <header>
        <h1 className="text-5xl font-serif italic tracking-tight leading-none text-brand-text mb-4">Inventory.</h1>
        <p className="text-brand-olive font-sans text-[10px] font-bold uppercase tracking-[0.3em]">Curated daily rituals</p>
      </header>

      <div className="space-y-4">
        {tasks.map(task => {
          const done = task.completedDays[today];
          return (
            <motion.div 
              key={task.id}
              whileTap={{ scale: 0.98 }}
              onClick={() => toggleTask(task.id)}
              className={cn(
                "p-6 rounded-[32px] flex items-center gap-6 border transition-all duration-500 cursor-pointer",
                done 
                  ? "bg-brand-olive text-white border-brand-olive shadow-lg" 
                  : "bg-white text-brand-text border-brand-border"
              )}
            >
              <div className={cn(
                "w-12 h-12 rounded-full flex items-center justify-center shrink-0", 
                done ? "bg-white/20" : "bg-brand-muted text-brand-terracotta"
              )}>
                {TASK_ICONS[task.type]}
              </div>
              <div className="flex-1">
                <span className={cn("text-lg font-serif italic block", done && "opacity-60")}>{task.title}</span>
                <span className={cn("text-[9px] font-bold uppercase tracking-[0.1em] opacity-40 block mt-1")}>{task.type} session</span>
              </div>
              <div className={cn(
                "w-6 h-6 rounded-full border flex items-center justify-center transition-all",
                done ? "border-white bg-white text-brand-olive" : "border-brand-border"
              )}>
                {done && <CheckCircle2 className="w-4 h-4" />}
              </div>
            </motion.div>
          );
        })}
      </div>

      <motion.button 
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="w-full p-6 rounded-[32px] border-2 border-dashed border-brand-border text-brand-olive flex items-center justify-center gap-2 font-bold text-xs uppercase tracking-widest hover:bg-brand-card transition-colors"
      >
        <Plus className="w-5 h-5" /> Expand Rituals
      </motion.button>
    </motion.div>
  );

  const AIChat = () => {
    const scrollRef = React.useRef<div | null>(null);

    useEffect(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTo(0, scrollRef.current.scrollHeight);
      }
    }, [messages, isTyping]);

    return (
      <div className="flex flex-col h-[calc(100vh-80px)] bg-brand-bg relative overflow-hidden">
        {/* Background Large Letter */}
        <div className="absolute top-20 -left-20 text-[400px] font-bold text-brand-text/[0.03] select-none pointer-events-none font-serif">A</div>

        <header className="p-8 pb-6 border-b border-brand-border bg-brand-bg/50 backdrop-blur-md relative z-10">
          <h1 className="text-4xl font-serif italic text-brand-text flex items-center gap-3">
             Whisperer.
          </h1>
          <p className="text-brand-terracotta text-[9px] font-bold uppercase tracking-[0.3em] mt-2">Translating the feline heart</p>
        </header>

        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-8 py-6 space-y-8 relative z-10 no-scrollbar"
        >
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-6 opacity-40 mt-10">
              <div className="w-20 h-20 rounded-full border border-brand-border flex items-center justify-center">
                <Cat className="w-10 h-10 text-brand-text" />
              </div>
              <div className="max-w-[240px]">
                <p className="text-xl font-serif italic leading-snug">“Describe Mochi's behavior, and I will reveal the soul within.”</p>
              </div>
            </div>
          )}
          {messages.map((m, i) => (
            <motion.div 
              initial={{ opacity: 0, x: m.role === 'user' ? 20 : -20 }}
              animate={{ opacity: 1, x: 0 }}
              key={i}
              className={cn(
                "flex",
                m.role === 'user' ? "justify-end" : "justify-start"
              )}
            >
              <div className={cn(
                "max-w-[85%] p-6 text-sm leading-relaxed shadow-sm",
                m.role === 'user' 
                  ? "bg-brand-terracotta text-white rounded-t-[32px] rounded-bl-[32px]" 
                  : "bg-white text-brand-text rounded-t-[32px] rounded-br-[32px] border border-brand-border"
              )}>
                <div className="markdown-body">
                  <ReactMarkdown>{m.text}</ReactMarkdown>
                </div>
                <div className="mt-4 flex items-center justify-between opacity-40 text-[8px] font-bold uppercase tracking-widest">
                   <span>{m.role === 'user' ? 'Me' : 'Isle Expert'}</span>
                   <span>{(new Date()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>
            </motion.div>
          ))}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-white p-5 rounded-t-[32px] rounded-br-[32px] border border-brand-border shadow-sm">
                <Loader2 className="w-5 h-5 animate-spin text-brand-terracotta" />
              </div>
            </div>
          )}
        </div>

        <div className="p-8 pt-4 bg-brand-bg relative z-10">
          <div className="relative group">
            <input 
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Inquire the feline islands..."
              className="w-full bg-white border border-brand-border rounded-[32px] py-6 pl-8 pr-16 shadow-sm focus:outline-none focus:ring-4 focus:ring-brand-terracotta/5 focus:border-brand-terracotta transition-all text-sm italic font-serif"
            />
            <button 
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || isTyping}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-brand-text text-white flex items-center justify-center disabled:opacity-50 transition-all hover:bg-brand-terracotta"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  const Profile = () => (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-8 pb-24 space-y-12 text-center"
    >
      <header>
        <h1 className="text-5xl font-serif italic tracking-tight leading-none text-brand-text mb-4">Portrait.</h1>
        <p className="text-brand-olive font-sans text-[10px] font-bold uppercase tracking-[0.3em]">Identity & Settings</p>
      </header>

      <div className="relative inline-block group">
        <div className="w-40 h-40 rounded-full bg-white shadow-2xl border-4 border-white flex items-center justify-center overflow-hidden mx-auto transition-transform group-hover:rotate-6 duration-700">
          {cat.photo ? <img src={cat.photo} className="w-full h-full object-cover" /> : <Cat className="w-20 h-20 text-brand-muted" />}
        </div>
        <button className="absolute bottom-1 right-1 w-12 h-12 rounded-full bg-brand-terracotta text-white shadow-xl border-4 border-brand-bg flex items-center justify-center hover:scale-110 transition-transform">
          <Plus className="w-6 h-6" />
        </button>
      </div>

      <div className="space-y-6 text-left max-w-sm mx-auto">
        <div className="space-y-2">
          <p className="text-[10px] uppercase tracking-[0.3em] text-brand-olive font-bold px-4">Moniker</p>
          <div className="bg-white p-6 rounded-[32px] border border-brand-border shadow-sm">
            <input 
              type="text" 
              value={cat.name} 
              onChange={e => setCat({...cat, name: e.target.value})}
              className="w-full text-2xl font-serif italic text-brand-text focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <p className="text-[10px] uppercase tracking-[0.3em] text-brand-olive font-bold px-4">Lineage</p>
            <div className="bg-white p-6 rounded-[32px] border border-brand-border shadow-sm">
              <input 
                type="text" 
                value={cat.breed} 
                onChange={e => setCat({...cat, breed: e.target.value})}
                className="w-full text-sm font-bold italic text-brand-text focus:outline-none"
              />
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-[10px] uppercase tracking-[0.3em] text-brand-olive font-bold px-4">Mass (KG)</p>
            <div className="bg-white p-6 rounded-[32px] border border-brand-border shadow-sm">
              <input 
                type="number" 
                value={cat.weight} 
                onChange={e => setCat({...cat, weight: Number(e.target.value)})}
                className="w-full text-sm font-bold italic text-brand-text focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-[10px] uppercase tracking-[0.3em] text-brand-olive font-bold px-4">Born Date</p>
          <div className="bg-white p-6 rounded-[32px] border border-brand-border shadow-sm">
            <input 
              type="date" 
              value={cat.birthday} 
              onChange={e => setCat({...cat, birthday: e.target.value})}
              className="w-full text-sm font-bold italic text-brand-text focus:outline-none"
            />
          </div>
        </div>
      </div>

      <button className="text-brand-olive/40 text-[10px] font-bold uppercase tracking-[0.4em] hover:text-brand-terracotta transition-colors pt-10">
        Erasure and Reset
      </button>
    </motion.div>
  );

  return (
    <div className="max-w-md mx-auto h-screen bg-brand-bg flex flex-col relative overflow-hidden shadow-2xl border-x border-brand-border">
      {/* Decorative Left Rail Effect */}
      <div className="absolute left-0 top-0 w-1 h-full bg-brand-muted opacity-50" />

      {/* Scrollable Content */}
      <main className="flex-1 overflow-y-auto no-scrollbar scroll-smooth">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && <Dashboard key="dash" />}
          {activeTab === 'tasks' && <Tasks key="tasks" />}
          {activeTab === 'ai' && <AIChat key="ai" />}
          {activeTab === 'profile' && <Profile key="profile" />}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation Bar */}
      <nav className="h-20 bg-brand-muted/95 backdrop-blur-2xl border-t border-brand-border flex items-center justify-around px-4 z-50">
        <TabButton 
          active={activeTab === 'dashboard'} 
          onClick={() => setActiveTab('dashboard')} 
          icon={Home} 
          label="Home" 
        />
        <TabButton 
          active={activeTab === 'tasks'} 
          onClick={() => setActiveTab('tasks')} 
          icon={ClipboardList} 
          label="Plan" 
        />
        <TabButton 
          active={activeTab === 'ai'} 
          onClick={() => setActiveTab('ai')} 
          icon={Sparkles} 
          label="Talk" 
        />
        <TabButton 
          active={activeTab === 'profile'} 
          onClick={() => setActiveTab('profile')} 
          icon={User} 
          label="Me" 
        />
      </nav>
    </div>
  );
}
