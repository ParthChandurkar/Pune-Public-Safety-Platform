

import React, { createContext, useState, useCallback, useMemo } from 'react';
import { Alert, Comment, CriminalRecord, AuditLog, Region, CrimeCategory, CrimeData, AiPrediction, DataUpdateLog } from '../types';
import * as mockData from '../data/mockData';
import { getInitialPrediction } from '../services/aiService';

interface DataContextType {
  alerts: Alert[];
  comments: Comment[];
  criminalRecords: CriminalRecord[];
  auditLogs: AuditLog[];
  crimeData: CrimeData[];
  predictions: AiPrediction[];
  dataUpdateLogs: DataUpdateLog[];
  addComment: (comment: Omit<Comment, '_id' | 'createdAt' | 'flagged'>) => void;
  addAlert: (alert: Omit<Alert, '_id' | 'createdAt'>) => void;
  addCriminalRecord: (record: Omit<CriminalRecord, '_id' | 'createdAt'>) => void;
  addAuditLog: (log: Omit<AuditLog, '_id' | 'timestamp'>) => void;
  addDataUpdateLog: (log: Omit<DataUpdateLog, '_id' | 'timestamp'>) => void;
  updateCrimeData: (newData: CrimeData[]) => void;
  updatePrediction: (prediction: AiPrediction) => void;
}

export const DataContext = createContext<DataContextType | undefined>(undefined);

const FLAG_KEYWORDS = ['weapon', 'attack', 'knife', 'bomb', 'suspicious group'];

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [alerts, setAlerts] = useState<Alert[]>(mockData.alerts);
  const [comments, setComments] = useState<Comment[]>(mockData.comments);
  const [criminalRecords, setCriminalRecords] = useState<CriminalRecord[]>(mockData.criminalRecords);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(mockData.auditLogs);
  const [dataUpdateLogs, setDataUpdateLogs] = useState<DataUpdateLog[]>(mockData.dataUpdateLogs);
  const [crimeData, setCrimeData] = useState<CrimeData[]>(mockData.crimeData);
  const [predictions, setPredictions] = useState<AiPrediction[]>(() => {
    const initialPredictions: AiPrediction[] = [];
    const regions = [Region.Pune, Region.Katraj, Region.Hadapsar, Region.Alandi];
    for (const region of regions) {
        initialPredictions.push(getInitialPrediction(region, mockData.crimeData));
    }
    return initialPredictions;
  });


  const addComment = useCallback((comment: Omit<Comment, '_id' | 'createdAt' | 'flagged'>) => {
    const newComment: Comment = {
      ...comment,
      _id: `comment${Date.now()}`,
      createdAt: new Date().toISOString(),
      flagged: FLAG_KEYWORDS.some(keyword => comment.text.toLowerCase().includes(keyword)),
    };
    setComments(prev => [newComment, ...prev]);
  }, []);

  const addAlert = useCallback((alert: Omit<Alert, '_id' | 'createdAt'>) => {
    const newAlert: Alert = {
      ...alert,
      _id: `alert${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setAlerts(prev => [newAlert, ...prev]);
  }, []);

  const addCriminalRecord = useCallback((record: Omit<CriminalRecord, '_id' | 'createdAt'>) => {
    const newRecord: CriminalRecord = {
      ...record,
      _id: `record${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setCriminalRecords(prev => [newRecord, ...prev]);
  }, []);
  
  const addAuditLog = useCallback((log: Omit<AuditLog, '_id' | 'timestamp'>) => {
    const newLog: AuditLog = {
      ...log,
      _id: `log${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    setAuditLogs(prev => [newLog, ...prev]);
  }, []);
  
  const addDataUpdateLog = useCallback((log: Omit<DataUpdateLog, '_id' | 'timestamp'>) => {
    const newLog: DataUpdateLog = {
      ...log,
      _id: `log${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    setDataUpdateLogs(prev => [newLog, ...prev]);
  }, []);

  const updateCrimeData = useCallback((newData: CrimeData[]) => {
    setCrimeData(prevData => {
      const dataMap = new Map<string, CrimeData>();
      prevData.forEach(d => dataMap.set(`${d.region}-${d.month}`, d));
      newData.forEach(d => dataMap.set(`${d.region}-${d.month}`, d));
      return Array.from(dataMap.values()).sort((a,b) => a.month.localeCompare(b.month));
    });
  }, []);

  const updatePrediction = useCallback((newPrediction: AiPrediction) => {
    setPredictions(prev => prev.map(p => p.region === newPrediction.region ? newPrediction : p));
  }, []);


  const value = useMemo(() => ({
    alerts,
    comments,
    criminalRecords,
    auditLogs,
    crimeData,
    predictions,
    dataUpdateLogs,
    addComment,
    addAlert,
    addCriminalRecord,
    addAuditLog,
    addDataUpdateLog,
    updateCrimeData,
    updatePrediction,
  }), [alerts, comments, criminalRecords, auditLogs, crimeData, predictions, dataUpdateLogs, addComment, addAlert, addCriminalRecord, addAuditLog, addDataUpdateLog, updateCrimeData, updatePrediction]);

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};