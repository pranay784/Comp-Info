import React from 'react';
import { Company } from '../types';

interface CompanyListProps {
    companies: Company[];
    onSelectCompany: (company: Company) => void;
    selectedCompany: Company | null;
    isLoading: boolean;
    isFetchingAnalysis: boolean;
    searchPerformed: boolean;
}

const Loader = () => (
    <div className="flex justify-center items-center p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400"></div>
    </div>
);

const CompanyList: React.FC<CompanyListProps> = ({ companies, onSelectCompany, selectedCompany, isLoading, isFetchingAnalysis, searchPerformed }) => {
    if (isLoading) {
        return <Loader />;
    }
    
    if (searchPerformed && companies.length === 0) {
        if (isFetchingAnalysis) {
            return <div className="p-4 text-center text-gray-400">No listings found. Generating market analysis...</div>;
        }
        return <div className="p-4 text-center text-gray-400">No direct listings found. See main panel for market analysis.</div>;
    }

    if (companies.length === 0) {
        return null; // Don't show anything before a search is performed
    }

    return (
        <div className="mt-4 space-y-2">
            <h3 className="text-lg font-semibold text-gray-300 px-4">Results</h3>
            <ul className="overflow-y-auto max-h-[calc(100vh-250px)]">
                {companies.map((company, index) => (
                    <li key={`${company.uri}-${index}`}>
                        <button
                            onClick={() => onSelectCompany(company)}
                            className={`w-full text-left p-4 rounded-md transition-colors duration-200 ${selectedCompany?.uri === company.uri ? 'bg-cyan-800/50' : 'hover:bg-gray-700/50'}`}
                        >
                            <p className="font-semibold text-cyan-300">{company.title}</p>
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default CompanyList;
