export enum UserRole {
  SHIFT_OFFICER = 'Shift Officer',
  OPERATIONS_IN_CHARGE = 'Operations In-Charge',
  LOCATION_IN_CHARGE = 'Location In-Charge',
  VIEWER = 'Viewer'
}

export enum ReportStatus {
  DRAFT = 'Draft',
  SUBMITTED = 'Submitted',
  REVIEWED = 'Reviewed',
  APPROVED = 'Approved'
}

export enum VesselStatus {
  SERVICE = 'Service',
  MAINTENANCE = 'Under Maintenance',
  HYDRO_TESTING = 'Under Hydrotesting'
}

export interface MFMReading {
  initial: number;
  final: number;
  calculated: number;
}

export interface CIDosing {
  initialReading: number;
  finalReading: number;
  consumptionLiters: number;
  consumptionMT: number;
  calculatedPPM: number;
}

export interface PumpingEntry {
  id: string;
  company: 'HPCL' | 'BPCL' | 'MUPL';
  entryDate: string;
  batchNumber: string;
  sourceBullet: string;
  source: string;
  destination: string;
  pltDetail: string;
  pumpStartTime: string;
  pumpEndTime: string;
  runningHours: string;
  readings: {
    source: MFMReading;
    uran: MFMReading;
    receipt: MFMReading;
  };
  ciDosing: CIDosing;
  variations: {
    mupl: number;
    ucspl: number;
  };
}

export interface CIStockManagement {
  openingStock: number;
  monthlyReceipt: number;
  dailyConsumptionAvg: number;
}

export interface VesselEntry {
  id: string;
  name: string;
  capacity: number;
  stock: number;
  status: VesselStatus;
}

export interface LocationStock {
  location: string;
  company: 'HPCL' | 'BPCL';
  vessels: VesselEntry[];
}

export interface StockEntry {
  location: string;
  currentStock: number;
  capacity: number;
  plan: number;
  offtake: number;
}

export interface ILPPlan {
  location: string;
  monthlyTarget: number;
  dailyTarget: number;
  aopMonthlyTarget?: number;
  aopDailyTarget?: number;
}

export interface ShutdownEntry {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  reason: string;
  category: 'Attributable' | 'Not Attributable';
  remark?: string;
  duration: string;
  lossMT: number;
}

export interface Batch {
  batchNumber: string;
  quantity: number;
  destination?: string;
  pumpingId?: string;
  company: 'HPCL' | 'BPCL' | 'MUPL';
}

export interface PipelineSegment {
  name: string;
  capacity: number;
  batches: Batch[];
  isSpur?: boolean;
}

export interface MonthlyLedgerEntry {
  day: number;
  routes: Record<string, number>; 
}

export interface DOROverrides {
  offtake: Record<string, string>;
  reasonDay: Record<string, string>;
  reasonMonth: Record<string, string>;
  remarks: Record<string, string>;
  qcIssues: string;
  slowDown: string;
  incident: string;
  auditRemarks: string;
}

export interface OpexEntry {
  id: string;
  serialNo: string;
  glCode: string;
  glDescription: string;
  allottedBudget: number;
  utilizedBudget: number;
  availableBudget: number;
}

export interface CapexEntry {
  id: string;
  serialNo: string;
  pnpCode: string;
  projectDetails: string;
  targetCompletion: string;
  approvedBudget: number;
  expenditure: number;
}

export interface RevenueMatrixEntry {
  month: string;
  total: number;
  crs: number;
  prs: number;
  srs: number;
  rrs: number;
}

export interface ThroughputMatrixEntry {
  month: string;
  aopTarget: number;
  ilpTarget: number;
}

export interface DORData {
  id: string;
  date: string;
  status: ReportStatus;
  shiftOfficer: string;
  pumping: PumpingEntry[];
  shutdowns: ShutdownEntry[];
  locationStocks: LocationStock[];
  stocks: StockEntry[];
  lineFill: PipelineSegment[];
  ilpPlans: ILPPlan[];
  ciStock: CIStockManagement;
  monthlyLedger: MonthlyLedgerEntry[];
  overrides: DOROverrides;
  opex: OpexEntry[];
  capex: CapexEntry[];
  // Analytics and Persistence Extensions
  secMonthly: Record<string, number>;
  secCumulativeMonthly: Record<string, number>;
  hseData: { uran: Record<string, number>; chakan: Record<string, number> };
  securityData: { uran: Record<string, number>; chakan: Record<string, number> };
  manualLedgerData: Record<string, any>;
  yearlyHistoricalData: Record<string, any>;
  revenueMatrix: RevenueMatrixEntry[];
  throughputMatrix: ThroughputMatrixEntry[];
}