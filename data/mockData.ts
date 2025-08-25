import { User, Alert, Comment, CriminalRecord, CrimeData, AuditLog, DataUpdateLog, Role, Region, Priority, CrimeCategory } from '../types';

export const users: User[] = [
  { _id: 'user0', username: 'parth@gmail', password: '1234', role: Role.Public, region: Region.ALL },
  { _id: 'user1', username: 'pune_admin', password: '12345', role: Role.CityAdmin, region: Region.ALL },
  { _id: 'user2', username: 'katraj_admin', password: '12345', role: Role.RegionAdmin, region: Region.Katraj },
  { _id: 'user3', username: 'hadapsar_admin', password: '12345', role: Role.RegionAdmin, region: Region.Hadapsar },
  { _id: 'user4', username: 'alandi_admin', password: '12345', role: Role.RegionAdmin, region: Region.Alandi },
];

const now = new Date();
const generateTimestamp = (hoursAgo: number) => new Date(now.getTime() - hoursAgo * 60 * 60 * 1000).toISOString();


export const alerts: Alert[] = [
  { _id: 'alert1', title: 'Traffic Advisory: Palkhi Procession', message: 'Major traffic diversions on Fergusson College Road and JM Road from 2 PM onwards due to the annual Palkhi procession. Avoid central areas.', region: Region.ALL, priority: Priority.High, createdBy: 'pune_admin', createdAt: generateTimestamp(49), expiry: '2025-07-06T23:59:59Z' },
  { _id: 'alert2', title: 'Series of Chain-Snatching Incidents', message: 'Multiple chain-snatching incidents reported near Katraj Dairy between 7 PM and 9 PM. Residents are advised to be cautious.', region: Region.Katraj, priority: Priority.High, createdBy: 'katraj_admin', createdAt: generateTimestamp(24 * 2 + 6), expiry: '2025-09-10T23:59:59Z' },
  { _id: 'alert3', title: 'Increased Patrols in Magarpatta City', message: 'In response to vehicle break-in reports, police patrols will be increased in and around Magarpatta City during nighttime hours.', region: Region.Hadapsar, priority: Priority.Medium, createdBy: 'hadapsar_admin', createdAt: generateTimestamp(24 + 13), expiry: '2025-09-15T23:59:59Z' },
  { _id: 'alert4', title: 'Advisory for Alandi Temple Devotees', message: 'High footfall expected during the upcoming Ekadashi. Beware of pickpockets and fraudulent holy men in the temple vicinity.', region: Region.Alandi, priority: Priority.Medium, createdBy: 'alandi_admin', createdAt: generateTimestamp(24*5 + 10), expiry: '2025-09-25T23:59:59Z' },
];

export const comments: Comment[] = [
  { _id: 'comment1', region: Region.Katraj, name: 'Priya', text: 'Saw a suspicious group with a weapon late at night near the market.', flagged: true, createdAt: generateTimestamp(1) },
  { _id: 'comment2', region: Region.Hadapsar, name: 'Ramesh', text: 'Police patrolling has increased recently, feels much safer now.', flagged: false, createdAt: generateTimestamp(2) },
  { _id: 'comment3', region: Region.Pune, name: 'Anonymous', text: 'Street lights on MG Road are not working.', flagged: false, createdAt: generateTimestamp(27)},
  { _id: 'comment4', region: Region.Alandi, name: 'Sunita', text: 'There was a minor attack near the bridge, someone should look into it.', flagged: true, createdAt: generateTimestamp(24) },
];

export const criminalRecords: CriminalRecord[] = [
  { _id: 'record1', name: 'Rohan Kale', age: 32, crime_type: CrimeCategory.Burglary, date_of_crime: '2025-07-11', location: Region.Katraj, arrested_status: 'Yes', released_status: 'No', notes: 'Suspect in a series of residential break-ins in the Ambegaon area. Apprehended with tools and stolen electronics.', source_file: 'case_file_789.pdf', createdBy: 'katraj_admin', createdAt: generateTimestamp(24*6 + 13) },
  { _id: 'record2', name: 'Vicky Gaikwad', age: 28, crime_type: CrimeCategory.Theft, date_of_crime: '2025-06-03', location: Region.Alandi, arrested_status: 'Yes', released_status: 'Yes', notes: 'Known associate of a two-wheeler theft gang. Arrested during a raid, released on bail pending trial.', source_file: 'FIR_Alandi_302.docx', createdBy: 'alandi_admin', createdAt: generateTimestamp(24*5 + 13) },
  { _id: 'record3', name: 'Anjali Verma', age: 24, crime_type: CrimeCategory.Cybercrime, date_of_crime: '2025-08-01', location: Region.Hadapsar, arrested_status: 'Yes', released_status: 'No', notes: 'Key individual in an online job-fraud racket targeting IT professionals. Operated through fake social media profiles.', source_file: 'cyber_cell_report_45.csv', createdBy: 'hadapsar_admin', createdAt: generateTimestamp(24*4 + 10) },
  { _id: 'record4', name: 'Unknown Male', age: 45, crime_type: CrimeCategory.Assault, date_of_crime: '2025-05-20', location: 'Pune', arrested_status: 'No', released_status: 'No', notes: 'Wanted in connection with a road rage incident on Karve Road. CCTV footage under review. Suspect is currently absconding.', source_file: 'CCTV_report_112.pdf', createdBy: 'pune_admin', createdAt: generateTimestamp(24*3 + 15) },
];

