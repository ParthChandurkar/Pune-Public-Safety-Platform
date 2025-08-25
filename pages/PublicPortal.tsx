

import React, { useState, useMemo } from 'react';
import { PublicLayout } from '../components/Layouts';
import { Card, Badge, Icon } from '../components/Common';
import { useData } from '../hooks/useData';
import { Region, CrimeCategory, Comment, AiPrediction, Alert, Priority } from '../types';
import { CrimeCategoryChart, MonthlyTrendChart, YoYComparisonChart } from '../components/Charts';
import { CrimeHeatmap } from '../components/Map';

const KpiCard: React.FC<{ title: string; value: string; subtext: string; }> = ({ title, value, subtext }) => (
    <Card className="text-center">
        <p className="text-sm text-neutral-400">{title}</p>
        <p className="text-3xl font-bold text-primary-400 my-2">{value}</p>
        <p className="text-sm text-neutral-400">{subtext}</p>
    </Card>
);

const AlertsBoard: React.FC<{ region: Region; isCityOverview?: boolean }> = ({ region, isCityOverview }) => {
    const { alerts } = useData();
    
    const relevantAlerts = useMemo(() => {
        if (isCityOverview) {
            // For city overview, show all alerts, sorted by importance
            return [...alerts].sort((a, b) => {
                const priorityOrder = { [Priority.High]: 0, [Priority.Medium]: 1, [Priority.Low]: 2 };
                return priorityOrder[a.priority] - priorityOrder[b.priority];
            });
        }
        // For regional view, show region-specific and city-wide alerts
        return alerts.filter(a => a.region === region || a.region === Region.ALL);
    }, [alerts, region, isCityOverview]);


    return (
        <Card>
            <h3 className="text-xl font-bold text-neutral-100 mb-4">Police Alerts</h3>
            <div className="space-y-4 max-h-96 overflow-y-auto">
                {relevantAlerts.length > 0 ? relevantAlerts.map(alert => (
                    <div key={alert._id} className="p-4 bg-neutral-900 rounded-lg border border-neutral-700">
                        <div className="flex justify-between items-start">
                             <div className="pr-4">
                                <h4 className="font-semibold text-neutral-100">{alert.title}</h4>
                                {isCityOverview && alert.region !== Region.ALL && (
                                     <span className="text-xs font-bold text-primary-400 uppercase">{alert.region}</span>
                                )}
                            </div>
                            <Badge color={alert.priority === 'High' ? 'red' : alert.priority === 'Medium' ? 'yellow' : 'gray'}>{alert.priority}</Badge>
                        </div>
                        <p className="text-neutral-300 mt-1">{alert.message}</p>
                        <p className="text-xs text-neutral-500 mt-2">
                            Issued by {alert.createdBy} on {new Date(alert.createdAt).toLocaleDateString()}
                        </p>
                    </div>
                )) : <p className="text-neutral-400">No active alerts for this region.</p>}
            </div>
        </Card>
    );
};

const DataUpdatesBoard: React.FC<{ region: Region }> = ({ region }) => {
    const { dataUpdateLogs } = useData();
    const relevantUpdates = dataUpdateLogs.filter(u => u.region === region || (region === Region.Pune && u.region !== Region.ALL)).sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return (
        <Card>
            <h3 className="text-xl font-bold text-neutral-100 mb-4">Data Update Log</h3>
            <div className="space-y-3 max-h-96 overflow-y-auto">
                {relevantUpdates.length > 0 ? relevantUpdates.map(update => (
                    <div key={update._id} className="p-3 bg-neutral-900 rounded-lg border border-neutral-700 text-sm">
                        <p className="text-neutral-200">
                            <span className="font-semibold text-primary-400">{update.region}</span> data was updated by <span className="font-semibold">{update.updated_by}</span>.
                        </p>
                         <p className="text-xs text-neutral-500 mt-1">
                            {new Date(update.timestamp).toLocaleString()} ({update.records_updated} months of data)
                        </p>
                    </div>
                )) : <p className="text-neutral-400">No data updates logged for this region yet.</p>}
            </div>
        </Card>
    );
};

const PoliceContactInfo: React.FC<{ region: Region }> = ({ region }) => {
    const contactDetails = {
        [Region.Pune]: { name: 'Pune City Police Headquarters', address: 'Sadhu Vaswani Road, Camp, Pune, Maharashtra 411001', phone: '(020) 2612 6296' },
        [Region.Katraj]: { name: 'Katraj Police Station', address: 'Pune-Satara Road, Katraj, Pune, Maharashtra 411046', phone: '(020) 2437 1378' },
        [Region.Hadapsar]: { name: 'Hadapsar Police Station', address: 'Hadapsar Gaon, Hadapsar, Pune, Maharashtra 411028', phone: '(020) 2687 7333' },
        [Region.Alandi]: { name: 'Alandi Police Station', address: 'Alandi Devachi, Alandi, Pune, Maharashtra 412105', phone: '(02135) 232399' },
    };

    const details = contactDetails[region as Exclude<Region, Region.ALL>];
    if (!details) return null;

    return (
        <Card>
            <h3 className="text-xl font-bold text-neutral-100 mb-4">{details.name}</h3>
            <div className="space-y-3">
                <div className="flex items-start space-x-3">
                    <Icon name="map-pin" className="w-5 h-5 text-neutral-400 mt-1 flex-shrink-0" />
                    <p className="text-neutral-200">{details.address}</p>
                </div>
                <div className="flex items-center space-x-3">
                    <Icon name="phone" className="w-5 h-5 text-neutral-400 flex-shrink-0" />
                    <p className="text-neutral-200 font-semibold">{details.phone}</p>
                </div>
            </div>
        </Card>
    );
};


