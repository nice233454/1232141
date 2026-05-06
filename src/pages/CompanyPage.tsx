import { useEffect, useState } from 'react';
import { useRouter } from '../lib/router';
import { useAuth } from '../lib/auth';
import { getCompanyByInn, formatDate, formatMoney, getStatusLabel, type DaDataSuggestion } from '../lib/api';
import { supabase } from '../lib/supabase';
import {
  Building2, Loader2, AlertCircle, ArrowLeft, BookmarkPlus, BookmarkCheck,
  MapPin, Calendar, User, Briefcase, CreditCard, FileText,
  Building, Hash, Landmark, Users, TrendingUp, ChevronDown, ChevronUp,
} from 'lucide-react';

export default function CompanyPage() {
  const { params, navigate } = useRouter();
  const { user } = useAuth();
  const inn = params.inn ?? '';

  const [company, setCompany] = useState<DaDataSuggestion | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    finance: true,
    authorities: false,
    founders: false,
  });

  useEffect(() => {
    if (!inn) return;
    loadCompany();
    checkIfSaved();
  }, [inn]);

  async function loadCompany() {
    setLoading(true);
    setError(null);
    try {
      const data = await getCompanyByInn(inn);
      if (data.suggestions?.length > 0) {
        setCompany(data.suggestions[0]);
      } else {
        setError('Компания не найдена');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка загрузки');
    } finally {
      setLoading(false);
    }
  }

  async function checkIfSaved() {
    if (!user) return;
    const { data } = await supabase
      .from('saved_companies')
      .select('id')
      .eq('inn', inn)
      .eq('user_id', user.id)
      .maybeSingle();
    setIsSaved(!!data);
  }

  async function toggleSave() {
    if (!user || !company) return;
    setSaving(true);
    try {
      if (isSaved) {
        await supabase
          .from('saved_companies')
          .delete()
          .eq('inn', inn)
          .eq('user_id', user.id);
        setIsSaved(false);
      } else {
        await supabase.from('saved_companies').insert({
          user_id: user.id,
          inn,
          company_name: company.data.name.short_with_opf || company.value,
          ogrn: company.data.ogrn || '',
          address: company.data.address?.value || '',
        });
        setIsSaved(true);
      }
    } finally {
      setSaving(false);
    }
  }

  function toggleSection(key: string) {
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-slate-900 mb-2">Ошибка</h2>
        <p className="text-slate-500 mb-6">{error}</p>
        <button
          onClick={() => navigate('/')}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Вернуться к поиску
        </button>
      </div>
    );
  }

  if (!company) return null;

  const d = company.data;
  const statusInfo = getStatusLabel(d.state?.status ?? '');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back button */}
      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Назад к поиску
      </button>

      {/* Header Card */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-6">
        <div className="px-6 py-6 sm:px-8 sm:py-8">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                  <Building2 className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold text-slate-900 leading-tight">
                    {d.name.short_with_opf || company.value}
                  </h1>
                  <p className="text-sm text-slate-500 mt-0.5">{d.opf?.full}</p>
                </div>
              </div>
              <p className="text-sm text-slate-600 mt-3">{d.name.full_with_opf}</p>
              <div className="flex flex-wrap items-center gap-3 mt-4">
                <StatusBadge status={d.state?.status} />
                {d.branch_type && (
                  <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                    {d.branch_type === 'MAIN' ? 'Головная организация' : 'Филиал'}
                  </span>
                )}
              </div>
            </div>

            {user && (
              <button
                onClick={toggleSave}
                disabled={saving}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors shrink-0 ${
                  isSaved
                    ? 'bg-blue-50 text-blue-600 hover:bg-blue-100'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <BookmarkPlus className="w-4 h-4" />}
                {isSaved ? 'В избранном' : 'В избранное'}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info */}
          <InfoCard title="Основные сведения" icon={<FileText className="w-5 h-5" />}>
            <InfoRow icon={<Hash className="w-4 h-4" />} label="ИНН" value={d.inn} copyable />
            <InfoRow icon={<Hash className="w-4 h-4" />} label="КПП" value={d.kpp} copyable />
            <InfoRow icon={<Hash className="w-4 h-4" />} label="ОГРН" value={d.ogrn} copyable />
            <InfoRow icon={<Calendar className="w-4 h-4" />} label="Дата регистрации" value={formatDate(d.state?.registration_date ?? null)} />
            {d.state?.liquidation_date && (
              <InfoRow icon={<Calendar className="w-4 h-4" />} label="Дата ликвидации" value={formatDate(d.state.liquidation_date)} />
            )}
            {d.state?.actuality_date && (
              <InfoRow icon={<Calendar className="w-4 h-4" />} label="Дата актуальности" value={formatDate(d.state.actuality_date)} />
            )}
            <InfoRow icon={<Briefcase className="w-4 h-4" />} label="ОКВЭД" value={d.okved} />
            <InfoRow icon={<Building className="w-4 h-4" />} label="ОКПО" value={d.okpo} />
            {d.capital && (
              <InfoRow icon={<CreditCard className="w-4 h-4" />} label="Уставный капитал" value={formatMoney(d.capital.value)} />
            )}
            {d.employee_count !== null && d.employee_count !== undefined && (
              <InfoRow icon={<Users className="w-4 h-4" />} label="Численность сотрудников" value={String(d.employee_count)} />
            )}
          </InfoCard>

          {/* Management */}
          {d.management && (
            <InfoCard title="Руководство" icon={<User className="w-5 h-5" />}>
              <InfoRow icon={<User className="w-4 h-4" />} label="Руководитель" value={d.management.name} />
              <InfoRow icon={<Briefcase className="w-4 h-4" />} label="Должность" value={d.management.post} />
              {d.management.start_date && (
                <InfoRow icon={<Calendar className="w-4 h-4" />} label="Вступление в должность" value={formatDate(d.management.start_date)} />
              )}
            </InfoCard>
          )}

          {/* Address */}
          {d.address && (
            <InfoCard title="Адрес" icon={<MapPin className="w-5 h-5" />}>
              <div className="px-4 py-3">
                <p className="text-sm text-slate-900">{d.address.unrestricted_value || d.address.value}</p>
              </div>
            </InfoCard>
          )}

          {/* Finance */}
          {d.finance && (
            <InfoCard
              title="Финансовые показатели"
              icon={<TrendingUp className="w-5 h-5" />}
              collapsible
              expanded={expandedSections.finance}
              onToggle={() => toggleSection('finance')}
            >
              <div className="px-4 py-3">
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-xs text-slate-400">За {d.finance.year} год</span>
                  {d.finance.tax_system && (
                    <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded">
                      {taxSystemLabel(d.finance.tax_system)}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {d.finance.revenue !== null && d.finance.revenue !== undefined && (
                    <FinanceBlock label="Выручка" value={formatMoney(d.finance.revenue)} />
                  )}
                  {d.finance.income !== null && d.finance.income !== undefined && (
                    <FinanceBlock label="Доходы" value={formatMoney(d.finance.income)} />
                  )}
                  {d.finance.expense !== null && d.finance.expense !== undefined && (
                    <FinanceBlock label="Расходы" value={formatMoney(d.finance.expense)} />
                  )}
                  {d.finance.debt !== null && d.finance.debt !== undefined && (
                    <FinanceBlock label="Недоимка по налогам" value={formatMoney(d.finance.debt)} highlight />
                  )}
                  {d.finance.penalty !== null && d.finance.penalty !== undefined && (
                    <FinanceBlock label="Штрафы и пени" value={formatMoney(d.finance.penalty)} highlight />
                  )}
                </div>
              </div>
            </InfoCard>
          )}

          {/* Authorities */}
          {d.authorities && (
            <InfoCard
              title="Регистрирующие органы"
              icon={<Landmark className="w-5 h-5" />}
              collapsible
              expanded={expandedSections.authorities}
              onToggle={() => toggleSection('authorities')}
            >
              {d.authorities.fts_registration && (
                <AuthorityRow
                  label="Налоговая (регистрация)"
                  code={d.authorities.fts_registration.code}
                  name={d.authorities.fts_registration.name}
                  address={d.authorities.fts_registration.address}
                />
              )}
              {d.authorities.fts_report && (
                <AuthorityRow
                  label="Налоговая (отчётность)"
                  code={d.authorities.fts_report.code}
                  name={d.authorities.fts_report.name}
                  address={d.authorities.fts_report.address}
                />
              )}
              {d.authorities.pf && (
                <AuthorityRow
                  label="ПФР (Социальный фонд)"
                  code={d.authorities.pf.code}
                  name={d.authorities.pf.name}
                  address={d.authorities.pf.address}
                />
              )}
              {d.authorities.sif && (
                <AuthorityRow
                  label="ФСС (Социальный фонд)"
                  code={d.authorities.sif.code}
                  name={d.authorities.sif.name}
                  address={d.authorities.sif.address}
                />
              )}
            </InfoCard>
          )}

          {/* Founders */}
          {d.founders && d.founders.length > 0 && (
            <InfoCard
              title="Учредители"
              icon={<Users className="w-5 h-5" />}
              collapsible
              expanded={expandedSections.founders}
              onToggle={() => toggleSection('founders')}
            >
              {d.founders.map((f, i) => (
                <div key={i} className="px-4 py-3 border-b border-slate-100 last:border-0">
                  <div className="text-sm font-medium text-slate-900">
                    {f.fio ? `${f.fio.surname} ${f.fio.name} ${f.fio.patronymic}` : f.name || '—'}
                  </div>
                  <div className="flex flex-wrap gap-3 mt-1 text-xs text-slate-500">
                    {f.inn && <span>ИНН: {f.inn}</span>}
                    {f.ogrn && <span>ОГРН: {f.ogrn}</span>}
                    {f.share?.value !== null && f.share?.value !== undefined && (
                      <span>Доля: {f.share.value}%</span>
                    )}
                    {f.start_date && <span>С: {formatDate(f.start_date)}</span>}
                  </div>
                </div>
              ))}
            </InfoCard>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Status */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h3 className="text-sm font-semibold text-slate-900 mb-4">Статус</h3>
            <div className={`text-lg font-semibold ${statusInfo.color}`}>
              {statusInfo.label}
            </div>
            {d.state?.actuality_date && (
              <p className="text-xs text-slate-400 mt-1">
                по состоянию на {formatDate(d.state.actuality_date)}
              </p>
            )}
          </div>

          {/* Quick Facts */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h3 className="text-sm font-semibold text-slate-900 mb-4">Краткая информация</h3>
            <div className="space-y-3">
              <QuickFact label="ИНН" value={d.inn} />
              {d.kpp && <QuickFact label="КПП" value={d.kpp} />}
              <QuickFact label="ОГРН" value={d.ogrn} />
              <QuickFact label="Дата регистрации" value={formatDate(d.state?.registration_date ?? null)} />
              {d.branch_count > 0 && (
                <QuickFact label="Филиалов" value={String(d.branch_count)} />
              )}
            </div>
          </div>

          {/* Activity */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h3 className="text-sm font-semibold text-slate-900 mb-4">Вид деятельности</h3>
            <p className="text-sm text-slate-700">{d.okved}</p>
            <p className="text-xs text-slate-400 mt-1">Основной ОКВЭД</p>
          </div>

          {/* Finance summary */}
          {d.finance && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-sm font-semibold text-slate-900 mb-4">Финансы ({d.finance.year})</h3>
              <div className="space-y-3">
                {d.finance.revenue !== null && d.finance.revenue !== undefined && (
                  <QuickFact label="Выручка" value={formatMoney(d.finance.revenue)} />
                )}
                {d.finance.income !== null && d.finance.income !== undefined && (
                  <QuickFact label="Доходы" value={formatMoney(d.finance.income)} />
                )}
                {d.finance.expense !== null && d.finance.expense !== undefined && (
                  <QuickFact label="Расходы" value={formatMoney(d.finance.expense)} />
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function taxSystemLabel(code: string): string {
  const labels: Record<string, string> = {
    AUSN: 'АУСН',
    ESHN: 'ЕСХН',
    SRP: 'СРП',
    USN: 'УСН',
  };
  return labels[code] || code;
}

function InfoCard({
  title,
  icon,
  children,
  collapsible,
  expanded,
  onToggle,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  collapsible?: boolean;
  expanded?: boolean;
  onToggle?: () => void;
}) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <button
        onClick={collapsible ? onToggle : undefined}
        className={`w-full flex items-center justify-between px-6 py-4 border-b border-slate-100 ${
          collapsible ? 'hover:bg-slate-50 cursor-pointer' : ''
        } transition-colors`}
      >
        <div className="flex items-center gap-2 text-slate-900">
          <span className="text-blue-600">{icon}</span>
          <h2 className="text-sm font-semibold">{title}</h2>
        </div>
        {collapsible && (
          expanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />
        )}
      </button>
      {(!collapsible || expanded) && <div className="divide-y divide-slate-100">{children}</div>}
    </div>
  );
}

function InfoRow({
  icon,
  label,
  value,
  copyable,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | null | undefined;
  copyable?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!value || !copyable) return;
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <span className="text-slate-400 shrink-0">{icon}</span>
      <span className="text-sm text-slate-500 w-36 shrink-0">{label}</span>
      <span className="text-sm text-slate-900 flex-1">{value || '—'}</span>
      {copyable && value && (
        <button
          onClick={handleCopy}
          className="text-xs text-blue-500 hover:text-blue-700 shrink-0 transition-colors"
        >
          {copied ? 'Скопировано' : 'Копировать'}
        </button>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status?: string }) {
  if (!status) return null;
  const config: Record<string, { label: string; className: string }> = {
    ACTIVE: { label: 'Действующая', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    LIQUIDATING: { label: 'Ликвидируется', className: 'bg-amber-50 text-amber-700 border-amber-200' },
    LIQUIDATED: { label: 'Ликвидирована', className: 'bg-red-50 text-red-700 border-red-200' },
    REORGANIZING: { label: 'Реорганизуется', className: 'bg-amber-50 text-amber-700 border-amber-200' },
    BANKRUPT: { label: 'Банкрот', className: 'bg-red-50 text-red-700 border-red-200' },
  };
  const c = config[status] || { label: status, className: 'bg-slate-50 text-slate-600 border-slate-200' };
  return (
    <span className={`inline-flex px-2.5 py-0.5 rounded text-xs font-medium border ${c.className}`}>
      {c.label}
    </span>
  );
}

function FinanceBlock({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`rounded-lg p-3 ${highlight ? 'bg-red-50' : 'bg-slate-50'}`}>
      <div className={`text-xs mb-1 ${highlight ? 'text-red-400' : 'text-slate-400'}`}>{label}</div>
      <div className={`text-sm font-semibold ${highlight ? 'text-red-700' : 'text-slate-900'}`}>{value}</div>
    </div>
  );
}

function AuthorityRow({ label, code, name, address }: { label: string; code: string; name: string; address: string | null }) {
  return (
    <div className="px-4 py-3">
      <div className="text-xs text-slate-400 mb-1">{label}</div>
      <div className="text-sm text-slate-900">{name}</div>
      <div className="text-xs text-slate-500 mt-0.5">Код: {code}</div>
      {address && <div className="text-xs text-slate-400 mt-0.5">{address}</div>}
    </div>
  );
}

function QuickFact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-xs text-slate-400">{label}</span>
      <span className="text-sm text-slate-900 font-medium">{value || '—'}</span>
    </div>
  );
}