const regionBases: Record<Region, Record<CrimeCategory, number>> = {
    [Region.Pune]: { [CrimeCategory.Theft]: 180, [CrimeCategory.Assault]: 90, [CrimeCategory.Burglary]: 60, [CrimeCategory.Homicide]: 4, [CrimeCategory.Cybercrime]: 70 },
    [Region.Katraj]: { [CrimeCategory.Theft]: 45, [CrimeCategory.Assault]: 25, [CrimeCategory.Burglary]: 20, [CrimeCategory.Homicide]: 1, [CrimeCategory.Cybercrime]: 10 },
    [Region.Hadapsar]: { [CrimeCategory.Theft]: 60, [CrimeCategory.Assault]: 30, [CrimeCategory.Burglary]: 20, [CrimeCategory.Homicide]: 1, [CrimeCategory.Cybercrime]: 35 }, // Higher cybercrime
    [Region.Alandi]: { [CrimeCategory.Theft]: 25, [CrimeCategory.Assault]: 10, [CrimeCategory.Burglary]: 8, [CrimeCategory.Homicide]: 0, [CrimeCategory.Cybercrime]: 5 },
    [Region.ALL]: {} as any // Not used for generation
};

const generateRealisticMonthlyData = (region: Region) => {
  const data: CrimeData[] = [];
  const base = regionBases[region];
  if (!base) return [];

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  for (let i = 11; i >= 0; i--) {
    const monthDate = new Date(currentYear, currentMonth - i, 1);
    const monthStr = `${monthDate.getFullYear()}-${(monthDate.getMonth() + 1).toString().padStart(2, '0')}`;
    
    // Seasonal effect for theft (peaks in festival/summer months)
    const seasonalFactor = [3, 4, 5, 9, 10].includes(monthDate.getMonth() + 1) ? 1.15 : 0.9;
    
    const counts = {
        [CrimeCategory.Theft]: Math.floor(base.Theft * seasonalFactor * (1 + (Math.random() - 0.4) * 0.2)),
        [CrimeCategory.Assault]: Math.floor(base.Assault * (1 + (Math.random() - 0.5) * 0.25)),
        [CrimeCategory.Burglary]: Math.floor(base.Burglary * (1 + (Math.random() - 0.6) * 0.3)),
        [CrimeCategory.Homicide]: Math.max(0, Math.floor(base.Homicide + (Math.random() < 0.2 ? (Math.random() > 0.5 ? 1 : -1) : 0))),
        // Cybercrime has a steady upward trend
        [CrimeCategory.Cybercrime]: Math.floor(base.Cybercrime * (1 + (12 - i) * 0.03) * (1 + (Math.random() - 0.3) * 0.2)),
    };

    data.push({
      _id: `${region}-month-${11-i}`,
      region,
      month: monthStr,
      category_counts: counts,
      latLngIntensity: [
        { lat: 18.5203, lng: 73.8567, intensity: Math.random() },
        { lat: 18.508, lng: 73.85, intensity: Math.random() },
        { lat: 18.45, lng: 73.86, intensity: Math.random() },
      ],
    });
  }
  return data;
};


export const crimeData: CrimeData[] = [
  ...generateRealisticMonthlyData(Region.Pune),
  ...generateRealisticMonthlyData(Region.Katraj),
  ...generateRealisticMonthlyData(Region.Hadapsar),
  ...generateRealisticMonthlyData(Region.Alandi),
];

export const auditLogs: AuditLog[] = [
  { _id: 'log1', actor: 'katraj_admin', action: 'login_success', region: Region.Katraj, timestamp: generateTimestamp(14) },
  { _id: 'log2', actor: 'pune_admin', action: 'create_alert', region: Region.ALL, entityId: 'alert1', timestamp: generateTimestamp(13.9) , meta: { title: 'Traffic Advisory: Palkhi Procession', priority: 'High' } },
  { _id: 'log3', actor: 'hadapsar_admin', action: 'upload_crime_data', region: Region.Hadapsar, timestamp: generateTimestamp(13.75), meta: { file: 'records_aug_hadapsar.csv', records: 125, breakdown: {'Theft': 50, 'Cybercrime': 45, 'Assault': 20, 'Burglary': 10} } },
  { _id: 'log4', actor: 'anonymous', action: 'failed_login_attempt', region: Region.ALL, timestamp: generateTimestamp(13.74) , meta: { username_attempt: 'admin' } },
  { _id: 'log5', actor: 'katraj_admin', action: 'view_report', region: Region.Katraj, timestamp: generateTimestamp(10), meta: { report_name: 'Monthly Crime Summary' } },
  { _id: 'log6', actor: 'alandi_admin', action: 'create_record', region: Region.Alandi, timestamp: generateTimestamp(8.75), meta: { name: 'Vicky Gaikwad' } },
  { _id: 'log7', actor: 'katraj_admin', action: 'logout', region: Region.Katraj, timestamp: generateTimestamp(8), meta: {} },
];

export const dataUpdateLogs: DataUpdateLog[] = [
    { _id: 'dup1', region: Region.Hadapsar, timestamp: generateTimestamp(13.75), records_updated: 3, updated_by: 'hadapsar_admin' },
    { _id: 'dup2', region: Region.Pune, timestamp: generateTimestamp(38), records_updated: 12, updated_by: 'pune_admin' },
];