const PublicComments: React.FC<{ region: Region }> = ({ region }) => {
    const { comments, addComment } = useData();
    const [name, setName] = useState('');
    const [text, setText] = useState('');
    const regionComments = comments.filter(c => c.region === region);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim() && text.trim()) {
            addComment({ region, name, text });
            setName('');
            setText('');
        }
    };

    return (
        <Card>
            <h3 className="text-xl font-bold text-neutral-100 mb-4">Community Comments</h3>
            <p className="text-sm text-neutral-400 mb-4 italic">User-generated content. Use discretion.</p>
            <form onSubmit={handleSubmit} className="mb-6 space-y-3">
                <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Your Name" className="w-full p-2 border border-neutral-600 bg-neutral-700 text-neutral-200 rounded-lg placeholder-neutral-400 focus:ring-primary-500 focus:border-primary-500" required />
                <textarea value={text} onChange={e => setText(e.target.value)} placeholder="Share your observation..." className="w-full p-2 border border-neutral-600 bg-neutral-700 text-neutral-200 rounded-lg placeholder-neutral-400 focus:ring-primary-500 focus:border-primary-500" rows={3} required />
                <button type="submit" className="px-4 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700">Post Comment</button>
            </form>
            <div className="space-y-4 max-h-96 overflow-y-auto">
                {regionComments.map(comment => (
                    <div key={comment._id} className="p-3 bg-neutral-700/50 rounded-lg">
                        <p className="text-neutral-200">"{comment.text}"</p>
                        <div className="flex justify-between items-center mt-2">
                            <p className="text-sm font-semibold text-neutral-300">- {comment.name}</p>
                            {comment.flagged && <Badge color="yellow"><Icon name="alert-triangle" className="w-4 h-4 mr-1 inline"/> Flagged Keyword</Badge>}
                        </div>
                         <p className="text-xs text-neutral-500 mt-1">{new Date(comment.createdAt).toLocaleString()}</p>
                    </div>
                ))}
            </div>
        </Card>
    );
};

const AiPredictionModule: React.FC<{ region: Region }> = ({ region }) => {
    const { predictions } = useData();
    const prediction = useMemo(() => predictions.find(p => p.region === region), [predictions, region]);

    if (!prediction) {
        return <Card><h3 className="text-xl font-bold text-neutral-100 mb-4">AI Prediction</h3><p>Loading prediction...</p></Card>;
    }

    const riskColor = prediction.risk_level === 'High' ? 'red' : prediction.risk_level === 'Medium' ? 'yellow' : 'green';

    return (
        <Card>
            <h3 className="text-xl font-bold text-neutral-100 mb-4">AI Prediction</h3>
            <div className="bg-neutral-700/50 p-4 rounded-lg border border-neutral-700">
                <div className="flex justify-between items-center mb-3">
                    <span className="font-semibold">Next 30-Day Risk:</span>
                    <Badge color={riskColor} className="text-base px-4 py-1">{prediction.risk_level}</Badge>
                </div>
                <div className="flex justify-between items-center">
                    <span className="font-semibold">Predicted Crime Count:</span>
                    <span className="font-bold text-lg text-primary-400">{prediction.predicted_count_range.join(' - ')}</span>
                </div>
            </div>
            {prediction.explanation && (
                <div className="mt-4">
                    <h4 className="font-semibold text-neutral-100 mb-2">AI Analysis</h4>
                    <div className="bg-primary-900/50 border border-primary-500/30 text-primary-200 p-3 rounded-lg text-sm italic">
                        "{prediction.explanation.human_explanation}"
                    </div>
                     <h5 className="font-semibold text-neutral-200 mt-3 mb-1">Key Factors:</h5>
                    <ul className="list-disc list-inside text-neutral-300 space-y-1 text-sm">
                        {prediction.explanation.feature_importance.slice(0, 3).map(factor => <li key={factor.feature}>{factor.feature}</li>)}
                    </ul>
                </div>
            )}
             <p className="text-xs text-neutral-500 mt-4 italic">
                Model: {prediction.model.name} v{prediction.model.version} (last trained: {new Date(prediction.model.last_trained).toLocaleDateString()})
            </p>
            <p className="text-xs text-red-400 mt-2 flex items-center"><Icon name="alert-triangle" className="w-4 h-4 mr-1"/>This is a research prototype. AI predictions are probabilistic and not evidence of wrongdoing.</p>
        </Card>
    );
};

