import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowRight } from 'lucide-react';

const SearchBar = ({ large = false, autoFocus = false }) => {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      if (query.includes(',') || query.includes('\n')) {
        navigate('/graph', { state: { bulkPairs: query } });
      } else {
        navigate(`/profile/${query.trim()}`);
      }
      setQuery('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-xl mx-auto">
      <div
        className={`relative group transition-all duration-300 ${
          isFocused ? 'scale-[1.02]' : ''
        }`}
      >
        {/* Glow effect behind */}
        <div
          className={`absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-primary/30 via-secondary/20 to-accent/30 opacity-0 blur-lg transition-opacity duration-300 ${
            isFocused ? 'opacity-100' : 'group-hover:opacity-50'
          }`}
        />

        <div className="relative glass rounded-2xl overflow-hidden">
          <Search
            className={`absolute left-5 top-1/2 -translate-y-1/2 transition-colors duration-200 ${
              large ? 'w-5 h-5' : 'w-4 h-4'
            } ${isFocused ? 'text-primary' : 'text-text-muted'}`}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="Enter an ENS name (e.g. vitalik.eth)"
            autoFocus={autoFocus}
            className={`w-full bg-transparent border-0 text-text-primary placeholder:text-text-muted focus:outline-none ${
              large
                ? 'pl-14 pr-16 py-5 text-lg'
                : 'pl-12 pr-14 py-4 text-base'
            }`}
          />
          <button
            type="submit"
            disabled={!query.trim()}
            className={`absolute right-3 top-1/2 -translate-y-1/2 flex items-center justify-center rounded-xl bg-primary hover:bg-primary-dark disabled:opacity-30 disabled:cursor-not-allowed text-white transition-all duration-200 cursor-pointer ${
              large ? 'w-11 h-11' : 'w-9 h-9'
            }`}
          >
            <ArrowRight className={large ? 'w-5 h-5' : 'w-4 h-4'} />
          </button>
        </div>
      </div>
    </form>
  );
};

export default SearchBar;
