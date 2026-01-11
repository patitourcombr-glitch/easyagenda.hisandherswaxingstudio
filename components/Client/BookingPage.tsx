
import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AppData, Service, Booking } from '../../types';
import { formatDurationLabel, WEEKDAYS_EN } from '../../constants';

interface BookingPageProps {
  data: AppData;
  onUpdate: (data: AppData) => void;
}

const BookingPage: React.FC<BookingPageProps> = ({ data, onUpdate }) => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [clientInfo, setClientInfo] = useState({ name: '', email: '', phone: '', birthday: '' });

  const isValidSlug = data.business.slug === slug || (slug === 'default' || slug === 'preview');

  if (!isValidSlug && data.isSetupComplete) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-10 text-center">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">404 - Business Not Found</h1>
        <p className="text-gray-500">The link you followed may be broken or the business has changed its slug.</p>
        <button onClick={() => navigate('/')} className="mt-6 text-blue-600 font-medium">Back to Home</button>
      </div>
    );
  }

  const primaryColor = data.business.primaryColor || '#00CFFF';

  const availableDates = useMemo(() => {
    const dates = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < 15; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const dayOfWeek = d.getDay();
      
      if (data.schedule[dayOfWeek]?.active) {
        const dateStr = d.toISOString().split('T')[0];
        dates.push({
          fullDate: dateStr,
          dayNum: d.getDate(),
          weekday: WEEKDAYS_EN[dayOfWeek].substring(0, 3)
        });
      }
    }
    return dates;
  }, [data.schedule]);

  const availableSlots = useMemo(() => {
    if (!selectedDate || !selectedService) return [];
    
    const dateObj = new Date(selectedDate + 'T00:00');
    const dayOfWeek = dateObj.getDay();
    const config = data.schedule[dayOfWeek];

    if (!config || !config.active) return [];

    const timeToMin = (t: string) => {
      const [h, m] = t.split(':').map(Number);
      return h * 60 + m;
    };

    const slots = [];
    const totalStartMinutes = timeToMin(config.start);
    const totalEndMinutes = timeToMin(config.end);
    const serviceDuration = selectedService.duration;

    const dayBookings = data.bookings.filter(b => b.date === selectedDate && b.status !== 'cancelled');

    let currentMinutes = totalStartMinutes;

    while (currentMinutes + serviceDuration <= totalEndMinutes) {
      const slotStart = currentMinutes;
      const slotEnd = currentMinutes + serviceDuration;

      const isOccupied = dayBookings.some(b => {
        const bookedService = data.services.find(s => s.id === b.serviceId);
        if (!bookedService) return false;
        const bStart = timeToMin(b.time);
        const bEnd = bStart + bookedService.duration;
        return slotStart < bEnd && bStart < slotEnd;
      });

      if (!isOccupied) {
        const h = Math.floor(currentMinutes / 60);
        const m = currentMinutes % 60;
        slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
      }
      
      currentMinutes += 30; 
    }
    
    return slots;
  }, [selectedDate, selectedService, data.schedule, data.bookings, data.services]);

  const formatBirthday = (value: string) => {
    const nums = value.replace(/\D/g, '');
    if (nums.length <= 2) return nums;
    return `${nums.slice(0, 2)}/${nums.slice(2, 4)}`;
  };

  const formatPhone = (value: string) => {
    const nums = value.replace(/\D/g, '');
    return nums.slice(0, 11);
  };

  const isEmailValid = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const isFormValid = useMemo(() => {
    const { name, email, phone, birthday } = clientInfo;
    const phoneDigits = phone.replace(/\D/g, '');
    const birthdayValid = birthday.length === 5;
    const phoneValid = phoneDigits.length >= 10;
    const emailValid = isEmailValid(email);
    
    return name.trim().length > 2 && birthdayValid && phoneValid && emailValid;
  }, [clientInfo]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;

    const newBooking: Booking = {
      id: Math.random().toString(36).substr(2, 9),
      serviceId: selectedService?.id || '',
      clientName: clientInfo.name,
      clientEmail: clientInfo.email,
      clientPhone: clientInfo.phone,
      clientBirthday: clientInfo.birthday,
      date: selectedDate,
      time: selectedTime,
      status: 'confirmed', 
      createdAt: new Date().toISOString()
    };

    onUpdate({ ...data, bookings: [...data.bookings, newBooking] });
    setStep(5);
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-gray-900 pb-10 flex flex-col items-center">
      <div className="w-full h-1.5 fixed top-0 z-50" style={{ backgroundColor: primaryColor }} />

      <header className="bg-black w-full pt-16 pb-12 px-6 text-center shadow-lg relative overflow-hidden">
        <div className="max-w-md mx-auto relative z-10">
          <div className="w-24 h-24 rounded-full bg-white mx-auto mb-6 flex items-center justify-center overflow-hidden border-4 border-white shadow-xl animate-fadeIn">
            {data.business.logo ? (
              <img src={data.business.logo} alt="Logo" className="w-full h-full object-cover" />
            ) : (
              <div className="text-black font-bold text-3xl uppercase">{data.business.name ? data.business.name.charAt(0) : 'E'}</div>
            )}
          </div>
          <h1 className="text-2xl font-bold text-white uppercase tracking-tight mb-1">{data.business.name || 'Your Business Name'}</h1>
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-[0.3em]">Premium Experience</p>
        </div>
      </header>

      <div className="max-w-md w-full -mt-8 px-4 relative z-20">
        <div className="bg-white rounded-[2.5rem] shadow-2xl overflow-hidden animate-slideUp">
          <div className="p-8">
            {step === 1 && (
              <div className="space-y-8 animate-fadeIn">
                <div className="bg-gray-50 p-6 rounded-[2rem] border border-gray-100 text-center italic text-sm text-gray-500 leading-relaxed">
                   "You're in the right place to schedule your service quickly and easily. Choose the best date and time."
                </div>
                <div className="space-y-4">
                  <h3 className="text-[11px] font-bold uppercase tracking-widest text-gray-300 text-center mb-2">Available Services</h3>
                  {data.services.length === 0 ? (
                    <div className="py-10 text-center text-gray-400 italic">No services available.</div>
                  ) : (
                    data.services.map(s => (
                      <button
                        key={s.id}
                        onClick={() => { setSelectedService(s); setStep(2); }}
                        className="w-full p-6 rounded-[1.5rem] border border-gray-100 bg-white text-left hover:border-blue-400 transition-all shadow-sm hover:shadow-md active:scale-[0.98]"
                      >
                        <div className="flex flex-col gap-1 w-full">
                          <div className="flex justify-between items-start">
                             <div className="flex-1 pr-4">
                                <div className="font-bold text-gray-900 uppercase tracking-tight text-sm leading-tight">{s.name}</div>
                                <div className="text-[10px] text-gray-400 font-bold uppercase mt-1">{formatDurationLabel(s.duration).toUpperCase()}</div>
                             </div>
                             <div className="text-lg font-bold text-gray-900">${s.price}</div>
                          </div>
                          {s.description && (
                            <div className="mt-3 pt-3 border-t border-gray-50">
                              <p className="text-[11px] text-gray-500 italic leading-relaxed">{s.description}</p>
                            </div>
                          )}
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6 animate-fadeIn">
                <button onClick={() => setStep(1)} className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1 hover:text-gray-600 mb-4">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                  Back to Services
                </button>
                <h2 className="text-2xl font-bold tracking-tight">Choose a Date</h2>
                <div className="grid grid-cols-4 gap-3">
                  {availableDates.map(date => (
                    <button
                      key={date.fullDate}
                      onClick={() => { setSelectedDate(date.fullDate); setStep(3); }}
                      className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-all ${selectedDate === date.fullDate ? 'bg-black text-white border-black shadow-lg scale-105' : 'bg-gray-50 border-gray-100 text-gray-600 hover:bg-white hover:border-blue-300'}`}
                    >
                      <span className="text-[10px] uppercase font-bold tracking-tighter mb-1">{date.weekday}</span>
                      <span className="text-lg font-bold">{date.dayNum}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6 animate-fadeIn">
                <button onClick={() => setStep(2)} className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1 hover:text-gray-600 mb-4">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                  Back to Dates
                </button>
                <div className="mb-4">
                  <h2 className="text-2xl font-bold tracking-tight">Select Time</h2>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">
                    {new Date(selectedDate + 'T00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-3 max-h-[400px] overflow-y-auto pr-2">
                  {availableSlots.length === 0 ? (
                    <div className="col-span-3 py-10 text-center text-gray-400 italic text-xs">No available slots for this duration on this day.</div>
                  ) : (
                    availableSlots.map(slot => (
                      <button
                        key={slot}
                        onClick={() => { setSelectedTime(slot); setStep(4); }}
                        className={`py-3 rounded-xl text-xs font-bold tracking-wider transition-all ${selectedTime === slot ? 'bg-black text-white shadow-lg' : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-100'}`}
                      >
                        {slot}
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}

            {step === 4 && (
              <form onSubmit={handleSubmit} className="space-y-6 animate-fadeIn">
                <button onClick={() => setStep(3)} className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1 hover:text-gray-600 mb-4">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                  Back to Time
                </button>
                <h2 className="text-2xl font-bold tracking-tight">Final Details</h2>
                
                <div className="bg-gray-50 p-5 rounded-2xl border border-gray-100 mb-6">
                  <div className="text-[9px] uppercase font-bold text-gray-400 mb-1 tracking-widest">Booking Summary</div>
                  <div className="text-sm font-bold uppercase tracking-tight">{selectedService?.name}</div>
                  <div className="text-[11px] text-gray-500 mt-1 font-medium">
                    {new Date(selectedDate + 'T00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} at {selectedTime}
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold text-gray-300 uppercase block mb-1 tracking-widest">Full Name</label>
                    <input required type="text" value={clientInfo.name} onChange={(e) => setClientInfo({ ...clientInfo, name: e.target.value.toUpperCase() })} className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-4 focus:outline-none focus:ring-1 focus:ring-blue-200 font-bold text-sm uppercase" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-bold text-gray-300 uppercase block mb-1 tracking-widest">Birthday (DD/MM)</label>
                      <input 
                        required 
                        type="text" 
                        placeholder="00/00" 
                        maxLength={5}
                        value={clientInfo.birthday} 
                        onChange={(e) => setClientInfo({ ...clientInfo, birthday: formatBirthday(e.target.value) })} 
                        className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-4 focus:outline-none font-bold text-sm" 
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-gray-300 uppercase block mb-1 tracking-widest">Phone</label>
                      <input 
                        required 
                        type="tel" 
                        placeholder="Digits only"
                        value={clientInfo.phone} 
                        onChange={(e) => setClientInfo({ ...clientInfo, phone: formatPhone(e.target.value) })} 
                        className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-4 focus:outline-none font-bold text-sm" 
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-gray-300 uppercase block mb-1 tracking-widest">Email Address</label>
                    <input 
                      required 
                      type="email" 
                      value={clientInfo.email} 
                      onChange={(e) => setClientInfo({ ...clientInfo, email: e.target.value.toUpperCase() })} 
                      className={`w-full bg-gray-50 border rounded-2xl px-5 py-4 focus:outline-none text-sm font-bold uppercase ${clientInfo.email && !isEmailValid(clientInfo.email) ? 'border-red-200' : 'border-gray-100'}`} 
                    />
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={!isFormValid}
                  className={`w-full py-5 rounded-2xl font-bold text-white shadow-2xl transition transform active:scale-95 uppercase tracking-[0.2em] text-xs ${isFormValid ? 'bg-black opacity-100 scale-100' : 'bg-gray-300 cursor-not-allowed opacity-70 scale-100'}`}
                >
                  Confirm Appointment
                </button>
              </form>
            )}

            {step === 5 && (
              <div className="py-10 text-center animate-fadeIn">
                <div className="w-24 h-24 bg-[#00E6A8]/10 text-[#00E6A8] rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
                  <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                </div>
                <h2 className="text-3xl font-bold tracking-tight mb-4">Success!</h2>
                <p className="text-gray-400 mb-10 px-6 text-sm leading-relaxed">Your request has been sent. We'll contact you shortly for confirmation.</p>
                <div className="space-y-3">
                  <button onClick={() => setStep(1)} className="w-full py-4 rounded-2xl border-2 border-gray-100 text-gray-600 font-bold hover:bg-gray-50 transition uppercase tracking-widest text-[10px]">
                    New Appointment
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
        
        <p className="mt-12 text-center text-gray-300 text-[10px] flex items-center justify-center gap-1 font-bold tracking-widest uppercase">
          Powered by <span className="text-gray-400">EASY AGENDA</span>
        </p>
      </div>
    </div>
  );
};

export default BookingPage;
