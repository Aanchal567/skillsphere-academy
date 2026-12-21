import { Code2, Megaphone, PenTool, Terminal, BookOpen, BarChart3, Database } from 'lucide-react';

// Visual identity per category (used for icons and thumbnail fallbacks).
const MAP = {
  'Web Development': { icon: Code2, from: '#4a21a1', to: '#8250f4' },
  Marketing: { icon: Megaphone, from: '#7c2d92', to: '#d946a8' },
  Design: { icon: PenTool, from: '#1d2848', to: '#6d33e6' },
  Programming: { icon: Terminal, from: '#0a0f24', to: '#5b25c9' },
  'Data Science': { icon: BarChart3, from: '#0f3d5e', to: '#5b25c9' },
  Database: { icon: Database, from: '#12356b', to: '#6d33e6' },
};

export const categoryStyle = (name) => MAP[name] || { icon: BookOpen, from: '#1d2848', to: '#6d33e6' };
