

import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PoliceLayout } from '../components/Layouts';
import { useAuth } from '../hooks/useAuth';
import { useData } from '../hooks/useData';
import { Card, Badge, Icon, priorityToColor } from '../components/Common';
import { Region, Priority, CriminalRecord, CrimeCategory, CrimeData, AiPrediction, ShapExplanation } from '../types';
import { generatePredictionWithGemini } from '../services/aiService';
import { ShapExplanationChart, CrimeCategoryChart, MonthlyTrendChart } from '../components/Charts';

type PredictionStatus = 'IDLE' | 'TRAINING' | 'REVIEW' | 'COMMITTING';

const OverviewPage: React.FC = () => {
    const { user } = useAuth();
    const { alerts, criminalRecords, comments } = useData();
    const relevantRecords = criminalRecords.filter(r => user?.role === 'city_admin' || r.createdBy === user?.username);
    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-neutral-100">Dashboard Overview</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card><p className="text-sm text-neutral-400">Active Alerts</p><p className="text-3xl font-bold">{alerts.length}</p></Card>
                <Card><p className="text-sm text-neutral-400">Records Uploaded</p><p className="text-3xl font-bold">{relevantRecords.length}</p></Card>
                <Card><p className="text-sm text-neutral-400">Public Comments (7 Days)</p><p className="text-3xl font-bold">{comments.length}</p></Card>
                <Card><p className="text-sm text-neutral-400">Model Version</p><p className="text-3xl font-bold">v0.2</p></Card>
            </div>
        </div>
    );
};

