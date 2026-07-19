/**
 * FUENTE ÚNICA DE DATOS — Fondo HAK 1
 * Todas las cifras del brochure interactivo (/brochureinteractivo) deben
 * provenir de este archivo. No hardcodear montos, tasas o fechas en los
 * componentes: importar desde aquí.
 */

export const hakBrochure = {
  sharePrice: 12500,
  minimumShares: 25,
  shareIncrement: 5,
  minimumInvestment: 312500, // minimumShares * sharePrice

  portfolioTargetUnits: 5,
  distributionTriggerUnits: 3,

  fullFranchiseMinimum: 13500000,
  fullFranchiseMaximum: 15000000,

  preferredMonthlyRate: 0.01,
  preferredAnnualRate: 0.12,
  expectedVariableRate: 0.06,
  targetVariableRate: 0.10,
  baseTotalRate: 0.12,
  expectedTotalRate: 0.18,
  targetTotalRate: 0.22,

  financingDownPaymentRate: 0.25,
  financingMonths: 12,

  targetDistributionStart: 'Enero 2027',

  whatsappNumber: '5539989043', // sin lada 52, se antepone en el link
  // Si se conecta una herramienta de agenda (Calendly, cal.com, etc.),
  // colocar aquí la URL. Mientras esté vacío, los CTA de "agendar" abren
  // WhatsApp solicitando la sesión privada.
  calendarUrl: '',

  // Niveles de referencia (Sección 15)
  levels: [
    {
      key: 'entrada',
      name: 'Entrada',
      investment: 312500,
      shares: 25,
      featured: false,
    },
    {
      key: 'crecimiento',
      name: 'Crecimiento',
      investment: 500000,
      shares: 40,
      featured: true,
    },
    {
      key: 'patrimonial',
      name: 'Patrimonial',
      investment: 1000000,
      shares: 80,
      featured: false,
    },
  ],

  // Portafolio objetivo — línea de tiempo (Sección 12)
  cities: [
    {
      city: 'Mérida',
      status: 'en_adecuacion' as const,
      targetDate: 'Q3 2026',
      updatedAt: 'Julio 2026',
      description: 'Primera unidad del portafolio objetivo. Local contratado, en proceso de adecuación.',
      note: 'Información en actualización',
    },
    {
      city: 'Ciudad de México',
      status: 'ubicacion_contratada' as const,
      targetDate: 'Q4 2026',
      updatedAt: 'Julio 2026',
      description: 'Ubicación contratada dentro de zona de alto tráfico.',
      note: 'Información en actualización',
    },
    {
      city: 'Tijuana',
      status: 'en_negociacion' as const,
      targetDate: 'Q1 2027',
      updatedAt: 'Julio 2026',
      description: 'En negociación de ubicación conforme al plan de expansión.',
      note: 'Información en actualización',
    },
    {
      city: 'Riviera Maya',
      status: 'planeacion' as const,
      targetDate: 'Por definir',
      updatedAt: 'Julio 2026',
      description: 'Unidad contemplada dentro del portafolio objetivo de cinco ciudades.',
      note: 'Información en actualización',
    },
    {
      city: 'Monterrey',
      status: 'planeacion' as const,
      targetDate: 'Por definir',
      updatedAt: 'Julio 2026',
      description: 'Unidad contemplada dentro del portafolio objetivo de cinco ciudades.',
      note: 'Información en actualización',
    },
  ],
} as const;

export const cityStatusLabel: Record<string, string> = {
  operando: 'Operando',
  en_adecuacion: 'En adecuación',
  ubicacion_contratada: 'Ubicación contratada',
  en_negociacion: 'En negociación',
  planeacion: 'Planeación',
  actualizacion_pendiente: 'Actualización pendiente',
};

/* ── Formato de moneda ── */
export const formatMXN = (n: number) =>
  '$' + Math.round(n).toLocaleString('es-MX') + ' MXN';

export const formatMXNShort = (n: number) => '$' + Math.round(n).toLocaleString('es-MX');

/* ── Fórmulas del simulador principal (Sección 13) ── */
export type Scenario = 'preferente' | 'operativo' | 'objetivo';

export const scenarioVariableRate: Record<Scenario, number> = {
  preferente: 0,
  operativo: hakBrochure.expectedVariableRate, // 0.06
  objetivo: hakBrochure.targetVariableRate, // 0.10
};

export const scenarioLabel: Record<Scenario, string> = {
  preferente: 'Preferente',
  operativo: 'Operativo',
  objetivo: 'Objetivo',
};

export interface SimulatorResult {
  investment: number;
  monthlyPreferredProjection: number;
  annualPreferredProjection: number;
  selectedVariableRate: number;
  annualVariableProjection: number;
  annualTotalProjection: number;
  annualAdjustmentProjection: number;
  projected24MonthDistributions: number;
  projected5YearDistributions: number;
}

export function calculateSimulator(shares: number, scenario: Scenario): SimulatorResult {
  const investment = shares * hakBrochure.sharePrice;
  const monthlyPreferredProjection = investment * hakBrochure.preferredMonthlyRate;
  const annualPreferredProjection = investment * hakBrochure.preferredAnnualRate;
  const selectedVariableRate = scenarioVariableRate[scenario];
  const annualVariableProjection = investment * selectedVariableRate;
  const annualTotalProjection = annualPreferredProjection + annualVariableProjection;
  const annualAdjustmentProjection = annualVariableProjection;
  const projected24MonthDistributions = annualTotalProjection * 2;
  const projected5YearDistributions = annualTotalProjection * 5;

  return {
    investment,
    monthlyPreferredProjection,
    annualPreferredProjection,
    selectedVariableRate,
    annualVariableProjection,
    annualTotalProjection,
    annualAdjustmentProjection,
    projected24MonthDistributions,
    projected5YearDistributions,
  };
}

/* ── Fórmulas de financiamiento (Sección 14) ── */
export interface FinancingResult {
  investment: number;
  downPayment: number;
  financedBalance: number;
  monthlyPayment: number;
}

export function calculateFinancing(shares: number): FinancingResult {
  const investment = shares * hakBrochure.sharePrice;
  const downPayment = investment * hakBrochure.financingDownPaymentRate;
  const financedBalance = investment - downPayment;
  const monthlyPayment = financedBalance / hakBrochure.financingMonths;
  return { investment, downPayment, financedBalance, monthlyPayment };
}

/* ── Utilidad para acciones válidas ── */
export function clampShares(shares: number): number {
  const min = hakBrochure.minimumShares;
  const step = hakBrochure.shareIncrement;
  const rounded = Math.round((shares - min) / step) * step + min;
  return Math.max(min, rounded);
}
