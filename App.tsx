import React, { useState, useMemo, useEffect } from 'react';
import { UserRole, ReportStatus, DORData, PipelineSegment, Batch, StockEntry, MonthlyLedgerEntry, VesselStatus, ILPPlan, DOROverrides, OpexEntry, CapexEntry, RevenueMatrixEntry, ThroughputMatrixEntry, PumpingEntry, ShutdownEntry, LocationStock } from './types';
import Layout from './components/Layout';
import MonthlyLedger from './components/MonthlyLedger';
import { PumpingForm, StockEntryForm } from './components/DataEntryForms';
import BatchTracking from './components/BatchTracking';
import CIDosingModule from './components/CIDosingModule';
import InfographicDashboard from './components/InfographicDashboard';
import OpexManagement from './components/OpexManagement';
import CapexManagement from './components/CapexManagement';
import LandingPage from './components/LandingPage';
import Home from './components/Home';
import { RECEIPT_LOCATIONS, INITIAL_STORAGE_CONFIG, IMS_INFO, AOP_TARGETS } from './constants';

// Firebase Imports
import { initializeApp } from "firebase/app";
import { getFirestore, doc, onSnapshot, setDoc, updateDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  projectId: process.env.FIREBASE_PROJECT_ID,
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const VIEW_STORAGE_KEY = 'ucspl_view_mode';
const TAB_STORAGE_KEY = 'ucspl_active_tab';

const INITIAL_ILP: ILPPlan[] = RECEIPT_LOCATIONS.map(loc => {
  const annual = AOP_TARGETS[loc] || 350000;
  return {
    location: loc,
    monthlyTarget: 35100, 
    dailyTarget: 35100 / (new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate()),
    aopMonthlyTarget: annual / 12,
    aopDailyTarget: annual / 365
  };
});

const INITIAL_OVERRIDES: DOROverrides = {
  offtake: { 'Chakan': '0.743', 'Shikrapur': '0.743', 'Patalganga': '0.743', 'Rasayani': '0.743' },
  reasonDay: { 'Chakan': 'NA', 'Patalganga': 'NA', 'Shikrapur': 'NA', 'Rasayani': 'NA' },
  reasonMonth: { 'Chakan': 'NA', 'Patalganga': 'NA', 'Shikrapur': 'NA', 'Rasayani': 'NA' },
  remarks: { 'Chakan': '', 'Patalganga': '', 'Shikrapur': '', 'Rasayani': '' },
  qcIssues: 'NIL',
  slowDown: 'NA',
  incident: 'NIL',
  auditRemarks: 'NIL'
};

const INITIAL_DATA: DORData = {
  id: 'PRO-' + new Date().toISOString().split('T')[0],
  date: new Date().toISOString().split('T')[0], 
  status: ReportStatus.DRAFT,
  shiftOfficer: 'Rahul Sharma',
  pumping: [],
  shutdowns: [],
  locationStocks: INITIAL_STORAGE_CONFIG,
  stocks: [], 
  lineFill: [],
  ilpPlans: INITIAL_ILP,
  ciStock: {
    openingStock: 2500,
    monthlyReceipt: 1200,
    dailyConsumptionAvg: 70
  },
  monthlyLedger: [],
  overrides: INITIAL_OVERRIDES,
  opex: [],
  capex: [],
  revenueMatrix: [
    { month: 'Apr-25', total: 11.23, crs: 3.17, srs: 5.02, prs: 1.99, rrs: 1.05 },
    { month: 'May-25', total: 11.63, crs: 3.39, srs: 4.78, prs: 2.09, rrs: 1.37 },
    { month: 'Jun-25', total: 11.91, crs: 3.64, srs: 4.99, prs: 2.10, rrs: 1.18 },
    { month: 'Jul-25', total: 12.96, crs: 3.86, srs: 5.28, prs: 2.38, rrs: 1.43 },
    { month: 'Aug-25', total: 13.49, crs: 4.07, srs: 5.46, prs: 2.39, rrs: 1.57 },
    { month: 'Sep-25', total: 13.07, crs: 3.44, srs: 5.54, prs: 2.56, rrs: 1.52 },
    { month: 'Oct-25', total: 14.13, crs: 3.78, srs: 6.34, prs: 2.50, rrs: 1.51 },
    { month: 'Nov-25', total: 13.45, crs: 3.60, srs: 6.09, prs: 2.27, rrs: 1.49 },
    { month: 'Dec-25', total: 14.11, crs: 3.66, srs: 6.52, prs: 2.42, rrs: 1.51 },
    { month: 'Jan-26', total: 0, crs: 0, srs: 0, prs: 0, rrs: 0 },
    { month: 'Feb-26', total: 0, crs: 0, srs: 0, prs: 0, rrs: 0 },
    { month: 'Mar-26', total: 0, crs: 0, srs: 0, prs: 0, rrs: 0 }
  ],
  throughputMatrix: [
    { month: 'Apr-25', aopTarget: 90.83, ilpTarget: 87.91 },
    { month: 'May-25', aopTarget: 90.83, ilpTarget: 100.50 },
    { month: 'Jun-25', aopTarget: 90.83, ilpTarget: 106.43 },
    { month: 'Jul-25', aopTarget: 90.83, ilpTarget: 110.79 },
    { month: 'Aug-25', aopTarget: 90.83, ilpTarget: 103.01 },
    { month: 'Sep-25', aopTarget: 90.83, ilpTarget: 102.00 },
    { month: 'Oct-25', aopTarget: 102.50, ilpTarget: 102.80 },
    { month: 'Nov-25', aopTarget: 102.50, ilpTarget: 102.00 },
    { month: 'Dec-25', aopTarget: 102.50, ilpTarget: 103.55 },
    { month: 'Jan-26', aopTarget: 102.50, ilpTarget: 0 },
    { month: 'Feb-26', aopTarget: 102.50, ilpTarget: 0 },
    { month: 'Mar-26', aopTarget: 102.50, ilpTarget: 0 }
  ],
  secMonthly: {
    'April': 0.0521, 'May': 0.0502, 'June': 0.0458, 'July': 0.0482, 'August': 0.0482,
    'September': 0.0502, 'October': 0.0477, 'November': 0.0448, 'December': 0.0460,
    'January': 0, 'February': 0, 'March': 0
  },
  secCumulativeMonthly: {
    'April': 0.0521, 'May': 0.0511, 'June': 0.0493, 'July': 0.0490, 'August': 0.0488,
    'September': 0.0491, 'October': 0.0489, 'November': 0.0484, 'December': 0.0481,
    'January': 0, 'February': 0, 'March': 0
  },
  hseData: {
    uran: { q1: 99.8, q2: 99.9, q3: 100.0, q4: 0 },
    chakan: { q1: 98.1, q2: 99.2, q3: 99.2, q4: 0 }
  },
  securityData: {
    uran: {
      April: 100.0, May: 100.0, June: 98.8, July: 100.0, August: 100.0, 
      September: 100.0, October: 100.0, November: 100.0, December: 100.0,
      January: 0, February: 0, March: 0
    },
    chakan: {
      April: 100.0, May: 99.0, June: 100.0, July: 100.0, August: 100.0, 
      September: 100.0, October: 100.0, November: 100.0, December: 100.0,
      January: 0, February: 0, March: 0
    }
  },
  manualLedgerData: Object.fromEntries([3, 4, 5, 6, 7, 8, 9, 10, 11].map(m => [
    `${m}-2025`,
    {
      'HPC CHAKAN': { 'HPCL': { '1': 10.283 + (m * 2), '2': 11.944, '3': 1.590 } },
      'BPC SHIKRAPUR': { 'BPCL': { '1': 12.058 + (m * 1.5), '2': 13.372, '3': 5.165 } },
      'HPC PATALGANGA': { 'HPCL': { '1': 8.948 + (m * 0.8), '2': 6.325, '3': 4.795 } },
      'BPC RASAYANI': { 'BPCL': { '1': 5.065 + (m * 0.4), '2': 4.406, '3': 2.318 } }
    }
  ])),
  yearlyHistoricalData: {}
};

const App: React.FC = () => {
  const [viewMode, setViewMode] = useState<'home' | 'landing' | 'app'>(() => {
    return (localStorage.getItem(VIEW_STORAGE_KEY) as any) || 'home';
  });
  const [activeRole, setActiveRole] = useState<UserRole>(UserRole.SHIFT_OFFICER);
  const [activeTab, setActiveTab] = useState<string>(() => {
    return localStorage.getItem(TAB_STORAGE_KEY) || 'dashboard';
  });
  
  const [dorData, setDorData] = useState<DORData>(INITIAL_DATA);
  const [globalConfig, setGlobalConfig] = useState<Partial<DORData>>({});

  // Synchronize Global Configuration (Shared between dates)
  useEffect(() => {
    const configRef = doc(db, "master", "config");
    const unsubscribe = onSnapshot(configRef, (snap) => {
      if (snap.exists()) {
        const cloudData = snap.data() as Partial<DORData>;
        setGlobalConfig(cloudData);
      } else {
        // Use INITIAL_DATA as the base if DB is empty
        const initialGlobal = {
          manualLedgerData: INITIAL_DATA.manualLedgerData,
          revenueMatrix: INITIAL_DATA.revenueMatrix,
          throughputMatrix: INITIAL_DATA.throughputMatrix,
          secMonthly: INITIAL_DATA.secMonthly,
          secCumulativeMonthly: INITIAL_DATA.secCumulativeMonthly,
          hseData: INITIAL_DATA.hseData,
          securityData: INITIAL_DATA.securityData,
          opex: [],
          capex: []
        };
        setDoc(configRef, initialGlobal);
        setGlobalConfig(initialGlobal);
      }
    });
    return () => unsubscribe();
  }, []);

  // Synchronize Daily Report
  useEffect(() => {
    const reportDate = dorData.date;
    const docRef = doc(db, "dor_data", reportDate);

    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        setDorData(prev => ({ ...prev, ...(docSnap.data() as DORData) }));
      } else {
        const newData = { ...INITIAL_DATA, date: reportDate, id: 'PRO-' + reportDate };
        setDoc(docRef, newData);
        setDorData(newData);
      }
    });

    return () => unsubscribe();
  }, [dorData.date]);

  // Merge daily reports with global ledger state - Strictly utilizing day-wise values
  const mergedData = useMemo(() => ({
    ...dorData,
    ...globalConfig,
    manualLedgerData: globalConfig.manualLedgerData || INITIAL_DATA.manualLedgerData
  }), [dorData, globalConfig]);

  useEffect(() => {
    localStorage.setItem(TAB_STORAGE_KEY, activeTab);
  }, [activeTab]);

  useEffect(() => {
    localStorage.setItem(VIEW_STORAGE_KEY, viewMode);
  }, [viewMode]);

  const syncToCloud = async (updatedData: Partial<DORData>) => {
    const docRef = doc(db, "dor_data", dorData.date);
    await updateDoc(docRef, updatedData);
  };

  const syncGlobal = async (updatedData: Partial<DORData>) => {
    const configRef = doc(db, "master", "config");
    await updateDoc(configRef, updatedData);
  };

  const handleStatusUpdate = (status: ReportStatus) => syncToCloud({ status });
  const handleOverrideUpdate = (newOverrides: Partial<DOROverrides>) => syncToCloud({ overrides: { ...dorData.overrides, ...newOverrides } });
  
  const handlePumpingAdd = (entry: PumpingEntry) => syncToCloud({ pumping: [...dorData.pumping, entry] });
  const handlePumpingDelete = (id: string) => syncToCloud({ pumping: dorData.pumping.filter(p => p.id !== id) });

  const handleShutdownAdd = (entry: ShutdownEntry) => syncToCloud({ shutdowns: [...dorData.shutdowns, entry] });
  const handleShutdownDelete = (id: string) => syncToCloud({ shutdowns: dorData.shutdowns.filter(s => s.id !== id) });
  const handleUpdateShutdowns = (newShutdowns: ShutdownEntry[]) => syncToCloud({ shutdowns: newShutdowns });

  const handleStockUpdate = (ls: LocationStock[]) => syncToCloud({ locationStocks: ls });

  const handleOpexAdd = (entry: OpexEntry) => syncGlobal({ opex: [...(globalConfig.opex || []), entry] });
  const handleOpexDelete = (id: string) => syncGlobal({ opex: (globalConfig.opex || []).filter(o => o.id !== id) });
  const handleBulkOpexAdd = (newEntries: OpexEntry[]) => syncGlobal({ opex: [...(globalConfig.opex || []), ...newEntries] });
  
  const handleCapexAdd = (entry: CapexEntry) => syncGlobal({ capex: [...(globalConfig.capex || []), entry] });
  const handleCapexDelete = (id: string) => syncGlobal({ capex: (globalConfig.capex || []).filter(c => c.id !== id) });
  const handleBulkCapexAdd = (newEntries: CapexEntry[]) => syncGlobal({ capex: [...(globalConfig.capex || []), ...newEntries] });

  const handleUpdateSecMonthly = (newSec: Record<string, number>) => syncGlobal({ secMonthly: newSec });
  const handleUpdateSecCumulativeMonthly = (newSec: Record<string, number>) => syncGlobal({ secCumulativeMonthly: newSec });
  const handleUpdateHseData = (newHse: any) => syncGlobal({ hseData: newHse });
  const handleUpdateSecurityData = (newSec: any) => syncGlobal({ securityData: newSec });
  const handleUpdateManualLedger = (newData: any) => syncGlobal({ manualLedgerData: newData });
  const handleUpdateRevenueMatrix = (newMatrix: RevenueMatrixEntry[]) => syncGlobal({ revenueMatrix: newMatrix });
  const handleUpdateThroughputMatrix = (newMatrix: ThroughputMatrixEntry[]) => syncGlobal({ throughputMatrix: newMatrix });
  const handleILPUpdate = (plans: ILPPlan[]) => syncToCloud({ ilpPlans: plans });

  const lineFill = useMemo(() => {
    const JUNCTIONS: Record<string, number> = { uran: 737, patalganga: 1936, rasayani: 1936, chakan: 5697, shikrapur: 7355 };
    const SPUR_CAPS: Record<string, number> = { patalganga: 42, rasayani: 88, chakan: 224 };
    const TRUNK_CAPACITY = 7355;
    const URAN_KM = 737;
    let trunk: Batch[] = [{ batchNumber: 'INITIAL-LINEFILL', company: 'HPCL', quantity: TRUNK_CAPACITY }]; 
    let spurs: Record<string, Batch[]> = { 'patalganga': [], 'rasayani': [], 'chakan': [] };
    const sortedEntries = [...dorData.pumping].sort((a, b) => a.id.localeCompare(b.id));

    sortedEntries.forEach(entry => {
      const Q = entry.readings.source.calculated;
      const dest = entry.destination.toLowerCase();
      const junctionJ = JUNCTIONS[dest] || TRUNK_CAPACITY;
      const injectionKM = entry.source.toUpperCase().includes('URAN') ? URAN_KM : 0;
      const spurKey = Object.keys(SPUR_CAPS).find(k => dest.includes(k));

      let unaffectedUpstream: Batch[] = [];
      let affectedPart: Batch[] = [];
      let currentVol = 0;
      trunk.forEach(b => {
        if (currentVol + b.quantity <= injectionKM) {
          unaffectedUpstream.push(b);
          currentVol += b.quantity;
        } else if (currentVol < injectionKM) {
          const fitUp = injectionKM - currentVol;
          const fitDown = b.quantity - fitUp;
          unaffectedUpstream.push({ ...b, quantity: fitUp });
          affectedPart.push({ ...b, quantity: fitDown });
          currentVol += b.quantity;
        } else {
          affectedPart.push(b);
          currentVol += b.quantity;
        }
      });

      let batchesToJunction: Batch[] = [];
      let batchesAfterJunction: Batch[] = [];
      let trunkVolFromInjection = injectionKM;
      affectedPart.forEach(b => {
        if (trunkVolFromInjection < junctionJ) {
          const availableToJ = junctionJ - trunkVolFromInjection;
          const fitsToJ = Math.min(b.quantity, availableToJ);
          const fitsAfterJ = b.quantity - fitsToJ;
          if (fitsToJ > 0) batchesToJunction.push({ ...b, quantity: fitsToJ });
          if (fitsAfterJ > 0) batchesAfterJunction.push({ ...b, quantity: fitsAfterJ });
          trunkVolFromInjection += b.quantity;
        } else {
          batchesAfterJunction.push(b);
        }
      });

      let diverted: Batch[] = [];
      let newSection: Batch[] = [];
      let sectionCapacity = junctionJ - injectionKM;
      const newBatchQuantityInTrunk = Math.min(Q, sectionCapacity);
      const newBatchOverflow = Q - newBatchQuantityInTrunk;
      newSection.push({ batchNumber: entry.batchNumber, company: entry.company, quantity: newBatchQuantityInTrunk });
      if (newBatchOverflow > 0) diverted.push({ batchNumber: entry.batchNumber, company: entry.company, quantity: newBatchOverflow });

      let currentSectionTotal = newBatchQuantityInTrunk;
      batchesToJunction.forEach(b => {
        if (currentSectionTotal < sectionCapacity) {
          const spaceRemaining = sectionCapacity - currentSectionTotal;
          const staysInTrunk = Math.min(b.quantity, spaceRemaining);
          const entersDestination = b.quantity - staysInTrunk;
          if (staysInTrunk > 0) newSection.push({ ...b, quantity: staysInTrunk });
          if (entersDestination > 0) diverted.push({ ...b, quantity: entersDestination });
          currentSectionTotal += staysInTrunk;
        } else {
          diverted.push(b);
        }
      });

      trunk = [...unaffectedUpstream, ...newSection, ...batchesAfterJunction];
      if (spurKey && diverted.length > 0) {
        [...diverted].reverse().forEach(d => spurs[spurKey!].unshift(d));
        let spurTotal = 0;
        spurs[spurKey] = spurs[spurKey].filter(b => {
          spurTotal += b.quantity;
          return (spurTotal - b.quantity) < SPUR_CAPS[spurKey!];
        }).map((b, i, arr) => {
          let prevTotal = arr.slice(0, i).reduce((sum, x) => sum + x.quantity, 0);
          return { ...b, quantity: Math.min(b.quantity, SPUR_CAPS[spurKey!] - prevTotal) };
        });
      }
    });

    const segments: PipelineSegment[] = [
      { name: 'MUPL (Mahul → Uran)', capacity: 737, batches: [] },
      { name: 'URAN → SV4', capacity: 1936 - 737, batches: [] },
      { name: 'SV4 → SV11', capacity: 5697 - 1936, batches: [] },
      { name: 'SV11 → Shikrapur', capacity: 7355 - 5697, batches: [] }
    ];

    let offset = 0;
    trunk.forEach(b => {
      segments.forEach((seg, idx) => {
        const segDef = [{ s: 0, e: 737 }, { s: 737, e: 1936 }, { s: 1936, e: 5697 }, { s: 5697, e: 7355 }][idx];
        const oStart = Math.max(offset, segDef.s);
        const oEnd = Math.min(offset + b.quantity, segDef.e);
        if (oEnd > oStart) seg.batches.push({ ...b, quantity: oEnd - oStart });
      });
      offset += b.quantity;
    });

    Object.entries(spurs).forEach(([key, batches]) => {
      const nameMap: Record<string, string> = { patalganga: 'SV4 → Patalganga', rasayani: 'SV4 → Rasayani', chakan: 'SV11 → Chakan' };
      segments.push({ name: nameMap[key], capacity: SPUR_CAPS[key], batches, isSpur: true });
    });
    return segments;
  }, [dorData.pumping]);

  if (viewMode === 'home') return <Home onEnterPro={() => setViewMode('landing')} />;
  if (viewMode === 'landing') return <LandingPage onEnter={() => setViewMode('app')} onBack={() => setViewMode('home')} />;

  return (
    <Layout 
      activeRole={activeRole} 
      setActiveRole={setActiveRole} 
      activeTab={activeTab} 
      setActiveTab={setActiveTab}
      onLogout={() => { setViewMode('home'); localStorage.clear(); window.location.reload(); }}
      onGoHome={() => setViewMode('home')}
      onGoBack={() => setViewMode('landing')}
    >
      {activeTab === 'dashboard' && (
        <InfographicDashboard 
          data={mergedData} 
          onDateChange={(newDate) => setDorData(prev => ({ ...prev, date: newDate }))}
          onNavigateToTab={setActiveTab}
          updateSecMonthly={handleUpdateSecMonthly}
          updateSecCumulativeMonthly={handleUpdateSecCumulativeMonthly}
          updateHseData={handleUpdateHseData}
          updateSecurityData={handleUpdateSecurityData}
          updateRevenueMatrix={handleUpdateRevenueMatrix}
          updateThroughputMatrix={handleUpdateThroughputMatrix}
          updateShutdowns={handleUpdateShutdowns}
        />
      )}
      {activeTab === 'ledger' && (
        <MonthlyLedger 
          data={mergedData} 
          onUpdateManualLedger={handleUpdateManualLedger}
        />
      )}
      {activeTab === 'pumping' && (
        <PumpingForm 
          entries={dorData.pumping} 
          onAdd={handlePumpingAdd}
          onDelete={handlePumpingDelete}
        />
      )}
      {activeTab === 'batch' && <BatchTracking segments={lineFill} />}
      {activeTab === 'ci' && (
        <CIDosingModule 
          data={mergedData} 
          updateCIStock={(s) => syncToCloud({ ciStock: s })}
        />
      )}
      {activeTab === 'stock' && (
        <StockEntryForm 
          locationStocks={dorData.locationStocks} 
          onUpdate={handleStockUpdate}
        />
      )}
      {activeTab === 'opex' && (
        <OpexManagement 
          entries={mergedData.opex || []} 
          onAdd={handleOpexAdd}
          onDelete={handleOpexDelete}
          onBulkAdd={handleBulkOpexAdd}
        />
      )}
      {activeTab === 'capex' && (
        <CapexManagement 
          entries={mergedData.capex || []} 
          onAdd={handleCapexAdd}
          onDelete={handleCapexDelete}
          onBulkAdd={handleBulkCapexAdd}
        />
      )}
    </Layout>
  );
};

export default App;