'use client';
import { FiSearch, FiMenu } from 'react-icons/fi'; // Import FiMenu

interface TopbarProps {
  onSearch: (query: string) => void;
  onMenuClick: () => void; // New prop to trigger the sidebar
}

export default function Topbar({ onSearch, onMenuClick }: TopbarProps) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const input = form.elements.namedItem('search') as HTMLInputElement;
    if (input.value.trim()) {
      onSearch(input.value);
      input.value = '';
    }
  };

  return (
    <div className="flex items-center gap-4 mb-4 p-2">
      {/* Mobile Menu Button (Hidden on Desktop 'md:hidden') */}
      <button 
        onClick={onMenuClick} 
        className="md:hidden p-3 bg-white dark:bg-slate-800 rounded-xl shadow-sm text-slate-600 dark:text-slate-300"
      >
        <FiMenu size={20} />
      </button>

      {/* Search Form */}
      <form onSubmit={handleSubmit} className="relative w-full max-w-3xl">
        <FiSearch className="absolute left-4 top-3 text-slate-400" size={20} />
        <input
          name="search"
          type="text"
          placeholder="Search for cities..."
          className="w-full py-3 pl-12 pr-4 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white transition-colors"
        />
      </form>
    </div>
  );
}