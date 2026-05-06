import { supabase } from './supabase';

const FUNCTION_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/dadata-proxy`;

async function getAuthHeaders() {
  const { data: { session } } = await supabase.auth.getSession();
  return {
    'Authorization': `Bearer ${session?.access_token ?? ''}`,
    'Content-Type': 'application/json',
  };
}

export interface DaDataSuggestion {
  value: string;
  unrestricted_value: string;
  data: {
    kpp: string;
    inn: string;
    ogrn: string;
    ogrn_date: number;
    name: {
      full_with_opf: string;
      short_with_opf: string;
      latin: string | null;
      full: string;
      short: string;
    };
    okpo: string | null;
    okved: string;
    okved_type: string;
    opf: {
      code: string;
      full: string;
      short: string;
    };
    management: {
      name: string;
      post: string;
      start_date: number | null;
      disqualified: boolean | null;
    } | null;
    branch_count: number;
    branch_type: string | null;
    address: {
      value: string;
      unrestricted_value: string;
    };
    state: {
      status: string;
      code: string | null;
      actuality_date: number | null;
      registration_date: number | null;
      liquidation_date: number | null;
    };
    capital: {
      value: number;
      type: string;
    } | null;
    employee_count: number | null;
    finance: {
      tax_system: string | null;
      income: number | null;
      expense: number | null;
      revenue: number | null;
      debt: number | null;
      penalty: number | null;
      year: number;
    } | null;
    authorities: {
      fts_registration: {
        type: string;
        code: string;
        name: string;
        address: string | null;
      } | null;
      fts_report: {
        type: string;
        code: string;
        name: string;
        address: string | null;
      } | null;
      pf: {
        type: string;
        code: string;
        name: string;
        address: string | null;
      } | null;
      sif: {
        type: string;
        code: string;
        name: string;
        address: string | null;
      } | null;
    } | null;
    documents: Array<{
      type: string;
      series: string;
      number: string;
      issue_date: string;
      issue_authority: string;
    }> | null;
    founders: Array<{
      ogrn: string | null;
      inn: string | null;
      name: string | null;
      fio: {
        surname: string;
        name: string;
        patronymic: string;
      } | null;
      share: {
        value: number | null;
        type: string | null;
      } | null;
      start_date: number | null;
    }> | null;
    managers: Array<{
      inn: string | null;
      ogrn: string | null;
      name: string | null;
      fio: {
        surname: string;
        name: string;
        patronymic: string;
      } | null;
      post: string | null;
      type: string;
      start_date: number | null;
    }> | null;
  };
}

export interface DaDataResponse {
  suggestions: DaDataSuggestion[];
}

export async function searchCompanies(query: string, count = 10): Promise<DaDataResponse> {
  const headers = await getAuthHeaders();
  const response = await fetch(`${FUNCTION_URL}?action=suggest`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ query, count }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to search companies');
  }

  return response.json();
}

export async function getCompanyByInn(inn: string): Promise<DaDataResponse> {
  const headers = await getAuthHeaders();
  const response = await fetch(`${FUNCTION_URL}?action=findById`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ inn }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to find company');
  }

  return response.json();
}

export function formatDate(timestamp: number | null): string {
  if (!timestamp) return '—';
  return new Date(timestamp).toLocaleDateString('ru-RU');
}

export function formatMoney(value: number | null): string {
  if (value === null || value === undefined) return '—';
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  }).format(value);
}

export function getStatusLabel(status: string): { label: string; color: string } {
  switch (status) {
    case 'ACTIVE':
      return { label: 'Действующая', color: 'text-emerald-600' };
    case 'LIQUIDATING':
      return { label: 'Ликвидируется', color: 'text-amber-600' };
    case 'LIQUIDATED':
      return { label: 'Ликвидирована', color: 'text-red-600' };
    case 'REORGANIZING':
      return { label: 'Реорганизуется', color: 'text-amber-600' };
    case 'BANKRUPT':
      return { label: 'Банкрот', color: 'text-red-600' };
    default:
      return { label: status || 'Неизвестно', color: 'text-gray-500' };
  }
}
