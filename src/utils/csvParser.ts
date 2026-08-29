import { Transaction } from '../types';

export function parseThaiDate(rawDate: string): { displayDate: string; isoDate: string } {
  if (!rawDate) return { displayDate: '', isoDate: '2026-01-01' };
  
  const clean = rawDate.trim();
  // Handle cases like "14/11/2568", "1/12/2568", or typos like "25/52569"
  let day = 1;
  let month = 1;
  let yearBE = 2568;

  if (clean.includes('/')) {
    const parts = clean.split('/');
    if (parts.length === 3) {
      day = parseInt(parts[0], 10) || 1;
      month = parseInt(parts[1], 10) || 1;
      yearBE = parseInt(parts[2], 10) || 2568;
    } else if (parts.length === 2) {
      day = parseInt(parts[0], 10) || 1;
      // might be "52569"
      const mStr = parts[1];
      if (mStr.length >= 5) {
        month = parseInt(mStr.substring(0, mStr.length - 4), 10) || 1;
        yearBE = parseInt(mStr.substring(mStr.length - 4), 10) || 2569;
      }
    }
  } else {
    day = 1;
    month = 1;
    yearBE = 2568;
  }

  // Convert BE to CE
  let yearCE = yearBE > 2400 ? yearBE - 543 : yearBE;
  if (yearCE < 2000) yearCE = 2025; // fallback

  const dStr = day.toString().padStart(2, '0');
  const mStr = month.toString().padStart(2, '0');
  const isoDate = `${yearCE}-${mStr}-${dStr}`;
  const displayDate = `${day}/${month}/${yearBE}`;

  return { displayDate, isoDate };
}

export function parseMoney(val: string | undefined): number {
  if (!val) return 0;
  // remove quotes, spaces, commas
  const cleaned = val.replace(/["'\s,]/g, '');
  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : num;
}

export function parseCSVLine(text: string): string[] {
  const result: string[] = [];
  let cur = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      if (inQuotes && text[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (c === ',' && !inQuotes) {
      result.push(cur.trim());
      cur = '';
    } else {
      cur += c;
    }
  }
  result.push(cur.trim());
  return result;
}

export function parseLedgerCSV(csvText: string): Transaction[] {
  const lines = csvText.split(/\r?\n/);
  const transactions: Transaction[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line.startsWith('ชื่อบริษัท') || line.startsWith(',,,,,,')) continue;

    const cols = parseCSVLine(line);
    if (cols.length < 8) continue;

    const company = cols[0] || 'บริษัท บุรีรัมย์ธงชัยก่อสร้าง จำกัด';
    const rawDate = cols[1] || '';
    const { displayDate, isoDate } = parseThaiDate(rawDate);
    const docNo = cols[2] === '-' ? '' : (cols[2] || '');
    const description = cols[3] || '';
    const account = cols[4] || '';
    const project = cols[5] || '(00)บุรีรัมย์';
    const category = cols[6] || 'ทั่วไป';
    const debit = parseMoney(cols[7]); // รายรับ
    const credit = parseMoney(cols[8]); // รายจ่าย
    const remarks = cols[9] || '';
    const runningBalance = parseMoney(cols[10]);

    if (debit === 0 && credit === 0 && !description) continue;

    transactions.push({
      id: `tx-${i}-${Math.random().toString(36).substring(2, 7)}`,
      company,
      date: displayDate,
      isoDate,
      docNo,
      description,
      account,
      project,
      category,
      debit,
      credit,
      remarks,
      runningBalance,
      status: 'cleared'
    });
  }

  return transactions;
}
