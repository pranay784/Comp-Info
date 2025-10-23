import React from 'react';
import { CompetitiveAnalysisReport } from '../types';
import { ChartBarIcon, LightbulbIcon, WarningIcon } from './icons';

interface CompetitiveAnalysisProps {
    analysis: CompetitiveAnalysisReport | null;
    isLoading: boolean;
}

const Loader = () => (
    <div className="p-6 h-full animate-pulse">
        <div className="h-8 bg-gray-700 rounded w-3/4 mb-4"></div>
        <div className="h-4 bg-gray-700 rounded w-full mb-2"></div>
        <div className="h-4 bg-gray-700 rounded w-5/6 mb-8"></div>
        <div className="space-y-6">
            <div>
                <div className="h-6 bg-gray-700 rounded w-1/2 mb-3"></div>
                <div className="h-12 bg-gray-700 rounded w-full"></div>
            </div>
            <div>
                <div className="h-6 bg-gray-700 rounded w-1/3 mb-3"></div>
                <div className="h-16 bg-gray-700 rounded w-full"></div>
            </div>
        </div>
    </div>
);

const CompetitiveAnalysis: React.FC<CompetitiveAnalysisProps> = ({ analysis, isLoading }) => {
    if (isLoading) {
        return <Loader />;
    }

    if (!analysis) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center text-gray-400 p-8">
                 <h2 className="text-2xl font-bold mb-2">Analysis Not Available</h2>
                <p>Could not generate a competitive analysis for the selected market.</p>
            </div>
        );
    }

    return (
        <div className="p-6 h-full overflow-y-auto">
            <header className="mb-6">
                <h2 className="text-3xl font-bold text-cyan-400 flex items-center">
                    <ChartBarIcon className="w-8 h-8 mr-3" />
                    Competitive Landscape Analysis
                </h2>
                <p className="text-gray-400 mt-1">
                    No direct listings were found, so here's an analysis of the broader market.
                </p>
            </header>

            <div className="prose prose-invert prose-p:text-gray-300 prose-headings:text-gray-100 max-w-none space-y-8">
                <div>
                    <h3 className="text-xl font-semibold mb-2 text-gray-100">Market Overview</h3>
                    <p>{analysis.summary}</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 not-prose">
                     <div className="bg-gray-800/50 p-4 rounded-lg">
                        <h4 className="flex items-center text-lg font-semibold mb-2 text-red-400">
                            <WarningIcon className="w-5 h-5 mr-2" />
                            Market Saturation
                        </h4>
                        <p className="text-sm text-gray-300">{analysis.marketSaturation}</p>
                    </div>
                     <div className="bg-gray-800/50 p-4 rounded-lg">
                        <h4 className="flex items-center text-lg font-semibold mb-2 text-yellow-400">
                            <LightbulbIcon className="w-5 h-5 mr-2" />
                           Potential Market Gaps
                        </h4>
                        <ul className="space-y-1 text-sm text-gray-300 list-disc list-inside">
                           {analysis.marketGaps.map((gap, index) => <li key={index}>{gap}</li>)}
                        </ul>
                    </div>
                </div>

                <div>
                    <h3 className="text-xl font-semibold mb-3 text-gray-100">Key Players & Competitors</h3>
                    <div className="space-y-4 not-prose">
                        {analysis.keyPlayers.map((player, index) => (
                            <div key={index} className="bg-gray-800/50 p-4 rounded-lg">
                                <h4 className="font-bold text-cyan-300">{player.name}</h4>
                                <p className="text-sm text-gray-300 mt-1">{player.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CompetitiveAnalysis;
