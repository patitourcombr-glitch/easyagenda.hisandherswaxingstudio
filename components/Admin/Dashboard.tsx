
import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppData, Booking, Service } from '../../types';
import { COLORS } from '../../constants';

interface DashboardProps {
  data: AppData;
  onUpdate: (data: AppData) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ data, onUpdate }) => {
  const [filter, setFilter] = useState<'today' | 'week' | 'month' | 'history'>('today');
  const [search, setSearch] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [copyFeedback, setCopyFeedback] = useState(false);
  const navigate = useNavigate();

  const getLocalDateString = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  useEffect(() => {
    setIsSyncing(true);
    const timer = setTimeout(() => setIsSyncing(false), 2000);
    return () => clearTimeout(timer);
  }, [data.bookings.length]);

  const stats = useMemo(() => {
    const todayStr = getLocalDateString();
    const now = new Date();
    const nextWeekDate = new Date();
    nextWeekDate.setDate(now.getDate() + 7);
    
    const year = nextWeekDate.getFullYear();
    const month = String(nextWeekDate.getMonth() + 1).padStart(2, '0');
    const day = String(nextWeekDate.getDate()).padStart(2, '0');
    const nextWeekStr = `${year}-${month}-${day}`;
    
    return {
      todayCount: data.bookings.filter(b => b.date === todayStr && b.status !== 'cancelled').length,
      weekCount: data.bookings.filter(b => b.date >= todayStr && b.date <= nextWeekStr && b.status !== 'cancelled').length
    };
  }, [data.bookings]);

  const filteredBookings = useMemo(() => {
    const todayStr = getLocalDateString();
    const format = (d: Date) => {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    };

    const weekAhead = new Date(); weekAhead.setDate(new Date().getDate() + 7);
    const monthAhead = new Date(); monthAhead.setDate(new Date().getDate() + 30);
    const nextWeekStr = format(weekAhead);
    const nextMonthStr = format(monthAhead);

    let list = [...data.bookings];

    if (filter === 'today') list = list.filter(b => b.date === todayStr);
    else if (filter === 'week') list = list.filter(b => b.date >= todayStr && b.date <= nextWeekStr);
    else if (filter === 'month') list = list.filter(b => b.date >= todayStr && b.date <= nextMonthStr);

    if (search) {
      const s = search.toLowerCase();
      list = list.filter(b => 
        b.clientName.toLowerCase().includes(s) || 
        b.clientEmail.toLowerCase().includes(s) || 
        b.clientPhone.toLowerCase().includes(s) ||
        (b.clientBirthday && b.clientBirthday.includes(s))
      );
    }

    if (filter === 'history') {
      return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    return list.sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));
  }, [data.bookings, filter, search]);

  const updateBookingStatus = (id: string, status: Booking['status']) => {
    const updated = data.bookings.map(b => b.id === id ? { ...b, status } : b);
    onUpdate({ ...data, bookings: updated });
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBooking) return;
    const updated = data.bookings.map(b => b.id === editingBooking.id ? editingBooking : b);
    onUpdate({ ...data, bookings: updated });
    setEditingBooking(null);
  };

  const copyBookingLink = () => {
    const slug = data.business.slug || 'default';
    const url = `${window.location.origin}${window.location.pathname}#/booking/${slug}`;
    navigator.clipboard.writeText(url);
    setCopyFeedback(true);
    setTimeout(() => setCopyFeedback(false), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-10 animate-fadeIn">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-4xl font-bold text-white mb-1">Painel Administrativo</h1>
          <div className="flex items-center gap-2">
            <p className="text-gray-400">Olá, bem-vindo de volta ao {data.business.name || 'HIS AND HERS'}</p>
            {isSyncing && <div className="h-2 w-2 rounded-full bg-[#00CFFF] animate-pulse" />}
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <button onClick={() => navigate('/setup')} className="flex items-center gap-2 bg-[#112D3A] border border-[#1A3E50] px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-[#1A3E50] transition text-white/80 active:scale-95">
            <svg className="w-4 h-4 text-[#00CFFF]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            Configurações
          </button>
          <button onClick={() => { navigate(`/booking/${data.business.slug || 'default'}`); }} className="bg-[#00CFFF] text-black font-bold px-8 py-2.5 rounded-xl text-sm hover:scale-105 transition shadow-lg shadow-[#00CFFF]/40 uppercase tracking-tight active:scale-95">
            Ver Página Pública
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <StatCard title="AGENDAMENTOS HOJE" value={stats.todayCount} color={COLORS.primary} />
        <StatCard title="PRÓXIMOS 7 DIAS" value={stats.weekCount} color="#A78BFA" />
        
        <div className="bg-[#112D3A] p-8 rounded-2xl border border-[#1A3E50] shadow-lg flex flex-col justify-between">
          <div>
            <div className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] mb-2">LINK DE VENDAS ATIVO</div>
            <div className="text-xs text-white/90 font-bold break-all mb-4">
              Final: <span className="text-gray-400">/book/{data.business.slug || 'default'}</span>
            </div>
          </div>
          <button 
            onClick={copyBookingLink}
            className={`w-full py-3 rounded-xl font-bold uppercase tracking-widest text-[10px] transition-all border ${copyFeedback ? 'bg-[#00E6A8] text-black border-[#00E6A8]' : 'bg-transparent text-[#00CFFF] border-[#00CFFF]/30 hover:bg-[#00CFFF] hover:text-black hover:border-[#00CFFF]'}`}
          >
            {copyFeedback ? 'COPIADO!' : 'COPIAR LINK URL'}
          </button>
        </div>
      </div>

      <div className="bg-[#112D3A] rounded-2xl border border-[#1A3E50] overflow-hidden shadow-xl">
        <div className="p-6 border-b border-[#1A3E50] flex flex-col md:flex-row justify-between gap-4">
          <div className="flex bg-[#0A1E29] rounded-lg p-1 overflow-x-auto whitespace-nowrap">
            {['today', 'week', 'month', 'history'].map((t) => (
              <button key={t} onClick={() => setFilter(t as any)} className={`px-4 py-2 rounded-md text-xs font-bold transition uppercase ${filter === t ? 'bg-[#1A3E50] text-[#00CFFF]' : 'text-gray-500 hover:text-gray-300'}`}>
                {t === 'today' ? 'Hoje' : t === 'week' ? 'Semana' : t === 'month' ? 'Mês' : 'Histórico'}
              </button>
            ))}
          </div>
          <div className="relative">
            <input type="text" placeholder="Nome, contato ou niver..." value={search} onChange={(e) => setSearch(e.target.value)} className="bg-[#0A1E29] border border-[#1A3E50] rounded-xl pl-10 pr-4 py-2 text-sm text-white w-full md:w-64 focus:outline-none focus:ring-1 focus:ring-[#00CFFF]" />
            <svg className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse">
            <thead className="bg-[#0D2531]">
              <tr className="text-left text-[10px] text-gray-500 uppercase tracking-widest font-bold">
                <th className="px-6 py-5 bg-[#0D2531] whitespace-nowrap border-b border-[#1A3E50]">DATA/HORA</th>
                <th className="px-6 py-5 bg-[#0D2531] whitespace-nowrap border-b border-[#1A3E50]">CLIENTE / CONTATO</th>
                <th className="px-6 py-5 bg-[#0D2531] whitespace-nowrap border-b border-[#1A3E50]">SERVIÇO / VALOR</th>
                <th className="px-6 py-5 bg-[#0D2531] whitespace-nowrap border-b border-[#1A3E50]">STATUS</th>
                <th className="px-6 py-5 bg-[#0D2531] whitespace-nowrap border-b border-[#1A3E50] text-right">AÇÕES</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1A3E50]">
              {filteredBookings.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-20 text-center text-gray-500 italic">Nenhum agendamento encontrado.</td></tr>
              ) : (
                filteredBookings.map((b) => {
                  const s = data.services.find(ser => ser.id === b.serviceId);
                  return (
                    <tr key={b.id} className="hover:bg-[#1A3E50]/20 transition animate-fadeIn">
                      <td className="px-6 py-5">
                        <div className="text-sm font-medium text-white">{new Date(b.date + 'T00:00').toLocaleDateString('pt-BR')}</div>
                        <div className="text-xs text-[#00CFFF] font-bold">{b.time}</div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="text-sm font-bold text-white uppercase tracking-tight">{b.clientName}</div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <div className="text-[10px] text-gray-500 font-medium">{b.clientPhone}</div>
                          {b.clientBirthday && <div className="text-[10px] text-[#00E6A8] font-bold">🎂 {b.clientBirthday}</div>}
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="text-sm font-medium text-gray-300 uppercase tracking-tighter leading-tight">{s?.name || 'Serviço'}</div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[9px] text-gray-500 font-bold uppercase">{s?.duration} MIN</span>
                          <span className="text-[11px] text-[#00E6A8] font-black tracking-tight">${s?.price || 0}</span>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <StatusBadge status={b.status} />
                      </td>
                      <td className="px-6 py-5 text-right">
                        <div className="flex justify-end gap-2">
                          <button onClick={() => setEditingBooking(b)} className="p-2 bg-blue-400/10 text-blue-400 rounded-lg hover:bg-blue-400/20 transition active:scale-90" title="Editar Dados">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                          </button>
                          
                          {/* Ação de Cancelar: Disponível apenas se não estiver cancelado */}
                          {b.status !== 'cancelled' ? (
                            <button onClick={() => updateBookingStatus(b.id, 'cancelled')} className="p-2 bg-red-400/10 text-red-400 rounded-lg hover:bg-red-400/20 transition active:scale-90" title="Cancelar Agendamento">
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                          ) : (
                            <button onClick={() => updateBookingStatus(b.id, 'confirmed')} className="p-2 bg-[#00E6A8]/10 text-[#00E6A8] rounded-lg hover:bg-[#00E6A8]/20 transition active:scale-90" title="Re-agendar">
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editingBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#112D3A] w-full max-w-lg rounded-3xl border border-[#1A3E50] shadow-2xl overflow-hidden animate-slideUp">
            <div className="p-6 border-b border-[#1A3E50] flex justify-between items-center bg-[#0D2531]">
              <h3 className="text-lg font-bold text-white uppercase tracking-tight">Editar Agendamento</h3>
              <button onClick={() => setEditingBooking(null)} className="text-gray-500 hover:text-white transition">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block mb-1">Nome do Cliente</label>
                  <input type="text" value={editingBooking.clientName} onChange={e => setEditingBooking({...editingBooking, clientName: e.target.value.toUpperCase()})} className="w-full bg-[#0A1E29] border border-[#1A3E50] rounded-xl px-4 py-3 text-white text-sm focus:ring-1 focus:ring-[#00CFFF] outline-none" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block mb-1">Telefone</label>
                    <input type="text" value={editingBooking.clientPhone} onChange={e => setEditingBooking({...editingBooking, clientPhone: e.target.value})} className="w-full bg-[#0A1E29] border border-[#1A3E50] rounded-xl px-4 py-3 text-white text-sm focus:ring-1 focus:ring-[#00CFFF] outline-none" />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block mb-1">Aniversário (DD/MM)</label>
                    <input type="text" value={editingBooking.clientBirthday} onChange={e => setEditingBooking({...editingBooking, clientBirthday: e.target.value})} className="w-full bg-[#0A1E29] border border-[#1A3E50] rounded-xl px-4 py-3 text-white text-sm focus:ring-1 focus:ring-[#00CFFF] outline-none" placeholder="00/00" />
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block mb-1">Serviço</label>
                  <select value={editingBooking.serviceId} onChange={e => setEditingBooking({...editingBooking, serviceId: e.target.value})} className="w-full bg-[#0A1E29] border border-[#1A3E50] rounded-xl px-4 py-3 text-white text-sm focus:ring-1 focus:ring-[#00CFFF] appearance-none">
                    {data.services.map(s => <option key={s.id} value={s.id}>{s.name.toUpperCase()} - ${s.price}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block mb-1">Data</label>
                    <input type="date" value={editingBooking.date} onChange={e => setEditingBooking({...editingBooking, date: e.target.value})} className="w-full bg-[#0A1E29] border border-[#1A3E50] rounded-xl px-4 py-3 text-white text-sm focus:ring-1 focus:ring-[#00CFFF] outline-none" />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block mb-1">Hora</label>
                    <input type="time" value={editingBooking.time} onChange={e => setEditingBooking({...editingBooking, time: e.target.value})} className="w-full bg-[#0A1E29] border border-[#1A3E50] rounded-xl px-4 py-3 text-white text-sm focus:ring-1 focus:ring-[#00CFFF] outline-none" />
                  </div>
                </div>
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setEditingBooking(null)} className="flex-1 py-4 bg-transparent border border-[#1A3E50] text-gray-400 font-bold rounded-2xl hover:text-white transition uppercase text-[10px] tracking-widest">Cancelar</button>
                <button type="submit" className="flex-1 py-4 bg-[#00CFFF] text-black font-bold rounded-2xl hover:scale-105 transition uppercase text-[10px] tracking-widest shadow-lg shadow-[#00CFFF]/20">Salvar Alterações</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard: React.FC<{ title: string; value: string | number; color: string }> = ({ title, value, color }) => (
  <div className="bg-[#112D3A] p-8 rounded-2xl border border-[#1A3E50] shadow-lg">
    <div className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] mb-2">{title}</div>
    <div className="text-5xl font-bold" style={{ color }}>{value}</div>
  </div>
);

const StatusBadge: React.FC<{ status: Booking['status'] }> = ({ status }) => {
  const config = {
    pending: { label: 'AGENDADO', class: 'bg-[#00E6A8]/10 text-[#00E6A8]' },
    confirmed: { label: 'AGENDADO', class: 'bg-[#00E6A8]/10 text-[#00E6A8]' },
    cancelled: { label: 'CANCELADO', class: 'bg-red-400/10 text-red-400' }
  }[status];

  return (
    <span className={`px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-widest ${config.class}`}>
      {config.label}
    </span>
  );
};

export default Dashboard;
