"use client";

interface Suggestion {
  text: string;
  type: 'correction' | 'related' | 'product';
  score?: number;
}

interface SearchSuggestionsProps {
  suggestions: Suggestion[];
  loading: boolean;
  isOpen: boolean;
  onSuggestionClick: (text: string) => void;
  variant?: 'home' | 'navbar';
  hasCorrection?: boolean;
  normalizedQuery?: string;
}

export default function SearchSuggestions({
  suggestions,
  loading,
  isOpen,
  onSuggestionClick,
  variant = 'home',
  hasCorrection = false,
  normalizedQuery = '',
}: SearchSuggestionsProps) {
  if (!isOpen) return null;

  const isNavbar = variant === 'navbar';

  return (
    <div className={`absolute left-0 right-0 mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl max-h-72 overflow-y-auto z-50 ${
      isNavbar ? 'text-sm' : ''
    }`}>
      {loading ? (
        <div className="p-3 text-center text-sm text-slate-400">Searching...</div>
      ) : suggestions.length === 0 ? (
        <div className="p-3 text-center text-sm text-slate-400">No suggestions found</div>
      ) : (
        <>
          {hasCorrection && normalizedQuery && (
            <div className="px-4 py-2 text-sm text-teal-900 dark:text-teal-400 font-medium border-b border-slate-100 dark:border-slate-800">
              🔍 Did you mean:{" "}
              <button
                onMouseDown={() => onSuggestionClick(normalizedQuery)}
                className="font-bold hover:underline"
              >
                {normalizedQuery}
              </button>
            </div>
          )}
          <ul className="py-1">
            {suggestions.map((item, idx) => (
              <li key={idx}>
                <button
                  onMouseDown={() => onSuggestionClick(item.text)}
                  className="block w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  {item.text}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}