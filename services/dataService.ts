
import { ProductionItem, DailyLog, InvoiceItem } from '../types';

const SPREADSHEET_ID = '1-4Bd7MeYXMkkTWgkIbzrsn_eNz3Dzw5FgTxC7lFgsB0';
const INVOICE_SPREADSHEET_ID = '1XoV7020NTZk1kzqn3F2ks3gOVFJ5arr5NVgUdewWPNQ';
const SHEET_NAME = 'Sheet';
const IN_SHEET_NAME = 'IN';

const GVIZ_URL = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:json&sheet=${SHEET_NAME}`;
const IN_GVIZ_URL = `https://docs.google.com/spreadsheets/d/${INVOICE_SPREADSHEET_ID}/gviz/tq?tqx=out:json&sheet=${IN_SHEET_NAME}`;

const normalizeDate = (v: any): Date | null => {
  if (v instanceof Date) return v;
  if (v === null || v === undefined) return null;
  const str = v.toString().trim();
  if (!str) return null;

  const gvizMatch = str.match(/Date\((\d+),(\d+),(\d+)\)/);
  if (gvizMatch) {
    return new Date(parseInt(gvizMatch[1]), parseInt(gvizMatch[2]), parseInt(gvizMatch[3]));
  }
  const d = new Date(str);
  return isNaN(d.getTime()) ? null : d;
};

const parseProductionInfo = (val: any): { date: string; line: string } => {
  if (!val) return { date: '', line: 'N/A' };
  const str = val.toString().trim();

  // 1. Extract everything between [ ] or 【 】 as the line
  const bracketMatch = str.match(/[\[【](.*?)[\]】]/);
  const line = bracketMatch ? bracketMatch[1].trim() : 'N/A';

  // 2. Extract date (looking for MM/DD or DD-MM format outside brackets)
  const datePart = str.replace(/[\[【].*?[\]】]/, '').trim();
  const dateMatch = datePart.match(/(\d{1,2})[\/\-](\d{1,2})/);
  
  let date = str;
  if (dateMatch) {
    const month = dateMatch[1].padStart(2, '0');
    const day = dateMatch[2].padStart(2, '0');
    // Defaulting to 2026 as per operational context provided earlier
    date = `2026-${month}-${day}`; 
  } else {
    // Check for GVIZ Date format
    const gvizMatch = str.match(/Date\((\d+),(\d+),(\d+)\)/);
    if (gvizMatch) {
      const year = gvizMatch[1];
      const month = (parseInt(gvizMatch[2]) + 1).toString().padStart(2, '0');
      const day = gvizMatch[3].padStart(2, '0');
      date = `${year}-${month}-${day}`;
    }
  }

  return { date, line };
};

export const fetchProductionData = async (): Promise<ProductionItem[]> => {
  try {
    const response = await fetch(GVIZ_URL);
    if (!response.ok) throw new Error("Network response was not ok");
    const text = await response.text();
    const jsonStr = text.substring(text.indexOf('{'), text.lastIndexOf('}') + 1);
    const json = JSON.parse(jsonStr);
    const rows = json.table.rows;
    if (!rows || rows.length < 5) return [];

    const dailyHeaders: { date: string; line: string; shift: string }[] = [];
    if (rows[0] && rows[0].c) {
      // Columns from M onwards
      for (let i = 12; i < rows[0].c.length; i++) {
          const info = parseProductionInfo(rows[0].c[i]?.v || rows[0].c[i]?.f);
          dailyHeaders.push({
              date: info.date,
              line: rows[1]?.c[i]?.v?.toString() || info.line,
              shift: rows[2]?.c[i]?.v?.toString() || ''
          });
      }
    }

    const productionData: ProductionItem[] = [];
    for (let i = 4; i < rows.length; i++) {
      const c = rows[i].c;
      if (!c || (!c[3]?.v && !c[3]?.f)) continue;
      
      const { date, line } = parseProductionInfo(c[0]?.f || c[0]?.v);
      
      const dailyProduction: DailyLog[] = [];
      dailyHeaders.forEach((header, idx) => {
        const val = c[12 + idx]?.v;
        if (val !== undefined && val !== null) {
          dailyProduction.push({ ...header, qty: typeof val === 'number' ? val : parseFloat(val.toString()) || 0 });
        }
      });

      const getVal = (idx: number) => {
        const cell = c[idx];
        if (!cell) return 0;
        if (typeof cell.v === 'number') return cell.v;
        const raw = cell.v?.toString() || cell.f?.toString() || '0';
        const parsed = parseFloat(raw.replace(/,/g, ''));
        return isNaN(parsed) ? 0 : parsed;
      };
      
      productionData.push({
        productionDate: date,
        uliPo: c[1]?.v?.toString() || c[1]?.f?.toString() || '-',
        beisPo: c[2]?.v?.toString() || c[2]?.f?.toString() || '-',
        woNumber: c[3]?.v?.toString() || c[3]?.f?.toString() || '-',
        modelType: c[5]?.v?.toString() || '-',
        size: c[6]?.v?.toString() || '-',
        color: c[8]?.v?.toString() || '-',
        orderQty: getVal(9),
        producedQty: getVal(10),
        remainingQty: getVal(11),
        dailyProduction,
        extractedLine: line 
      });
    }
    return productionData;
  } catch (error) {
    console.error("Error fetching Google Sheet data:", error);
    throw error;
  }
};

