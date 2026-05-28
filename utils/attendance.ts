
import { Attendance, AttendanceStatus } from '../types';
import { STATUS_WEIGHTS } from '../constants';

export const calculateAttendancePercentage = (records: Attendance[]): number => {
  if (records.length === 0) return 0;
  const totalScore = records.reduce((acc, record) => acc + (STATUS_WEIGHTS[record.status] || 0), 0);
  return (totalScore / records.length) * 100;
};

export const getStatusDistribution = (records: Attendance[]) => {
  const counts: Record<string, number> = {};
  records.forEach(r => {
    counts[r.status] = (counts[r.status] || 0) + 1;
  });
  return Object.entries(counts).map(([name, value]) => ({ name, value }));
};
