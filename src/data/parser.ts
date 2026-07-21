/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { StoreMasterRecord, WeeklySalesRecord } from './types';

/**
 * Parses raw CSV text into a list of key-value records
 */
export function parseCSV(csvText: string): Record<string, string>[] {
  const lines: string[] = [];
  let currentLine = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const char = csvText[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === '\n' && !inQuotes) {
      lines.push(currentLine);
      currentLine = '';
    } else if (char === '\r' && !inQuotes) {
      // skip carriage return
    } else {
      currentLine += char;
    }
  }
  if (currentLine) {
    lines.push(currentLine);
  }

  if (lines.length < 2) return [];

  // Parse headers
  const headers = parseCSVLine(lines[0]).map(h => h.trim());

  const results: Record<string, string>[] = [];
  for (let l = 1; l < lines.length; l++) {
    const trimmedLine = lines[l].trim();
    if (!trimmedLine) continue;
    
    const values = parseCSVLine(lines[l]);
    const record: Record<string, string> = {};
    for (let h = 0; h < headers.length; h++) {
      if (headers[h]) {
        record[headers[h]] = values[h] !== undefined ? values[h].trim() : '';
      }
    }
    results.push(record);
  }

  return results;
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let cell = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(cell);
      cell = '';
    } else {
      cell += char;
    }
  }
  result.push(cell);
  return result;
}

/**
 * Normalizes a header string by lowercase, removing spaces, underscores, dashes, etc.
 */
function normalizeHeader(header: string): string {
  return header.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Maps parsed CSV data to StoreMasterRecord list with fuzzy header matching
 */
export function mapToStoreMaster(rawRecords: Record<string, string>[]): StoreMasterRecord[] {
  return rawRecords.map(raw => {
    let store_id = '';
    let store_name = '';
    let region = '';
    let city = '';
    let store_format = '';

    for (const key of Object.keys(raw)) {
      const normKey = normalizeHeader(key);
      const val = raw[key];

      if (normKey === 'storeid' || normKey === 'id' || normKey === 'storenum') {
        store_id = val;
      } else if (normKey === 'storename' || normKey === 'name' || normKey === 'store') {
        store_name = val;
      } else if (normKey === 'region' || normKey === 'district' || normKey === 'zone') {
        region = val;
      } else if (normKey === 'city' || normKey === 'location') {
        city = val;
      } else if (normKey === 'storeformat' || normKey === 'format' || normKey === 'type') {
        store_format = val;
      }
    }

    return {
      store_id: store_id || `STR-RAW-${Math.floor(Math.random() * 1000)}`,
      store_name: store_name || store_id || 'Unnamed Store',
      region: region || 'Unknown Region',
      city: city || 'Unknown City',
      store_format: store_format || 'Standard',
    };
  });
}

/**
 * Maps parsed CSV data to WeeklySalesRecord list with fuzzy header matching
 */
export function mapToWeeklySales(rawRecords: Record<string, string>[]): WeeklySalesRecord[] {
  return rawRecords.map(raw => {
    let store_id = '';
    let week = '';
    let product_category = '';
    let net_sales = 0;
    let target_sales = 0;
    let transaction_count = 0;
    let return_amount = 0;
    let discount_amount = 0;
    let gross_sales = 0;
    let inventory_level = 0;
    let stockout_flag = 0;

    for (const key of Object.keys(raw)) {
      const normKey = normalizeHeader(key);
      const val = raw[key];
      const numVal = parseFloat(val.replace(/[^0-9.-]/g, '')) || 0;

      if (normKey === 'storeid' || normKey === 'id' || normKey === 'store') {
        store_id = val;
      } else if (normKey === 'week' || normKey === 'period' || normKey === 'date') {
        week = val;
      } else if (normKey === 'productcategory' || normKey === 'category' || normKey === 'product') {
        product_category = val;
      } else if (normKey === 'netsales' || normKey === 'sales' || normKey === 'net') {
        net_sales = numVal;
      } else if (normKey === 'targetsales' || normKey === 'target' || normKey === 'salesgoal') {
        target_sales = numVal;
      } else if (normKey === 'transactioncount' || normKey === 'transactions' || normKey === 'txcount') {
        transaction_count = numVal;
      } else if (normKey === 'returnamount' || normKey === 'returns' || normKey === 'returnval') {
        return_amount = numVal;
      } else if (normKey === 'discountamount' || normKey === 'discounts' || normKey === 'discountval') {
        discount_amount = numVal;
      } else if (normKey === 'grosssales' || normKey === 'gross') {
        gross_sales = numVal;
      } else if (normKey === 'inventorylevel' || normKey === 'inventory' || normKey === 'stocklevel') {
        inventory_level = numVal;
      } else if (normKey === 'stockoutflag' || normKey === 'stockout' || normKey === 'outofstock') {
        stockout_flag = parseInt(val) === 1 || val.toLowerCase() === 'true' || val.toLowerCase() === 'yes' ? 1 : 0;
      }
    }

    // Fallbacks and logical overrides if fields are missing but other fields are present
    if (gross_sales === 0 && net_sales !== 0) {
      gross_sales = net_sales + discount_amount + return_amount;
    }
    if (net_sales === 0 && gross_sales !== 0) {
      net_sales = gross_sales - discount_amount - return_amount;
    }
    if (inventory_level === 0 && stockout_flag === 1) {
      inventory_level = 0;
    } else if (inventory_level === 0 && stockout_flag === 0) {
      // If inventory is 0, usually implies stockout, but we respect the flag or level
      stockout_flag = 1;
    }

    return {
      store_id: store_id || 'UNKNOWN',
      week: week || 'Week Unknown',
      product_category: product_category || 'General',
      net_sales,
      target_sales: target_sales || net_sales, // fallback to net_sales if no target
      transaction_count: transaction_count || 1,
      return_amount,
      discount_amount,
      gross_sales: gross_sales || net_sales,
      inventory_level,
      stockout_flag: stockout_flag || (inventory_level === 0 ? 1 : 0)
    };
  });
}
