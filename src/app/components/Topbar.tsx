'use client';
import { FiSearch } from 'react-icons/fi';

interface TopbarProps {
  onSearch: (query: string) => void;
}

export default function Topbar({ onSearch }: TopbarProps) {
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
    // Changed mb-6 to mb-4 to move it up slightly
    <div className="flex justify-between items-center mb-2 p-2">
      {/* Changed max-w-md to max-w-3xl to make the bar much longer */}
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