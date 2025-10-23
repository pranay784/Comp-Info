import React from 'react';
import { MarketInsights as MarketInsightsType } from '../types';
import { LightbulbIcon, TrendUpIcon, WarningIcon } from './icons';

interface MarketInsightsProps {
    insights: MarketInsightsType | null;
    isLoading: boolean;
}

const InsightSection: React.FC<{ title: string; items: string[]; icon: React.ReactNode; color: string; }> = ({ title, items, icon, color }) => (
    <div>
        <h4 className={`flex items-center text-lg font-semibold mb-2 ${color}`}>
            {icon}
            <span className="ml-2">{title}</span>
        </h4>
        <ul className="space-y-2 text-sm text-gray-300 list-disc list-inside">
            {items.map((item, index) => (
                <li key={index}>{item}</li>
            ))}
        </ul>
    </div>
);

const Loader = () => (
    <div className="p-4 bg-gray-800/50 rounded-lg shadow-lg my-4 animate-pulse">
        <div className="h-4 bg-gray-700 rounded w-3/4 mb-4"></div>
        <div className="space-y-2">
            <div className="h-3 bg-gray-700 rounded w-full"></div>
            <div className="h-3 bg-gray-700 rounded w-5/6"></div>
            <div className="h-3 bg-gray-700 rounded w-full"></div>
        </div>
    </div>
);

const MarketInsights: React.FC<MarketInsightsProps> = ({ insights, isLoading }) => {
    if (isLoading) {
        return <Loader />;
    }

    if (!insights) {
        return null;
    }

    return (
        <div className="p-4 bg-gray-800/50 rounded-lg shadow-lg my-4">
            <h3 className="text-xl font-bold text-cyan-400 mb-4 border-b border-gray-700 pb-2">Market Insights</h3>
            
            <p className="text-sm text-gray-300 mb-6">{insights.summary}</p>
            
            <div className="space-y-6">
                <InsightSection 
                    title="Key Trends"
                    items={insights.trends}
                    icon={<TrendUpIcon className="w-5 h-5" />}
                    color="text-green-400"
                />
                <InsightSection 
                    title="Opportunities"
                    items={insights.opportunities}
                    icon={<LightbulbIcon className="w-5 h-5" />}
                    color="text-yellow-400"
                />
                <InsightSection 
                    title="Risks & Challenges"
                    items={insights.risks}
                    icon={<WarningIcon className="w-5 h-5" />}
                    color="text-red-400"
                />
            </div>
        </div>
    );
};

export default MarketInsights;
