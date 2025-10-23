import React, { useState, useEffect, useCallback } from 'react';
import { findBusinesses, getCompanyDetails, getMarketInsights, getCompetitiveAnalysis } from './services/geminiService';
import type { Company, CompanyDetails, GeolocationPosition, MarketInsights as MarketInsightsType, CompetitiveAnalysisReport } from './types';
import SearchPanel from './components/SearchPanel';
import CompanyList from './components/CompanyList';
import CompanyDetail from './components/CompanyDetail';
import Chatbot from './components/Chatbot';
import MarketInsights from './components/MarketInsights';
import CompetitiveAnalysis from './components/CompetitiveAnalysis';
import Notification from './components/Notification';
import { ChatIcon, CloseIcon } from './components/icons';

interface SearchCriteria {
    location: string;
    domain: string;
    companyName: string;
}

const App: React.FC = () => {
    const [searchCriteria, setSearchCriteria] = useState<SearchCriteria | null>(null);
    const [searchContext, setSearchContext] = useState<{location: string; domain: string;} | null>(null);
    const [companies, setCompanies] = useState<Company[]>([]);
    const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
    const [companyDetails, setCompanyDetails] = useState<CompanyDetails | null>(null);
    
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isFetchingDetails, setIsFetchingDetails] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
    const [userLocation, setUserLocation] = useState<GeolocationPosition | null>(null);
    const [geolocationWarning, setGeolocationWarning] = useState<string | null>(null);

    const [marketInsights, setMarketInsights] = useState<MarketInsightsType | null>(null);
    const [isFetchingInsights, setIsFetchingInsights] = useState<boolean>(false);
    
    const [competitiveAnalysis, setCompetitiveAnalysis] = useState<CompetitiveAnalysisReport | null>(null);
    const [isFetchingAnalysis, setIsFetchingAnalysis] = useState<boolean>(false);

    useEffect(() => {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setUserLocation(position as GeolocationPosition);
            },
            (err) => {
                console.warn(`Geolocation error: ${err.message}`);
                setGeolocationWarning("Could not get your location. Search results may be less accurate.");
            },
            { timeout: 10000 }
        );
    }, []);


    const handleSearch = useCallback(async (criteria: SearchCriteria) => {
        setIsLoading(true);
        setError(null);
        setCompanies([]);
        setSelectedCompany(null);
        setCompanyDetails(null);
        setMarketInsights(null);
        setCompetitiveAnalysis(null);
        setSearchCriteria(criteria);
        setSearchContext({ location: criteria.location, domain: criteria.domain });

        try {
            if (criteria.companyName.trim()) {
                // Direct company lookup flow
                setIsFetchingDetails(true);
                const tempCompany = { title: criteria.companyName, uri: '' };
                setSelectedCompany(tempCompany);
                
                const details = await getCompanyDetails(criteria.companyName, criteria.location);
                setCompanyDetails(details);
            
            } else if (criteria.location.trim()) {
                // Discovery flow
                const { location, domain } = criteria;
                setIsFetchingInsights(true);

                const companiesPromise = findBusinesses(location, domain, userLocation);
                const insightsPromise = getMarketInsights(location, domain);
    
                const [companyResults] = await Promise.all([
                    companiesPromise,
                    insightsPromise.then(setMarketInsights).catch(err => {
                        console.warn("Market insights failed:", err.message);
                        setMarketInsights(null); 
                    })
                ]);
                
                if (companyResults.length > 0) {
                    setCompanies(companyResults);
                } else {
                    setIsFetchingAnalysis(true);
                    try {
                        const analysis = await getCompetitiveAnalysis(location, domain);
                        setCompetitiveAnalysis(analysis);
                    } catch (analysisError: any) {
                        setError(analysisError.message || 'No companies found and failed to fetch analysis.');
                    } finally {
                        setIsFetchingAnalysis(false);
                    }
                }
            } else {
                setError("Please provide a location for discovery or a company name for a direct lookup.");
            }
        } catch (err: any) {
            setError(err.message || 'An unknown error occurred.');
            setSelectedCompany(null);
            setCompanies([]);
        } finally {
            setIsLoading(false);
            setIsFetchingDetails(false);
            setIsFetchingInsights(false);
        }
    }, [userLocation]);

    const handleSelectCompany = useCallback(async (company: Company) => {
        if (!searchContext?.location) {
             setError("Cannot fetch details without a location context from the initial search. Please perform a new search.");
            return;
        }
        
        setSelectedCompany(company);
        setIsFetchingDetails(true);
        setError(null);
        setCompanyDetails(null);
        
        try {
            const details = await getCompanyDetails(company.title, searchContext.location);
            setCompanyDetails(details);
        } catch (err: any) {
            setError(err.message || 'An unknown error occurred.');
        } finally {
            setIsFetchingDetails(false);
        }
    }, [searchContext]);

    const ErrorMessage = ({ message }: { message: string }) => (
        <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg my-4" role="alert">
            <strong className="font-bold">Error: </strong>
            <span className="block sm:inline">{message}</span>
        </div>
    );

    const isAppLoading = isLoading || isFetchingDetails || isFetchingAnalysis;

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 font-sans flex flex-col">
            <header className="bg-gray-800/30 backdrop-blur-sm p-4 sticky top-0 z-10 border-b border-gray-700">
                <h1 className="text-2xl font-bold text-center text-cyan-400">
                    Gemini Business Intelligence Explorer
                </h1>
            </header>
            <Notification message={geolocationWarning} onDismiss={() => setGeolocationWarning(null)} />
            
            <main className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 flex-grow">
                <aside className="md:col-span-1 lg:col-span-1 bg-gray-900 p-4 border-r border-gray-800 flex flex-col overflow-y-auto">
                    <SearchPanel
                        onSearch={handleSearch}
                        isLoading={isLoading}
                    />
                     {error && !isAppLoading && <ErrorMessage message={error} />}
                     {(isFetchingInsights || marketInsights) && (
                        <MarketInsights
                            insights={marketInsights}
                            isLoading={isFetchingInsights}
                        />
                    )}
                    <CompanyList
                        companies={companies}
                        onSelectCompany={handleSelectCompany}
                        selectedCompany={selectedCompany}
                        isLoading={isLoading}
                        isFetchingAnalysis={isFetchingAnalysis}
                        searchPerformed={searchCriteria !== null}
                    />
                </aside>
                <section className="md:col-span-2 lg:col-span-3 bg-gray-800/30 overflow-hidden">
                    {error && isAppLoading && <div className="p-6"><ErrorMessage message={error}/></div>}
                    
                    {competitiveAnalysis || isFetchingAnalysis ? (
                        <CompetitiveAnalysis 
                            analysis={competitiveAnalysis}
                            isLoading={isFetchingAnalysis}
                        />
                    ) : (
                        <CompanyDetail
                            company={selectedCompany}
                            details={companyDetails}
                            isLoading={isFetchingDetails}
                        />
                    )}
                </section>
            </main>

            <button
                onClick={() => setIsChatOpen(!isChatOpen)}
                className="fixed bottom-5 right-5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-full p-4 shadow-lg transform hover:scale-110 transition-transform duration-200 z-50"
                aria-label={isChatOpen ? "Close Chat" : "Open Chat"}
            >
                {isChatOpen ? <CloseIcon /> : <ChatIcon />}
            </button>

            {isChatOpen && <Chatbot onClose={() => setIsChatOpen(false)} />}
        </div>
    );
};

export default App;