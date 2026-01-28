
import { ProductionItem } from './types';

// Updated mock data to strictly follow the ProductionItem interface
export const MOCK_PRODUCTION_DATA: ProductionItem[] = [
  {
    productionDate: '2024-05-20',
    uliPo: 'ULI-101',
    beisPo: 'BS-001',
    woNumber: 'WO-101',
    modelType: 'Ceramic Base Alpha',
    size: 'Medium',
    color: 'Sand',
    orderQty: 500,
    producedQty: 420,
    remainingQty: 80,
    dailyProduction: [],
    extractedLine: 'Line 1'
  },
  {
    productionDate: '2024-05-19',
    uliPo: 'ULI-102',
    beisPo: 'BS-002',
    woNumber: 'WO-102',
    modelType: 'Metallic Core V2',
    size: 'Large',
    color: 'Chrome',
    orderQty: 200,
    producedQty: 200,
    remainingQty: 0,
    dailyProduction: [],
    extractedLine: 'Line 2'
  },
  {
    productionDate: '2024-05-20',
    uliPo: 'ULI-103',
    beisPo: 'BS-003',
    woNumber: 'WO-103',
    modelType: 'Polymers Flex A',
    size: 'Small',
    color: 'Matte Black',
    orderQty: 1200,
    producedQty: 600,
    remainingQty: 600,
    dailyProduction: [],
    extractedLine: 'Line 3'
  },
  {
    productionDate: '2024-05-18',
    uliPo: 'ULI-104',
    beisPo: 'BS-004',
    woNumber: 'WO-104',
    modelType: 'Heat Shield 7',
    size: 'Medium',
    color: 'Gray',
    orderQty: 300,
    producedQty: 50,
    remainingQty: 250,
    dailyProduction: [],
    extractedLine: 'Line 1'
  },
  {
    productionDate: '2024-05-20',
    uliPo: 'ULI-105',
    beisPo: 'BS-005',
    woNumber: 'WO-105',
    modelType: 'Coolant Mount X',
    size: 'Standard',
    color: 'White',
    orderQty: 800,
    producedQty: 780,
    remainingQty: 20,
    dailyProduction: [],
    extractedLine: 'Line 2'
  },
  {
    productionDate: '2024-05-19',
    uliPo: 'ULI-106',
    beisPo: 'BS-006',
    woNumber: 'WO-106',
    modelType: 'Joint Connector 90',
    size: 'N/A',
    color: 'Silver',
    orderQty: 1500,
    producedQty: 1500,
    remainingQty: 0,
    dailyProduction: [],
    extractedLine: 'Line 4'
  },
  {
    productionDate: '2024-05-20',
    uliPo: 'ULI-107',
    beisPo: 'BS-007',
    woNumber: 'WO-107',
    modelType: 'Primary Frame S',
    size: 'Large',
    color: 'Graphite',
    orderQty: 100,
    producedQty: 10,
    remainingQty: 90,
    dailyProduction: [],
    extractedLine: 'Line 5'
  }
];

export const APP_THEME = {
  primary: '#ffd1d9',
  secondary: '#ff7a91',
  background: '#fffafb',
  text: '#1a1a1a',
};