export const fetchInvoiceData = async (brandInput: string, invoiceInput: string): Promise<InvoiceItem[]> => {
  try {
    const response = await fetch(IN_GVIZ_URL);
    if (!response.ok) throw new Error("Invoice Sheet response was not ok");
    const text = await response.text();
    const jsonStr = text.substring(text.indexOf('{'), text.lastIndexOf('}') + 1);
    const json = JSON.parse(jsonStr);
    const rows = json.table.rows;
    if (!rows || rows.length < 5) return [];

    brandInput = (brandInput || "").trim().toUpperCase();
    invoiceInput = (invoiceInput || "").trim().toUpperCase();

    const todayVal = rows[0].c[10]?.v;
    const todayDate = normalizeDate(todayVal) || new Date();

    let targetCol = -1;
    const brandRow = rows[0].c;
    const invNoRow = rows[4].c;

    for (let col = 14; col < brandRow.length; col++) {
      const brandCell = (brandRow[col]?.v || "").toString().trim().toUpperCase();
      const invCell = (invNoRow[col]?.v || "").toString().trim().toUpperCase();
      if (brandCell === brandInput && invCell === invoiceInput) {
        targetCol = col;
        break;
      }
    }

    if (targetCol === -1) return [];

    const targetDate = normalizeDate(rows[1].c[targetCol]?.v);
    const results: InvoiceItem[] = [];

    for (let rowIdx = 5; rowIdx < rows.length; rowIdx++) {
      const c = rows[rowIdx].c;
      if (!c) continue;
      
      const qty = Number(c[targetCol]?.v || 0);
      if (qty <= 0) continue;

      const po = c[0]?.v?.toString() || '-';
      const type = c[4]?.v?.toString() || '-';
      const size = c[5]?.v?.toString() || '-';
      const color = c[7]?.v?.toString() || '-';
      const qtyIn = Number(c[9]?.v || 0);
      const rework = Number(c[13]?.v || 0);
      
      const qtyStatus = qtyIn >= qty ? "READY" : "NOT READY";
      const invStatus = targetDate && targetDate > todayDate ? "Scheduled" : "Exported";

      results.push({
        PO: po,
        TYPE: type,
        COLOR: color,
        SIZE: size,
        QTY: qty,
        REWORK: rework,
        QTY_STATUS: qtyStatus,
        INV_STATUS: invStatus
      });
    }
    return results;
  } catch (err) {
    console.error("Invoice search error:", err);
    return [];
  }
};

export const calculateStats = (data: ProductionItem[]) => {
  const totalOrder = data.reduce((acc, curr) => acc + (curr.orderQty || 0), 0);
  const totalProduced = data.reduce((acc, curr) => acc + (curr.producedQty || 0), 0);
  const totalRemaining = data.reduce((acc, curr) => acc + (curr.remainingQty || 0), 0);
  const completionRate = totalOrder > 0 ? (totalProduced / totalOrder) * 100 : 0;
  return { totalOrder, totalProduced, totalRemaining, completionRate };
};