const CityOverview: React.FC = () => {
    const { crimeData, predictions } = useData();
    const puneData = crimeData.filter(d => d.region === Region.Pune);
    const cityPrediction = predictions.find(p => p.region === Region.Pune);

    const totalCrimes = puneData.reduce((sum, month) => sum + Object.values(month.category_counts).reduce((a, b) => a + b, 0), 0);
    
    const categoryTotals = puneData.reduce((acc, monthData) => {
        for (const category in monthData.category_counts) {
            acc[category as CrimeCategory] = (acc[category as CrimeCategory] || 0) + monthData.category_counts[category as CrimeCategory];
        }
        return acc;
    }, {} as Record<CrimeCategory, number>);

    const mostCommonCrime = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0] || ['N/A', 0];
    const mostCommonCrimePercent = totalCrimes > 0 ? ((mostCommonCrime[1] / totalCrimes) * 100).toFixed(1) : '0.0';

    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <KpiCard title="Predicted Crimes (Next Month)" value={cityPrediction?.predicted_count_range.join(' - ') || '...'} subtext="Based on AI forecasting" />
                <KpiCard title="Most Common Crime" value={mostCommonCrime[0]} subtext={`${mostCommonCrimePercent}% of total cases`} />
            </div>
            
            {cityPrediction?.zone_analysis && (
                <Card>
                    <h3 className="text-xl font-bold text-neutral-100 mb-4">AI Zone Analysis</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="flex items-start space-x-4 p-4 bg-red-900/30 border border-red-500/30 rounded-lg">
                            <Icon name="alert-triangle" className="w-10 h-10 text-red-400 flex-shrink-0 mt-1" />
                            <div>
                                <p className="text-sm font-semibold text-red-200">Most At-Risk Zone</p>
                                <p className="text-2xl font-bold text-red-300">{cityPrediction.zone_analysis.harmful_zone}</p>
                                <p className="text-xs text-red-400">Highest predicted activity</p>
                            </div>
                        </div>
                         <div className="flex items-start space-x-4 p-4 bg-green-900/30 border border-green-500/30 rounded-lg">
                            <Icon name="shield" className="w-10 h-10 text-green-400 flex-shrink-0 mt-1" />
                            <div>
                                <p className="text-sm font-semibold text-green-200">Lowest Risk Zone</p>
                                <p className="text-2xl font-bold text-green-300">{cityPrediction.zone_analysis.safest_zone}</p>
                                <p className="text-xs text-green-400">Lowest predicted activity</p>
                            </div>
                        </div>
                    </div>
                </Card>
            )}

            <Card>
                <h3 className="text-xl font-bold text-neutral-100 mb-4">City Crime Heatmap (Last 12 Months)</h3>
                <CrimeHeatmap crimeData={puneData} />
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <CrimeCategoryChart data={puneData} />
                <MonthlyTrendChart data={puneData} />
            </div>
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <YoYComparisonChart data={puneData} />
                <DataUpdatesBoard region={Region.Pune} />
            </div>
            
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <AlertsBoard region={Region.Pune} isCityOverview />
                <PoliceContactInfo region={Region.Pune} />
            </div>
        </div>
    );
};


const RegionView: React.FC<{ region: Region }> = ({ region }) => {
    const { crimeData } = useData();
    const regionData = crimeData.filter(d => d.region === region);
    const latestMonthData = regionData.length > 0 ? regionData[regionData.length - 1] : { category_counts: {} };

    return (
        <div className="space-y-8">
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                 <div className="space-y-8">
                    <Card>
                        <h3 className="text-xl font-bold text-neutral-100 mb-4">Regional Heatmap</h3>
                         <CrimeHeatmap crimeData={regionData} />
                    </Card>
                     <Card>
                        <h3 className="text-xl font-bold text-neutral-100 mb-4">Crime Statistics (Last Month)</h3>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                            {Object.entries(latestMonthData.category_counts).map(([category, count]) => (
                                <div key={category} className="text-center p-4 bg-neutral-900 rounded-lg">
                                    <p className="text-2xl font-bold text-primary-400">{count}</p>
                                    <p className="text-sm text-neutral-400">{category}</p>
                                </div>
                            ))}
                        </div>
                    </Card>
                 </div>
                 <div className="space-y-8">
                     <AiPredictionModule region={region} />
                     <PoliceContactInfo region={region} />
                     <AlertsBoard region={region} />
                 </div>
             </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                 <PublicComments region={region} />
                 <DataUpdatesBoard region={region} />
             </div>
        </div>
    );
};

const PublicPortal: React.FC = () => {
  const [activeRegion, setActiveRegion] = useState<Region>(Region.Pune);

  return (
    <PublicLayout activeRegion={activeRegion} onRegionChange={setActiveRegion}>
        {activeRegion === Region.Pune ? <CityOverview /> : <RegionView region={activeRegion} />}
    </PublicLayout>
  );
};

export default PublicPortal;