const AlertsManagerPage: React.FC = () => {
    const { user } = useAuth();
    const { alerts, addAlert, addAuditLog } = useData();
    const [title, setTitle] = useState('');
    const [message, setMessage] = useState('');
    const [priority, setPriority] = useState<Priority>(Priority.Medium);
    const [region, setRegion] = useState<Region>(user?.role === 'city_admin' ? Region.ALL : user!.region);
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const newAlert = { title, message, priority, region, createdBy: user!.username, expiry: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() };
        addAlert(newAlert);
        addAuditLog({ actor: user!.username, action: 'create_alert', region: region, meta: { title: newAlert.title, priority } });
        setTitle(''); setMessage('');
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-neutral-100">Alerts Manager</h1>
            <Card>
                <h2 className="text-xl font-semibold mb-4">Create New Alert</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Form fields */}
                    <input type="text" placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} required className="w-full p-2 border border-neutral-600 rounded bg-neutral-700 text-neutral-200 focus:ring-primary-500 focus:border-primary-500"/>
                    <textarea placeholder="Message" value={message} onChange={e => setMessage(e.target.value)} required className="w-full p-2 border border-neutral-600 rounded bg-neutral-700 text-neutral-200 focus:ring-primary-500 focus:border-primary-500"/>
                    <div className="flex gap-4">
                        <select value={priority} onChange={e => setPriority(e.target.value as Priority)} className="p-2 border border-neutral-600 rounded bg-neutral-700 text-neutral-200">
                            {Object.values(Priority).map(p => <option key={p} value={p}>{p}</option>)}
                        </select>
                        <select value={region} onChange={e => setRegion(e.target.value as Region)} disabled={user?.role !== 'city_admin'} className="p-2 border border-neutral-600 rounded bg-neutral-700 text-neutral-200 disabled:bg-neutral-800 disabled:text-neutral-400">
                            {user?.role === 'city_admin' && <option value={Region.ALL}>ALL</option>}
                            {Object.values(Region).filter(r => r !== 'ALL').map(r => <option key={r} value={r}>{r}</option>)}
                        </select>
                    </div>
                    <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700">Publish Alert</button>
                </form>
            </Card>
            <Card>
                <h2 className="text-xl font-semibold mb-4">Active Alerts</h2>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-neutral-400">
                        <thead className="text-xs text-neutral-300 uppercase bg-neutral-700/50"><tr>
                            <th scope="col" className="px-6 py-3">Title</th><th scope="col" className="px-6 py-3">Region</th><th scope="col" className="px-6 py-3">Priority</th><th scope="col" className="px-6 py-3">Created By</th>
                        </tr></thead>
                        <tbody>
                        {alerts.map(a => (
                            <tr key={a._id} className="bg-neutral-800 border-b border-neutral-700"><td className="px-6 py-4 font-medium text-neutral-200">{a.title}</td><td className="px-6 py-4">{a.region}</td><td className="px-6 py-4"><Badge color={priorityToColor(a.priority)}>{a.priority}</Badge></td><td className="px-6 py-4">{a.createdBy}</td></tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

const CriminalRecordsPage: React.FC = () => {
    const { user } = useAuth();
    const { criminalRecords, addCriminalRecord, addAuditLog } = useData();

    // Form state
    const [name, setName] = useState('');
    const [age, setAge] = useState('');
    const [crimeType, setCrimeType] = useState<string>(CrimeCategory.Theft);
    const [dateOfCrime, setDateOfCrime] = useState('');
    const [location, setLocation] = useState('');
    const [arrestedStatus, setArrestedStatus] = useState<'Yes' | 'No'>('No');
    const [releasedStatus, setReleasedStatus] = useState<'Yes' | 'No'>('No');
    const [notes, setNotes] = useState('');

    // Search state
    const [searchName, setSearchName] = useState('');
    const [searchLocation, setSearchLocation] = useState('');
    const [searchDate, setSearchDate] = useState('');

    const filteredRecords = useMemo(() => {
        return criminalRecords.filter(record => {
            const nameMatch = record.name.toLowerCase().includes(searchName.toLowerCase());
            const locationMatch = record.location.toLowerCase().includes(searchLocation.toLowerCase());
            const dateMatch = searchDate ? record.date_of_crime === searchDate : true;
            return nameMatch && locationMatch && dateMatch;
        });
    }, [criminalRecords, searchName, searchLocation, searchDate]);

    const clearForm = () => {
        setName('');
        setAge('');
        setCrimeType(CrimeCategory.Theft);
        setDateOfCrime('');
        setLocation('');
        setArrestedStatus('No');
        setReleasedStatus('No');
        setNotes('');
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !age || !dateOfCrime || !location) return;

        const newRecord = {
            name,
            age: parseInt(age, 10),
            crime_type: crimeType,
            date_of_crime: dateOfCrime,
            location: location,
            arrested_status: arrestedStatus,
            released_status: releasedStatus,
            notes,
            source_file: 'Manual Entry',
            createdBy: user!.username,
        };

        addCriminalRecord(newRecord);
        addAuditLog({
            actor: user!.username,
            action: 'create_record',
            region: user!.region,
            meta: { name: newRecord.name }
        });

        clearForm();
    };

    const formInputClasses = "mt-1 block w-full px-3 py-2 border border-neutral-600 bg-neutral-700 text-neutral-200 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm";
    const formLabelClasses = "block text-sm font-medium text-neutral-300";

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-neutral-100">Criminal Records</h1>
             <Card>
                <h2 className="text-xl font-semibold mb-4">Add New Record</h2>
                 <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="name" className={formLabelClasses}>Full Name</label>
                            <input type="text" id="name" value={name} onChange={e => setName(e.target.value)} required className={formInputClasses} />
                        </div>
                        <div>
                            <label htmlFor="age" className={formLabelClasses}>Age</label>
                            <input type="number" id="age" value={age} onChange={e => setAge(e.target.value)} required className={formInputClasses} />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="crimeType" className={formLabelClasses}>Crime Type</label>
                            <select id="crimeType" value={crimeType} onChange={e => setCrimeType(e.target.value)} className={formInputClasses}>
                                {Object.values(CrimeCategory).map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="dateOfCrime" className={formLabelClasses}>Date of Crime</label>
                            <input type="date" id="dateOfCrime" value={dateOfCrime} onChange={e => setDateOfCrime(e.target.value)} required className={formInputClasses} />
                        </div>
                    </div>
                    <div>
                        <label htmlFor="location" className={formLabelClasses}>Location</label>
                        <input type="text" id="location" value={location} onChange={e => setLocation(e.target.value)} required className={formInputClasses} />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="arrestedStatus" className={formLabelClasses}>Arrested Status</label>
                            <select id="arrestedStatus" value={arrestedStatus} onChange={e => setArrestedStatus(e.target.value as 'Yes' | 'No')} className={formInputClasses}>
                                <option value="No">No</option>
                                <option value="Yes">Yes</option>
                            </select>
                        </div>
                        <div>
                            <label htmlFor="releasedStatus" className={formLabelClasses}>Released Status</label>
                            <select id="releasedStatus" value={releasedStatus} onChange={e => setReleasedStatus(e.target.value as 'Yes' | 'No')} className={formInputClasses}>
                                <option value="No">No</option>
                                <option value="Yes">Yes</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label htmlFor="notes" className={formLabelClasses}>Notes</label>
                        <textarea id="notes" value={notes} onChange={e => setNotes(e.target.value)} rows={3} className={formInputClasses}></textarea>
                    </div>
                    <div>
                        <button type="submit" className="px-6 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700">Save Record</button>
                    </div>
                </form>
            </Card>

             <Card>
                <h2 className="text-xl font-semibold mb-4">Search Records</h2>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                    <div>
                        <label htmlFor="searchName" className={formLabelClasses}>Name</label>
                        <input type="text" id="searchName" value={searchName} onChange={e => setSearchName(e.target.value)} placeholder="Search by name..." className={formInputClasses} />
                    </div>
                    <div>
                        <label htmlFor="searchLocation" className={formLabelClasses}>Location</label>
                        <input type="text" id="searchLocation" value={searchLocation} onChange={e => setSearchLocation(e.target.value)} placeholder="Search by location..." className={formInputClasses} />
                    </div>
                     <div>
                        <label htmlFor="searchDate" className={formLabelClasses}>Date of Crime</label>
                        <input type="date" id="searchDate" value={searchDate} onChange={e => setSearchDate(e.target.value)} className={formInputClasses} />
                    </div>
                    <div>
                        <button onClick={() => { setSearchName(''); setSearchLocation(''); setSearchDate(''); }} className="w-full px-4 py-2 bg-neutral-600 text-white font-semibold rounded-lg hover:bg-neutral-700">
                            Clear Filters
                        </button>
                    </div>
                </div>
            </Card>

             <Card>
                <h2 className="text-xl font-semibold mb-4">Records Database</h2>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-neutral-400">
                         <thead className="text-xs text-neutral-300 uppercase bg-neutral-700/50"><tr>
                            <th scope="col" className="px-6 py-3">Name</th><th scope="col" className="px-6 py-3">Age</th><th scope="col" className="px-6 py-3">Crime Type</th><th scope="col" className="px-6 py-3">Date</th><th scope="col" className="px-6 py-3">Location</th><th scope="col" className="px-6 py-3">Arrested</th>
                        </tr></thead>
                        <tbody>
                        {filteredRecords.map(r => (
                            <tr key={r._id} className="bg-neutral-800 border-b border-neutral-700"><td className="px-6 py-4 font-medium text-neutral-200">{r.name}</td><td className="px-6 py-4">{r.age}</td><td className="px-6 py-4">{r.crime_type}</td><td className="px-6 py-4">{r.date_of_crime}</td><td className="px-6 py-4">{r.location}</td><td className="px-6 py-4">{r.arrested_status}</td></tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

const PredictionsPage: React.FC = () => {
    const { user } = useAuth();
    const { crimeData, updateCrimeData, addAuditLog, predictions, updatePrediction, addDataUpdateLog } = useData();
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [status, setStatus] = useState<PredictionStatus>('IDLE');
    const [error, setError] = useState('');

    const [pendingPrediction, setPendingPrediction] = useState<AiPrediction | null>(null);
    const [pendingData, setPendingData] = useState<CrimeData[] | null>(null);

    const [selectedRegion, setSelectedRegion] = useState<Region>(user?.role === 'city_admin' ? Region.Pune : user!.region);
    
    const currentPrediction = useMemo(() => predictions.find(p => p.region === selectedRegion), [predictions, selectedRegion]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setSelectedFile(e.target.files[0]);
            setError('');
        }
    };

    const resetState = () => {
        setStatus('IDLE');
        setSelectedFile(null);
        setPendingData(null);
        setPendingPrediction(null);
        setError('');
    };
    
    const parseCrimeDataCSV = (csvText: string): { data: CrimeData[], breakdown: Record<string, number> } => {
        const lines = csvText.trim().split('\n');
        const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
        const requiredHeaders = ['region', 'month', ...Object.values(CrimeCategory).map(c=>c.toLowerCase())];
        if (!requiredHeaders.every(h => headers.includes(h))) {
            throw new Error('CSV headers are missing or incorrect.');
        }

        const breakdown: Record<string, number> = {};
        const data: CrimeData[] = lines.slice(1).map((line, i) => {
            const values = line.split(',');
            const entry = headers.reduce((obj, header, index) => {
                obj[header] = values[index].trim();
                return obj;
            }, {} as any);

            const crimeCounts: Record<CrimeCategory, number> = {} as any;
            for(const cat of Object.values(CrimeCategory)) {
                const count = parseInt(entry[cat.toLowerCase()], 10) || 0;
                crimeCounts[cat] = count;
                breakdown[cat] = (breakdown[cat] || 0) + count;
            }

            const region = entry.region as Region;
            if (user?.role === 'region_admin' && user.region !== region) {
                throw new Error(`Line ${i+2}: You can only upload data for your region (${user.region}).`);
            }

            return {
                _id: `csv-${region}-${entry.month}-${Date.now()}`,
                region,
                month: entry.month,
                category_counts: crimeCounts,
            };
        });
        return { data, breakdown };
    };


    const handleTrainModel = async () => {
        if (!selectedFile) return;
        setStatus('TRAINING');
        setError('');

        const reader = new FileReader();
        reader.onload = async (e) => {
            try {
                const text = e.target?.result as string;
                const { data: newData } = parseCrimeDataCSV(text);
                
                const dataMap = new Map<string, CrimeData>();
                crimeData.forEach(d => dataMap.set(`${d.region}-${d.month}`, d));
                newData.forEach(d => dataMap.set(`${d.region}-${d.month}`, d));
                const latestCrimeData = Array.from(dataMap.values());
                
                const newPrediction = await generatePredictionWithGemini(selectedRegion, latestCrimeData);
                
                setPendingData(newData);
                setPendingPrediction(newPrediction);
                setStatus('REVIEW');

            } catch (err: any) {
                setError(`An error occurred: ${err.message}`);
                setStatus('IDLE');
            }
        };
        reader.readAsText(selectedFile);
    };

    const handleConfirmUpload = () => {
        if (!pendingData || !pendingPrediction || !selectedFile) return;

        setStatus('COMMITTING');
        
        // Update global state
        updateCrimeData(pendingData);
        updatePrediction(pendingPrediction);
        
        const csvContent = `region,month,${Object.values(CrimeCategory).join(',')}\n` + 
                           pendingData.map(d => `${d.region},${d.month},${Object.values(CrimeCategory).map(cat => d.category_counts[cat] || 0).join(',')}`).join('\n');
        const { breakdown } = parseCrimeDataCSV(csvContent);

        addAuditLog({ actor: user!.username, action: 'confirm_model_update', region: selectedRegion, meta: { file: selectedFile.name, records_processed: pendingData.length, breakdown } });
        addDataUpdateLog({ region: selectedRegion, updated_by: user!.username, records_updated: pendingData.length });
        
        // Reset after a short delay for visual feedback
        setTimeout(() => {
            resetState();
        }, 200);
    };


    if ((status === 'REVIEW' || status === 'COMMITTING') && pendingPrediction) {
        return (
            <div className="space-y-6 animate-fade-in">
                <h1 className="text-3xl font-bold text-neutral-100">Review Analysis</h1>
                <p className="text-neutral-300">Please review the AI-generated analysis for <span className="font-semibold">{selectedFile?.name}</span> before confirming the update.</p>
                <Card>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Left Side: Prediction & Explanation */}
                        <div className="space-y-6">
                            <h2 className="text-xl font-semibold border-b border-neutral-700 pb-2">AI Prediction Summary</h2>
                            <div className="p-4 bg-neutral-900 rounded-lg border border-neutral-700">
                                <p className="text-sm text-neutral-400">Next 30-Day Risk Level</p>
                                <Badge color={pendingPrediction.risk_level === 'High' ? 'red' : pendingPrediction.risk_level === 'Medium' ? 'yellow' : 'green'} className="text-xl px-4 py-1 mt-1">{pendingPrediction.risk_level}</Badge>
                            </div>
                            <div className="p-4 bg-neutral-900 rounded-lg border border-neutral-700">
                                <p className="text-sm text-neutral-400">Predicted Crime Count</p>
                                <p className="text-3xl font-bold text-primary-400">{pendingPrediction.predicted_count_range.join(' - ')}</p>
                            </div>
                            {pendingPrediction.explanation && (
                                <div className="p-4 bg-neutral-900 rounded-lg border border-neutral-700">
                                    <h4 className="font-semibold mb-2">Model Explanation (SHAP)</h4>
                                    <p className="text-neutral-300 italic">"{pendingPrediction.explanation.human_explanation}"</p>
                                </div>
                            )}
                             {user?.role === 'city_admin' && pendingPrediction.zone_analysis && (
                                <div className="p-4 bg-yellow-900/30 rounded-lg border border-yellow-500/30">
                                    <h4 className="font-semibold mb-2 text-yellow-200">City Zone Analysis</h4>
                                    <p><strong>Safest Zone:</strong> {pendingPrediction.zone_analysis.safest_zone}</p>
                                    <p><strong>Harmful Zone:</strong> {pendingPrediction.zone_analysis.harmful_zone}</p>
                                </div>
                            )}
                        </div>

                        {/* Right Side: SHAP Chart */}
                        {pendingPrediction.explanation && <ShapExplanationChart data={pendingPrediction.explanation.feature_importance} />}
                    </div>

                     <div className="mt-8">
                        <h2 className="text-xl font-semibold mb-4 border-b border-neutral-700 pb-2">Analysis of Uploaded Data (<span className="font-mono text-sm">{selectedFile?.name}</span>)</h2>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-4">
                            {pendingData && <CrimeCategoryChart data={pendingData} title="Uploaded Crime Breakdown" />}
                            {pendingData && <MonthlyTrendChart data={pendingData} title="Uploaded Monthly Totals" />}
                        </div>
                    </div>
                    
                     <div className="mt-8 border-t border-neutral-700 pt-6 flex justify-end items-center space-x-4">
                        <button onClick={resetState} className="px-6 py-2 bg-neutral-600 text-neutral-100 font-semibold rounded-lg hover:bg-neutral-500">
                            Cancel
                        </button>
                        <button onClick={handleConfirmUpload} disabled={status === 'COMMITTING'} className="px-6 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 disabled:bg-neutral-500 flex items-center">
                            {status === 'COMMITTING' && <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>}
                            {status === 'COMMITTING' ? 'Confirming...' : 'Confirm & Publish Update'}
                        </button>
                    </div>
                </Card>
            </div>
        );
    }


    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-neutral-100">Predictions & Insights</h1>
            <Card>
                <h2 className="text-xl font-semibold mb-2">Retrain Prediction Model with Gemini</h2>
                <p className="text-sm text-neutral-400 mb-4">Upload a CSV file with historical crime data to update the model. The CSV must have headers: `region,month,Theft,Assault,Burglary,Homicide,Cybercrime`.</p>
                <div className="flex items-center space-x-4">
                    <label className="w-64 flex flex-col items-center px-4 py-6 bg-neutral-700 text-primary-400 rounded-lg shadow-md tracking-wide uppercase border border-dashed border-primary-500 cursor-pointer hover:bg-primary-600 hover:text-white hover:border-solid">
                        <Icon name="upload" className="w-8 h-8" />
                        <span className="mt-2 text-base leading-normal">{selectedFile ? selectedFile.name : 'Select a file'}</span>
                        <input type='file' accept=".csv" className="hidden" onChange={handleFileChange} />
                    </label>
                    <button onClick={handleTrainModel} disabled={!selectedFile || status === 'TRAINING'} className="px-6 py-3 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 disabled:bg-neutral-500 disabled:cursor-not-allowed flex items-center">
                        {status === 'TRAINING' && <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>}
                        {status === 'TRAINING' ? 'Training with AI...' : 'Upload & Train'}
                    </button>
                </div>
                {error && <p className="text-red-400 mt-4">{error}</p>}
            </Card>

            {currentPrediction && (
                 <Card>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-semibold">Current Prediction Dashboard</h2>
                        <div className="flex items-center gap-2">
                            <label htmlFor="region-select" className="text-sm font-medium">Region:</label>
                            <select id="region-select" value={selectedRegion} onChange={e => setSelectedRegion(e.target.value as Region)} disabled={user?.role !== 'city_admin'} className="p-2 border border-neutral-600 rounded-md bg-neutral-700 text-neutral-200 disabled:bg-neutral-800">
                                {user?.role === 'city_admin' && <option value={Region.Pune}>Pune (City)</option>}
                                {Object.values(Region).filter(r => r !== 'ALL' && r !== 'Pune').map(r => <option key={r} value={r}>{r}</option>)}
                            </select>
                        </div>
                    </div>
                     <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                       <div className="space-y-4">
                           <div className="p-4 bg-neutral-900 rounded-lg border border-neutral-700">
                                <p className="text-sm text-neutral-400">Next 30-Day Risk Level</p>
                                <Badge color={currentPrediction.risk_level === 'High' ? 'red' : currentPrediction.risk_level === 'Medium' ? 'yellow' : 'green'} className="text-xl px-4 py-1 mt-1">{currentPrediction.risk_level}</Badge>
                           </div>
                            <div className="p-4 bg-neutral-900 rounded-lg border border-neutral-700">
                                <p className="text-sm text-neutral-400">Predicted Crime Count</p>
                                <p className="text-3xl font-bold text-primary-400">{currentPrediction.predicted_count_range.join(' - ')}</p>
                           </div>
                           {currentPrediction.explanation && (
                            <div className="p-4 bg-neutral-900 rounded-lg border border-neutral-700">
                                <h4 className="font-semibold mb-2">Current Model Explanation (SHAP)</h4>
                                <p className="text-neutral-300 italic">"{currentPrediction.explanation.human_explanation}"</p>
                            </div>
                           )}
                       </div>
                       {currentPrediction.explanation && <ShapExplanationChart data={currentPrediction.explanation.feature_importance} />}
                    </div>
                </Card>
            )}
        </div>
    );
};
const AuditLogsPage: React.FC = () => {
    const { auditLogs } = useData();

    const renderMeta = (meta?: Record<string, any>) => {
        if (!meta) return 'N/A';
        if (meta.breakdown) {
            return `File: ${meta.file}, Records: ${meta.records_processed}, Breakdown: ${JSON.stringify(meta.breakdown)}`;
        }
        return JSON.stringify(meta);
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-neutral-100">Audit Logs</h1>
            <p className="text-sm text-neutral-400">All administrative actions are logged for accountability.</p>
            <Card>
                <div className="overflow-x-auto">
                     <table className="w-full text-sm text-left text-neutral-400">
                         <thead className="text-xs text-neutral-300 uppercase bg-neutral-700/50"><tr>
                             <th className="px-6 py-3">Timestamp</th><th className="px-6 py-3">Actor</th><th className="px-6 py-3">Action</th><th className="px-6 py-3">Region</th><th className="px-6 py-3">Details</th>
                         </tr></thead>
                         <tbody>
                            {[...auditLogs].sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).map(log => (
                                <tr key={log._id} className="bg-neutral-800 border-b border-neutral-700 hover:bg-neutral-700/50">
                                    <td className="px-6 py-4">{new Date(log.timestamp).toLocaleString()}</td>
                                    <td className="px-6 py-4 font-medium text-neutral-200">{log.actor}</td>
                                    <td className="px-6 py-4"><Badge color="blue">{log.action}</Badge></td>
                                    <td className="px-6 py-4">{log.region}</td>
                                    <td className="px-6 py-4 text-xs">{renderMeta(log.meta)}</td>
                                </tr>
                            ))}
                         </tbody>
                     </table>
                </div>
            </Card>
        </div>
    );
};
const SettingsPage: React.FC = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-neutral-100">Settings</h1>
            <Card className="max-w-md">
                <h2 className="text-xl font-semibold mb-4">User Profile</h2>
                <div className="space-y-2">
                    <p><strong>Username:</strong> {user?.username}</p>
                    <p><strong>Role:</strong> <span className="capitalize">{user?.role.replace('_', ' ')}</span></p>
                    <p><strong>Region:</strong> {user?.region}</p>
                </div>
                <button onClick={() => { logout(); navigate('/'); }} className="mt-6 w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700">Sign Out</button>
            </Card>
        </div>
    );
};

const PoliceDashboard: React.FC = () => {
  const [activePage, setActivePage] = useState('overview');
  const { user } = useAuth();

  const renderPage = () => {
    switch(activePage) {
        case 'overview': return <OverviewPage />;
        case 'alerts': return <AlertsManagerPage />;
        case 'records': return <CriminalRecordsPage />;
        case 'predictions': return <PredictionsPage />;
        case 'audit': return user?.role === 'city_admin' ? <AuditLogsPage /> : <p>Access Denied</p>;
        case 'settings': return <SettingsPage />;
        default: return <OverviewPage />;
    }
  };

  return (
    <PoliceLayout activePage={activePage} setActivePage={setActivePage}>
        {renderPage()}
    </PoliceLayout>
  );
};

export default PoliceDashboard;