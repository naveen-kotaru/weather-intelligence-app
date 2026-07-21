/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { StoreMasterRecord, WeeklySalesRecord } from './types';

export const initialStoreMaster: StoreMasterRecord[] = [
  { store_id: 'STR-001', store_name: 'Metro Market Boston', region: 'East', city: 'Boston', store_format: 'Metro' },
  { store_id: 'STR-002', store_name: 'Manhattan Flagship', region: 'East', city: 'New York', store_format: 'Flagship' },
  { store_id: 'STR-003', store_name: 'Chicago Supercenter', region: 'Midwest', city: 'Chicago', store_format: 'Supercenter' },
  { store_id: 'STR-004', store_name: 'Detroit Express', region: 'Midwest', city: 'Detroit', store_format: 'Express' },
  { store_id: 'STR-005', store_name: 'Atlanta Metro', region: 'South', city: 'Atlanta', store_format: 'Metro' },
  { store_id: 'STR-006', store_name: 'Miami Flagship', region: 'South', city: 'Miami', store_format: 'Flagship' },
  { store_id: 'STR-007', store_name: 'Houston Supercenter', region: 'South', city: 'Houston', store_format: 'Supercenter' },
  { store_id: 'STR-008', store_name: 'LA Flagship', region: 'West', city: 'Los Angeles', store_format: 'Flagship' },
  { store_id: 'STR-009', store_name: 'SF Express', region: 'West', city: 'San Francisco', store_format: 'Express' },
  { store_id: 'STR-010', store_name: 'Seattle Supercenter', region: 'West', city: 'Seattle', store_format: 'Supercenter' },
];

export const productCategories = [
  'Electronics',
  'Apparel',
  'Home & Kitchen',
  'Grocery',
  'Beauty & Personal Care'
];

// Deterministic seed-based random generator to ensure consistency on reload
function createRandomGenerator(seed: number) {
  let curr = seed;
  return function() {
    const x = Math.sin(curr++) * 10000;
    return x - Math.floor(x);
  };
}

export function generateSyntheticWeeklySales(): WeeklySalesRecord[] {
  const rand = createRandomGenerator(12345);
  const records: WeeklySalesRecord[] = [];
  const weeks = ['Week 21', 'Week 22', 'Week 23', 'Week 24', 'Week 25', 'Week 26', 'Week 27', 'Week 28'];

  // Base performance factors by region to make the data interesting:
  // West is top-performing, Midwest is struggling, South has high return rate on Apparel, etc.
  const storePerformanceModifiers: Record<string, { salesMod: number; targetMod: number; stockoutProb: number }> = {
    'STR-001': { salesMod: 0.95, targetMod: 0.95, stockoutProb: 0.05 }, // Boston
    'STR-002': { salesMod: 1.25, targetMod: 1.20, stockoutProb: 0.08 }, // NY Flagship
    'STR-003': { salesMod: 0.85, targetMod: 0.95, stockoutProb: 0.15 }, // Chicago
    'STR-004': { salesMod: 0.70, targetMod: 0.90, stockoutProb: 0.20 }, // Detroit
    'STR-005': { salesMod: 0.90, targetMod: 0.90, stockoutProb: 0.12 }, // Atlanta
    'STR-006': { salesMod: 1.30, targetMod: 1.25, stockoutProb: 0.05 }, // Miami Flagship
    'STR-007': { salesMod: 1.10, targetMod: 1.10, stockoutProb: 0.06 }, // Houston
    'STR-008': { salesMod: 1.40, targetMod: 1.30, stockoutProb: 0.04 }, // LA Flagship
    'STR-009': { salesMod: 1.05, targetMod: 1.00, stockoutProb: 0.10 }, // SF Express
    'STR-010': { salesMod: 1.20, targetMod: 1.15, stockoutProb: 0.05 }, // Seattle
  };

  for (const week of weeks) {
    const weekIndex = parseInt(week.replace('Week ', ''));
    // Slight overall trend factor (growth over weeks)
    const weekTrend = 1.0 + (weekIndex - 21) * 0.02;

    for (const store of initialStoreMaster) {
      const modifier = storePerformanceModifiers[store.store_id] || { salesMod: 1.0, targetMod: 1.0, stockoutProb: 0.05 };

      for (const category of productCategories) {
        // Base numbers vary by product category
        let baseGross = 0;
        let baseTarget = 0;
        let avgTxnValue = 0;

        if (category === 'Electronics') {
          baseGross = 15000;
          baseTarget = 14500;
          avgTxnValue = 250;
        } else if (category === 'Apparel') {
          baseGross = 12000;
          baseTarget = 11500;
          avgTxnValue = 75;
        } else if (category === 'Home & Kitchen') {
          baseGross = 9000;
          baseTarget = 9500;
          avgTxnValue = 120;
        } else if (category === 'Grocery') {
          baseGross = 25000;
          baseTarget = 24000;
          avgTxnValue = 45;
        } else if (category === 'Beauty & Personal Care') {
          baseGross = 6000;
          baseTarget = 5800;
          avgTxnValue = 60;
        }

        // Apply store modifier and weekly trend
        const randomFluctuation = 0.85 + rand() * 0.30; // +/- 15% fluctuation
        let grossSales = Math.round(baseGross * modifier.salesMod * weekTrend * randomFluctuation);
        let targetSales = Math.round(baseTarget * modifier.targetMod * weekTrend);

        // Adjust discounts (typically 5% to 15% of gross sales)
        const discountPercentage = 0.04 + rand() * 0.08;
        const discountAmount = Math.round(grossSales * discountPercentage);

        // Adjust returns (Apparel has high returns, Grocery has very low returns)
        let returnPercentage = 0.02 + rand() * 0.04;
        if (category === 'Apparel') {
          returnPercentage = 0.12 + rand() * 0.08; // 12% - 20% returns
        } else if (category === 'Grocery') {
          returnPercentage = 0.002 + rand() * 0.005; // virtually zero returns
        }
        const returnAmount = Math.round(grossSales * returnPercentage);

        // Net Sales calculation
        const netSales = grossSales - discountAmount - returnAmount;

        // Transaction count calculation based on ATV
        const transactionCount = Math.round(grossSales / avgTxnValue) || 1;

        // Inventory levels & stockout flag
        // Detroit and Chicago have higher stockout risk
        const isStockout = rand() < modifier.stockoutProb;
        const inventoryLevel = isStockout ? 0 : Math.round(15 + rand() * 150);
        const stockoutFlag = isStockout ? 1 : 0;

        // If stockout is true, we damp sales a bit to reflect lost opportunities
        const finalNetSales = isStockout ? Math.round(netSales * 0.6) : netSales;
        const finalGrossSales = isStockout ? Math.round(grossSales * 0.6) : grossSales;

        records.push({
          store_id: store.store_id,
          week,
          product_category: category,
          net_sales: finalNetSales,
          target_sales: targetSales,
          transaction_count: transactionCount,
          return_amount: returnAmount,
          discount_amount: discountAmount,
          gross_sales: finalGrossSales,
          inventory_level: inventoryLevel,
          stockout_flag: stockoutFlag
        });
      }
    }
  }

  return records;
}
