
import React from 'react';
import type { Company, CompanyDetails } from '../types';
import { LinkIcon } from './icons';

interface CompanyDetailProps {
    company: Company | null;
    details: CompanyDetails | null;
    isLoading: boolean;
}

const Loader = () => (
    <div className="flex justify-center items-center h-full">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-cyan-400"></div>
    </div>
);

const CompanyDetail: React.FC<CompanyDetailProps> = ({ company, details, isLoading }) => {
    if (isLoading) {
        return <Loader />;
    }

    if (!company) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center text-gray-400 p-8">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <h2 className="text-2xl font-bold mb-2">Welcome to the Business Explorer</h2>
                <p>Use the panel on the left to search for businesses by location and industry.</p>
            </div>
        );
    }

    return (
        <div className="p-6 h-full overflow-y-auto">
            <div className="flex items-center space-x-4 mb-2">
                <h2 className="text-3xl font-bold text-cyan-400">{company.title}</h2>
                {details?.ticker && (
                    <span className="bg-gray-700 text-cyan-300 font-mono text-sm font-bold px-2.5 py-1 rounded-full">
                        {details.ticker}
                    </span>
                )}
            </div>

            {company.uri && (
                 <a href={company.uri} target="_blank" rel="noopener noreferrer" className="inline-flex items-center text-sm text-cyan-500 hover:underline mb-6">
                    View on Google Maps
                    <LinkIcon className="ml-1.5 w-4 h-4" />
                </a>
            )}

            {details && (
                <div className="mt-4 prose prose-invert prose-p:text-gray-300 prose-headings:text-gray-100 max-w-none">
                    {details.photoUrl && (
                        <img 
                            src={details.photoUrl} 
                            alt={`Image of ${company.title}`} 
                            className="my-4 rounded-lg shadow-md max-h-80 w-full object-cover" 
                            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                        />
                    )}

                    <div className="whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: details.summary.replace(/\n/g, '<br />') }}></div>

                    {company.reviews && company.reviews.length > 0 && (
                        <div className="mt-8 not-prose">
                            <h3 className="text-xl font-semibold mb-3 text-gray-100">Customer Reviews</h3>
                            <div className="space-y-4 max-h-60 overflow-y-auto pr-2">
                                {company.reviews.map((review, index) => (
                                    <blockquote key={index} className="bg-gray-700/50 p-4 rounded-lg border-l-4 border-cyan-500">
                                        <p className="text-gray-300 italic">"{review.text}"</p>
                                        <footer className="text-right text-sm text-gray-400 mt-2">- {review.author}</footer>
                                    </blockquote>
                                ))}
                            </div>
                        </div>
                    )}

                    {details.sources.length > 0 && (
                        <div className="mt-8">
                            <h3 className="text-xl font-semibold mb-3">Sources</h3>
                            <ul className="space-y-2">
                                {details.sources.map((source, index) => (
                                    <li key={index} className="flex items-start">
                                        <LinkIcon className="w-4 h-4 mr-2 mt-1.5 text-gray-500 flex-shrink-0" />
                                        <a href={source.uri} target="_blank" rel="noopener noreferrer" className="text-cyan-500 hover:underline text-sm break-all">
                                            {source.title || source.uri}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default CompanyDetail;