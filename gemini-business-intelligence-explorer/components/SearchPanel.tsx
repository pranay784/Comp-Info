import React, { useState } from 'react';
import { SearchIcon } from './icons';

interface SearchPanelProps {
    onSearch: (criteria: { location: string; domain: string; companyName: string; }) => void;
    isLoading: boolean;
}

const SearchPanel: React.FC<SearchPanelProps> = ({ onSearch, isLoading }) => {
    const [location, setLocation] = useState('');
    const [domain, setDomain] = useState('');
    const [companyName, setCompanyName] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!companyName.trim() && !location.trim()) return;
        onSearch({ location, domain, companyName });
    };

    const canSearch = !isLoading && (!!companyName.trim() || !!location.trim());

    return (
        <div className="p-4 bg-gray-800/50 rounded-lg shadow-lg">
            <h2 className="text-xl font-bold text-cyan-400 mb-4">Business Search</h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
                <p className="text-sm text-gray-400">Search for companies by location and domain, or look up a specific company by name.</p>
                
                <div>
                    <label htmlFor="location" className="block text-sm font-medium text-gray-300 mb-1">Location</label>
                    <input
                        id="location"
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="e.g., 'Austin, TX'"
                        className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition"
                    />
                </div>

                <div>
                    <label htmlFor="domain" className="block text-sm font-medium text-gray-300 mb-1">Domain / Industry <span className="text-gray-400">(optional)</span></label>
                    <input
                        id="domain"
                        type="text"
                        value={domain}
                        onChange={(e) => setDomain(e.target.value)}
                        placeholder="e.g., 'technology'"
                        className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition"
                    />
                </div>

                <div className="text-center text-gray-400 font-semibold">OR</div>

                <div>
                    <label htmlFor="companyName" className="block text-sm font-medium text-gray-300 mb-1">Company Name <span className="text-gray-400">(for direct lookup)</span></label>
                    <input
                        id="companyName"
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="e.g., 'Oracle'"
                        className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition"
                    />
                </div>
                
                <div className="pt-2">
                    <button
                        type="submit"
                        disabled={!canSearch}
                        className="w-full flex items-center justify-center bg-cyan-600 hover:bg-cyan-700 disabled:bg-gray-500 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded-md transition-colors duration-300"
                    >
                        <SearchIcon className="w-5 h-5 mr-2" />
                        {isLoading ? 'Searching...' : 'Search'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default SearchPanel;