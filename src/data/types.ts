/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface WeeklySalesRecord {
  store_id: string;
  week: string;
  product_category: string;
  net_sales: number;
  target_sales: number;
  transaction_count: number;
  return_amount: number;
  discount_amount: number;
  gross_sales: number;
  inventory_level: number;
  stockout_flag: number; // 0 or 1
}

export interface StoreMasterRecord {
  store_id: string;
  store_name: string;
  region: string;
  city: string;
  store_format: string;
}

export interface JoinedSalesRecord extends WeeklySalesRecord {
  store_name: string;
  region: string;
  city: string;
  store_format: string;
}

export interface DashboardMetrics {
  netSales: number;
  targetSales: number;
  targetAchievement: number;
  atv: number; // Average Transaction Value
  returnRate: number;
  discountRate: number;
  totalTransactions: number;
  totalReturns: number;
  totalDiscounts: number;
  totalGrossSales: number;
}
