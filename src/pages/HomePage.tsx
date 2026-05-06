import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../lib/auth';
import { useRouter } from '../lib/router';
import { searchCompanies, type DaDataSuggestion } from '../lib/api';
import { Search, Building2, Loader2, AlertCircle, Shield, TrendingUp, Clock } from 'lucide-react';

export default function HomePage() {
  const { user } = useAuth();
  const { navigate } = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<DaDataSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = async (searchQuery?: string) => {
    const q = searchQuery ?? query;
    if (!q.trim()) return;

    if (!user) {
      navigate('/login');
      return;
    }

    setLoading(true);
    setError(null);
    setShowResults(true);

    try {
      const data = await searchCompanies(q.trim());
      setResults(data.suggestions ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка поиска');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (value: string) => {
    setQuery(value);
    setShowDropdown(value.length >= 2);

    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (value.length >= 2 && user) {
      debounceRef.current = setTimeout(async () => {
        try {
          const data = await searchCompanies(value, 5);
          setResults(data.suggestions ?? []);
        } catch {
          // silent fail for suggestions
        }
      }, 300);
    }
  };

  const handleSelectResult = (suggestion: DaDataSuggestion) => {
    setShowDropdown(false);
    navigate(`/company/${suggestion.data.inn}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch();
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-blue-900 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-20 w-96 h-96 bg-cyan-500 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-36">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full text-blue-300 text-sm mb-6">
              <Shield className="w-4 h-4" />
              Актуальные данные на каждый день
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white tracking-tight leading-tight">
              Проверка контрагентов
              <span className="block text-blue-400 mt-2">за считанные секунды</span>
            </h1>

            <p className="mt-6 text-lg text-slate-300 max-w-xl mx-auto leading-relaxed">
              Информация о компаниях и ИП из ЕГРЮЛ/ЕГРИП.
              Проверьте благонадёжность контрагента перед сделкой.
            </p>

            {/* Search Bar */}
            <div ref={searchRef} className="mt-10 relative max-w-2xl mx-auto">
              <form onSubmit={handleSubmit}>
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => handleInputChange(e.target.value)}
                    onFocus={() => results.length > 0 && setShowDropdown(true)}
                    placeholder="ИНН, ОГРН, название компании или ФИО..."
                    className="w-full pl-12 pr-32 py-4 bg-white rounded-xl text-slate-900 placeholder:text-slate-400 text-base shadow-xl shadow-black/20 border-0 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                  />
                  <button
                    type="submit"
                    className="absolute right-2 top-1/2 -translate-y-1/2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
                  >
                    Найти
                  </button>
                </div>
              </form>

              {/* Dropdown suggestions */}
              {showDropdown && results.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden z-50">
                  {results.map((s, i) => (
                    <button
                      key={`${s.data.inn}-${i}`}
                      onClick={() => handleSelectResult(s)}
                      className="w-full px-4 py-3 flex items-start gap-3 hover:bg-slate-50 transition-colors text-left border-b border-slate-100 last:border-0"
                    >
                      <Building2 className="w-5 h-5 text-slate-400 mt-0.5 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-slate-900 truncate">
                          {s.data.name.short_with_opf || s.value}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          ИНН: {s.data.inn}
                          {s.data.kpp && ` / КПП: ${s.data.kpp}`}
                          {' '} — {s.data.address?.value || 'Адрес не указан'}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {!user && (
              <p className="mt-4 text-sm text-slate-400">
                <button onClick={() => navigate('/login')} className="text-blue-400 hover:text-blue-300 underline">
                  Войдите
                </button>
                {' '}или{' '}
                <button onClick={() => navigate('/register')} className="text-blue-400 hover:text-blue-300 underline">
                  зарегистрируйтесь
                </button>
                , чтобы начать поиск
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <FeatureCard
            icon={<Shield className="w-6 h-6" />}
            title="Данные ЕГРЮЛ/ЕГРИП"
            description="Актуальная информация из государственных реестров. Обновляется ежедневно."
          />
          <FeatureCard
            icon={<TrendingUp className="w-6 h-6" />}
            title="Финансовые показатели"
            description="Налоги, доходы и расходы компаний. Оценка финансовой устойчивости."
          />
          <FeatureCard
            icon={<Clock className="w-6 h-6" />}
            title="Мгновенная проверка"
            description="Результаты поиска за доли секунды. Проверяйте контрагентов прямо на встрече."
          />
        </div>
      </section>

      {/* Search Results */}
      {showResults && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <h2 className="text-lg font-semibold text-slate-900">
                Результаты поиска
                {query && <span className="text-slate-400 font-normal ml-2">«{query}»</span>}
              </h2>
            </div>

            {loading && (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
              </div>
            )}

            {error && (
              <div className="flex items-center gap-3 px-6 py-8 text-red-600">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            {!loading && !error && results.length === 0 && (
              <div className="text-center py-16 text-slate-500">
                <Building2 className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                <p>По вашему запросу ничего не найдено</p>
                <p className="text-sm mt-1">Попробуйте изменить поисковый запрос</p>
              </div>
            )}

            {!loading && results.length > 0 && (
              <div className="divide-y divide-slate-100">
                {results.map((s, i) => (
                  <button
                    key={`${s.data.inn}-${i}`}
                    onClick={() => navigate(`/company/${s.data.inn}`)}
                    className="w-full px-6 py-4 flex items-start gap-4 hover:bg-slate-50 transition-colors text-left group"
                  >
                    <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 group-hover:bg-blue-50 transition-colors">
                      <Building2 className="w-5 h-5 text-slate-400 group-hover:text-blue-500 transition-colors" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-slate-900 group-hover:text-blue-600 transition-colors">
                        {s.data.name.short_with_opf || s.value}
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        {s.data.name.full_with_opf}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-slate-500">
                        <span>ИНН: {s.data.inn}</span>
                        {s.data.kpp && <span>КПП: {s.data.kpp}</span>}
                        {s.data.ogrn && <span>ОГРН: {s.data.ogrn}</span>}
                        <StatusBadge status={s.data.state?.status} />
                      </div>
                      {s.data.address && (
                        <div className="text-xs text-slate-400 mt-1 truncate">
                          {s.data.address.value}
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="p-6 bg-white rounded-xl border border-slate-200 hover:border-blue-200 hover:shadow-md transition-all group">
      <div className="w-12 h-12 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-4 group-hover:bg-blue-100 transition-colors">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-slate-900 mb-2">{title}</h3>
      <p className="text-sm text-slate-500 leading-relaxed">{description}</p>
    </div>
  );
}

function StatusBadge({ status }: { status?: string }) {
  if (!status) return null;
  const config: Record<string, { label: string; className: string }> = {
    ACTIVE: { label: 'Действующая', className: 'bg-emerald-50 text-emerald-700' },
    LIQUIDATING: { label: 'Ликвидируется', className: 'bg-amber-50 text-amber-700' },
    LIQUIDATED: { label: 'Ликвидирована', className: 'bg-red-50 text-red-700' },
    REORGANIZING: { label: 'Реорганизуется', className: 'bg-amber-50 text-amber-700' },
    BANKRUPT: { label: 'Банкрот', className: 'bg-red-50 text-red-700' },
  };
  const c = config[status] || { label: status, className: 'bg-slate-50 text-slate-600' };
  return (
    <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${c.className}`}>
      {c.label}
    </span>
  );
}
