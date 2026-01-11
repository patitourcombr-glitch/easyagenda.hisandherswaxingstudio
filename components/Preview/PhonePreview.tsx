
import React from 'react';
import { AppData } from '../../types';
import { formatDurationLabel } from '../../constants';

interface PhonePreviewProps {
  data: AppData;
}

const PhonePreview: React.FC<PhonePreviewProps> = ({ data }) => {
  const primaryColor = data.business.primaryColor || '#00CFFF';

  return (
    <div className="relative w-[300px] h-[600px] bg-black rounded-[3rem] border-8 border-[#1A3E50] overflow-hidden shadow-2xl">
      {/* Brand highlight at very top */}
      <div className="absolute top-0 left-0 right-0 h-1 z-30" style={{ backgroundColor: primaryColor }} />
      
      {/* Notch */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-black rounded-b-2xl z-20" />
      
      {/* Content */}
      <div className="absolute inset-0 bg-[#F9FAFB] overflow-y-auto overflow-x-hidden flex flex-col text-gray-900">
        {/* Mock Premium Header - Dynamic Background */}
        <div className="pt-12 pb-8 px-6 text-center shadow-xl transition-colors duration-500" style={{ backgroundColor: primaryColor }}>
          <div className="w-16 h-16 rounded-full bg-white mx-auto mb-4 flex items-center justify-center overflow-hidden border-2 border-white/20">
            {data.business.logo ? (
              <img src={data.business.logo} alt="Logo" className="w-full h-full object-cover" />
            ) : (
              <img src="https://i.ibb.co/kVnsZZdy/cone-calend-rio-azul.png" alt="App Logo" className="w-8 h-8 object-contain" />
            )}
          </div>
          <h4 className="font-bold text-base text-white uppercase tracking-tight leading-tight">{data.business.name || 'NOME DO NEGÓCIO'}</h4>
          <p className="text-[9px] text-white/60 font-bold uppercase tracking-[0.2em] mt-1">Premium Experience</p>
        </div>

        {/* Info Box */}
        <div className="px-6 py-8">
            <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 text-center italic text-[11px] text-gray-500 leading-relaxed">
              "You're in the right place to schedule your service quickly and easily. Choose the best date and time, confirm your appointment, and get started in just a few clicks."
            </div>
        </div>

        {/* Services List Preview */}
        <div className="px-6 space-y-4">
          <div className="text-[10px] font-bold uppercase tracking-widest text-gray-300 text-center mb-4">Services Preview</div>
          {data.services.length === 0 ? (
            <div className="text-center py-6 text-xs text-gray-300 italic">
              No services added yet
            </div>
          ) : (
            data.services.slice(0, 3).map((s) => (
              <div key={s.id} className="p-5 bg-white rounded-[1.5rem] flex justify-between items-center shadow-sm border border-gray-50">
                <div className="flex-1 pr-4">
                  <div className="text-[11px] font-bold text-gray-800 uppercase tracking-tight">{s.name || 'SERVICE NAME'}</div>
                  <div className="text-[10px] text-gray-400 font-bold uppercase mt-0.5">{formatDurationLabel(s.duration).toUpperCase()}</div>
                  {s.description && (
                    <p className="text-[9px] text-gray-400 mt-2 line-clamp-2 leading-tight italic">
                      {s.description}
                    </p>
                  )}
                </div>
                <div className="text-sm font-bold text-gray-900">${s.price}</div>
              </div>
            ))
          )}
        </div>

        {/* Mock Footer Button */}
        <div className="mt-10 mb-8 px-6">
          <button 
            className="w-full py-4 rounded-2xl text-[11px] font-bold text-white shadow-xl tracking-widest uppercase transition-colors"
            style={{ backgroundColor: primaryColor }}
          >
            Book Appointment
          </button>
        </div>
      </div>
    </div>
  );
};

export default PhonePreview;
