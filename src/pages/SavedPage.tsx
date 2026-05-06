import { useEffect, useState } from 'react';
import { useAuth } from '../lib/auth';
import { useRouter } from '../lib/router';
import { supabase } from '../lib/supabase';
import { BookmarkPlus, Trash2, Building2, Loader2, MapPin } from 'lucide-react';

interface SavedCompany {
  id: string;
  inn: string;
  company_name: string;
  ogrn: string;
  address: string;
  created_at: string;
}

export default function SavedPage() {
  const { user } = useAuth();
  const { navigate } = useRouter();
  const [companies, setCompanies] = useState<SavedCompany[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) loadSaved();
  }, [user]);

  async function loadSaved() {
    if (!user) return;
    const { data } = await supabase
      .from('saved_companies')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    setCompanies(data ?? []);
    setLoading(false);
  }

  async function removeSaved(id: string) {
    await supabase.from('saved_companies').delete().eq('id', id);
    setCompanies((prev) => prev.filter((c) => c.id !== id));
  }

  if (!user) {
    navigate('/login');
    return null;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center gap-3 mb-6">
        <BookmarkPlus className="w-6 h-6 text-blue-600" />
        <h1 className="text-2xl font-bold text-slate-900">Избранные компании</h1>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
      ) : companies.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-slate-200">
          <BookmarkPlus className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500">У вас пока нет избранных компаний</p>
          <button
            onClick={() => navigate('/')}
            className="mt-4 px-4 py-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            Найти компанию
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="divide-y divide-slate-100">
            {companies.map((c) => (
              <div key={c.id} className="flex items-start gap-4 px-6 py-4 hover:bg-slate-50 transition-colors group">
                <button
                  onClick={() => navigate(`/company/${c.inn}`)}
                  className="flex items-start gap-4 flex-1 min-w-0 text-left"
                >
                  <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 group-hover:bg-blue-50 transition-colors">
                    <Building2 className="w-5 h-5 text-slate-400 group-hover:text-blue-500 transition-colors" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                      {c.company_name}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">ИНН: {c.inn}{c.ogrn && ` | ОГРН: ${c.ogrn}`}</div>
                    {c.address && (
                      <div className="flex items-center gap-1 text-xs text-slate-400 mt-1 truncate">
                        <MapPin className="w-3 h-3 shrink-0" />
                        {c.address}
                      </div>
                    )}
                  </div>
                </button>
                <button
                  onClick={() => removeSaved(c.id)}
                  className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors shrink-0"
                  title="Удалить из избранного"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
