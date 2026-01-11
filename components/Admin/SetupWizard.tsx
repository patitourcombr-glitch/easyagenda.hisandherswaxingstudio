
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppData, SetupStep, Service } from '../../types';
import { COLORS, WEEKDAYS_PT, DURATION_OPTIONS } from '../../constants';
import PhonePreview from '../Preview/PhonePreview';

interface SetupWizardProps {
  data: AppData;
  onUpdate: (data: AppData) => void;
}

const SetupWizard: React.FC<SetupWizardProps> = ({ data, onUpdate }) => {
  const [currentStep, setCurrentStep] = useState<SetupStep>(SetupStep.Identity);
  const [onboardingPhase, setOnboardingPhase] = useState<'welcome' | 'instructions'>('welcome');
  const navigate = useNavigate();

  // Auto-adiciona o primeiro serviço se a lista estiver vazia ao chegar na etapa de serviços
  useEffect(() => {
    if (currentStep === SetupStep.Services && data.services.length === 0) {
      handleAddService();
    }
  }, [currentStep]);

  const handleIdentityChange = (field: string, value: string) => {
    const updated = { ...data, business: { ...data.business, [field]: value } };
    
    if (field === 'name') {
      const cleanSlug = value
        .toLowerCase()
        .trim()
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .replace(/\s+/g, '-')
        .replace(/[^\w-]+/g, '');
      
      updated.business.slug = cleanSlug;
    }
    
    onUpdate(updated);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        handleIdentityChange('logo', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddService = () => {
    const newService: Service = {
      id: Math.random().toString(36).substr(2, 9),
      name: '',
      price: 0,
      duration: 30,
      description: ''
    };
    onUpdate({ ...data, services: [...data.services, newService] });
  };

  const handleUpdateService = (id: string, updates: Partial<Service>) => {
    const updatedServices = data.services.map(s => s.id === id ? { ...s, ...updates } : s);
    onUpdate({ ...data, services: updatedServices });
  };

  const handleDeleteService = (id: string) => {
    onUpdate({ ...data, services: data.services.filter(s => s.id !== id) });
  };

  const handleScheduleChange = (dayIndex: number, updates: any) => {
    onUpdate({
      ...data,
      schedule: {
        ...data.schedule,
        [dayIndex]: { ...data.schedule[dayIndex], ...updates }
      }
    });
  };

  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, 3));
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 0));

  const finishSetup = () => {
    onUpdate({ ...data, isSetupComplete: true });
    navigate('/dashboard');
  };

  const completeOnboarding = () => {
    onUpdate({ ...data, isIntroSeen: true });
  };

  const skipToDashboard = () => {
    onUpdate({ ...data, isIntroSeen: true, isSetupComplete: true });
    navigate('/dashboard');
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen">
      <div className="flex-1 p-6 md:p-12 overflow-y-auto max-h-screen">
        <div className="max-w-3xl mx-auto">
          
          {data.isSetupComplete && (
            <button 
              onClick={() => navigate('/dashboard')}
              className="mb-6 flex items-center gap-2 text-gray-400 hover:text-white transition text-xs font-bold uppercase tracking-widest"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7 7-7" /></svg>
              Voltar ao Painel
            </button>
          )}

          {!data.isIntroSeen && onboardingPhase === 'welcome' && (
            <div className="mb-12 bg-[#112D3A] rounded-[2.5rem] border-2 border-[#00E6A8]/30 p-8 md:p-10 shadow-2xl relative overflow-hidden animate-fadeIn">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E6A8]/40 to-transparent" />
              <header className="mb-6">
                <h1 className="text-[#00E6A8] text-xl md:text-2xl font-bold uppercase tracking-tight max-w-[85%]">
                  BEM-VINDO AO CENTRO DE GESTÃO EASY AGENDA!
                </h1>
              </header>
              <div className="space-y-4 text-white/80 leading-relaxed text-sm md:text-base font-light">
                <p>O Easy Agenda foi criado para simplificar o que realmente importa no seu dia a dia: seus agendamentos. Aqui, você tem tudo o que precisa para organizar sua agenda de forma prática, profissional e sem complicação.</p>
                <p>Com o Easy Agenda, você pode definir seus dias e horários de trabalho, cadastrar seus serviços e gerar um link personalizado para seus clientes agendarem com você de forma rápida e organizada.</p>
                <p>Este é um app básico, objetivo e funcional — ideal para quem quer sair do improviso e ter mais controle dos próprios horários.</p>
                <p className="font-bold pt-2 text-white italic">Agora, siga os cinco passos abaixo e coloque sua empresa no ar em poucos minutos.</p>
              </div>
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-end gap-4">
                <button
                  onClick={skipToDashboard}
                  className="w-full sm:w-auto px-6 py-4 rounded-2xl bg-transparent border-2 border-[#1A3E50] text-gray-400 font-bold text-[10px] tracking-widest hover:text-white hover:border-[#00CFFF] transition uppercase active:scale-95"
                >
                  Ir para o painel administrativo
                </button>
                <button
                  onClick={() => setOnboardingPhase('instructions')}
                  className="w-full sm:w-auto px-10 py-4 rounded-2xl bg-[#00CFFF] text-black font-bold text-xs tracking-widest hover:bg-[#33DAFF] transition uppercase shadow-lg shadow-[#00CFFF]/20 active:scale-95"
                >
                  IR PARA CONFIGURAÇÕES
                </button>
              </div>
            </div>
          )}

          {!data.isIntroSeen && onboardingPhase === 'instructions' && (
            <div className="mb-12 bg-[#112D3A] rounded-[2.5rem] border-2 border-[#00CFFF]/30 p-8 md:p-12 shadow-2xl relative overflow-hidden animate-fadeIn">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00CFFF]/40 to-transparent" />
              <header className="mb-8">
                <h1 className="text-[#00E6A8] text-xl md:text-2xl font-bold uppercase tracking-tight flex items-center gap-3">
                  🚀 CENTRO DE GESTÃO EASY AGENDA
                </h1>
              </header>
              
              <div className="space-y-6 mb-12">
                {[
                  { n: 1, t: 'Identidade Visual', d: 'Suba sua logo e escolha a cor da sua marca. Isso cria confiança imediata com seu cliente.' },
                  { n: 2, t: 'Sua Mensagem', d: 'No campo de apresentação, escreva em Inglês (ou use nossa sugestão). É a recepção digital do seu negócio.' },
                  { n: 3, t: 'Serviços', d: 'Use nomes em Inglês (ex: Full Body Wax em vez de Depilação) para facilitar para o seu cliente local.' },
                  { n: 4, t: 'Horários', d: 'Defina seus dias e horas exatas de atendimento.' },
                  { n: 5, t: 'Pronto!', d: 'Copie o seu link personalizado no painel e coloque em suas redes sociais e divulgue para seus clientes.' }
                ].map(step => (
                  <div key={step.n} className="flex gap-4 items-start">
                    <div className="w-8 h-8 rounded-full bg-[#00CFFF] text-black font-bold flex items-center justify-center shrink-0 text-sm">{step.n}</div>
                    <p className="text-white/90 text-sm md:text-base">
                      <span className="font-bold">{step.n}. {step.t}:</span> {step.d}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t border-[#1A3E50] pt-10">
                <h3 className="text-[11px] font-bold text-gray-500 uppercase tracking-[0.2em] mb-6 text-center">
                  COMO USAR O EASY AGENDA COMO UM APP NO SEU CELULAR:
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
                  <div className="bg-[#0A1E29] p-6 rounded-3xl border border-[#1A3E50]">
                    <h4 className="text-[#00CFFF] text-xs font-bold uppercase tracking-widest mb-4">NO IPHONE (SAFARI)</h4>
                    <p className="text-xs text-gray-400 leading-relaxed">
                      Clique no ícone de <span className="font-bold text-white">Compartilhar</span> (quadrado com seta) e selecione <span className="font-bold text-white">"Adicionar à Tela de Início"</span>.
                    </p>
                  </div>
                  <div className="bg-[#0A1E29] p-6 rounded-3xl border border-[#1A3E50]">
                    <h4 className="text-[#00E6A8] text-xs font-bold uppercase tracking-widest mb-4">NO ANDROID (CHROME)</h4>
                    <p className="text-xs text-gray-400 leading-relaxed">
                      Clique nos <span className="font-bold text-white">3 pontinhos</span> no canto superior e selecione <span className="font-bold text-white">"Instalar aplicativo"</span> ou <span className="font-bold text-white">"Adicionar à tela inicial"</span>.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button onClick={completeOnboarding} className="px-10 py-4 rounded-2xl bg-[#00E6A8] text-black font-bold text-xs tracking-widest hover:brightness-110 transition uppercase active:scale-95 shadow-lg shadow-[#00E6A8]/20">Ok, entendi</button>
              </div>
            </div>
          )}

          <div className={`${!data.isIntroSeen ? 'opacity-30 grayscale blur-sm pointer-events-none' : 'opacity-100 transition-all duration-700'}`}>
            <header className="mb-10 flex flex-col md:flex-row md:items-center gap-6">
              <div className="w-16 h-16 shrink-0">
                 <img src="https://i.ibb.co/kVnsZZdy/cone-calend-rio-azul.png" alt="Logo" className="w-full h-full object-contain" />
              </div>
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-white mb-1">Configurações do Easy Agenda</h1>
                <p className="text-gray-400">Passo {currentStep + 1} de 4: {getStepTitle(currentStep)}</p>
                <div className="flex gap-2 mt-4">
                  {[0, 1, 2, 3].map((i) => (
                    <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= currentStep ? 'bg-[#00CFFF]' : 'bg-[#112D3A]'}`} />
                  ))}
                </div>
              </div>
            </header>

            <main className="space-y-8 animate-fadeIn">
              {currentStep === SetupStep.Identity && (
                <div className="space-y-8">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Nome do Negócio</label>
                    <input
                      type="text"
                      value={data.business.name}
                      onChange={(e) => handleIdentityChange('name', e.target.value)}
                      className="w-full bg-[#112D3A] border border-[#1A3E50] rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#00CFFF] text-white"
                      placeholder="Ex: Barber Shop NY"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-300">Logo</label>
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-xl bg-[#112D3A] flex items-center justify-center overflow-hidden border border-[#1A3E50]">
                          {data.business.logo ? (
                            <img src={data.business.logo} alt="Logo" className="w-full h-full object-cover" />
                          ) : (
                            <img src="https://i.ibb.co/kVnsZZdy/cone-calend-rio-azul.png" alt="Default" className="w-8 h-8 opacity-40 object-contain" />
                          )}
                        </div>
                        <label className="cursor-pointer bg-[#1A3E50] hover:bg-[#254F63] text-white text-xs px-4 py-2 rounded-lg transition uppercase font-bold">Selecionar Arquivo
                          <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                        </label>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-300">Cor da Marca</label>
                      <div className="flex items-center gap-4">
                        <input
                          type="color"
                          value={data.business.primaryColor}
                          onChange={(e) => handleIdentityChange('primaryColor', e.target.value)}
                          className="w-12 h-12 bg-transparent border-none cursor-pointer"
                        />
                        <input
                          type="text"
                          value={data.business.primaryColor}
                          onChange={(e) => handleIdentityChange('primaryColor', e.target.value)}
                          className="bg-[#112D3A] border border-[#1A3E50] rounded-xl px-4 py-2 focus:outline-none text-white w-32 uppercase text-sm font-mono"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Link Público (Slug)</label>
                    <div className="flex items-center bg-[#112D3A] border border-[#1A3E50] rounded-xl px-4 py-3 group">
                      <span className="text-gray-500 font-mono text-xs">#/booking/</span>
                      <input
                        type="text"
                        value={data.business.slug}
                        onChange={(e) => handleIdentityChange('slug', e.target.value)}
                        className="bg-transparent focus:outline-none text-white ml-1 flex-1 font-mono text-xs"
                        placeholder="seu-negocio-aqui"
                      />
                    </div>
                  </div>
                </div>
              )}

              {currentStep === SetupStep.Services && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-white uppercase tracking-wider">Serviços</h2>
                    <button onClick={handleAddService} className="text-[#00CFFF] font-bold text-sm hover:underline">+ ADICIONAR</button>
                  </div>
                  <div className="space-y-6">
                    {data.services.map((service) => (
                      <div key={service.id} className="bg-[#112D3A] p-6 rounded-[1.5rem] border border-[#1A3E50] relative group animate-fadeIn">
                        <button onClick={() => handleDeleteService(service.id)} className="absolute -top-2 -right-2 bg-red-500 text-white w-6 h-6 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition shadow-lg z-10">
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                        <div className="space-y-4">
                          <input 
                            type="text" 
                            value={service.name} 
                            placeholder="NOME DO SERVIÇO (EX: FULL BODY WAX)" 
                            onChange={(e) => handleUpdateService(service.id, { name: e.target.value.toUpperCase() })} 
                            className="w-full bg-[#0A1E29] border border-[#1A3E50] rounded-xl px-4 py-3 text-white text-sm font-bold focus:outline-none focus:ring-1 focus:ring-[#00CFFF] uppercase placeholder:text-gray-600" 
                          />
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="relative">
                               <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold">$</span>
                               <input 
                                 type="number" 
                                 value={service.price === 0 ? '' : service.price} 
                                 placeholder="PREÇO" 
                                 onChange={(e) => handleUpdateService(service.id, { price: e.target.value === '' ? 0 : Number(e.target.value) })} 
                                 className="w-full bg-[#0A1E29] border border-[#1A3E50] rounded-xl pl-8 pr-4 py-3 text-white text-sm font-bold focus:outline-none focus:ring-1 focus:ring-[#00CFFF] placeholder:text-gray-600" 
                               />
                            </div>
                            <select 
                              value={service.duration} 
                              onChange={(e) => handleUpdateService(service.id, { duration: Number(e.target.value) })} 
                              className="w-full bg-[#0A1E29] border border-[#1A3E50] rounded-xl px-4 py-3 text-white text-sm font-bold focus:outline-none focus:ring-1 focus:ring-[#00CFFF] appearance-none"
                            >
                              {DURATION_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                            </select>
                          </div>
                          <textarea
                            value={service.description}
                            placeholder="Breve descrição em Inglês (ex: Complete body treatment for smooth skin)..."
                            onChange={(e) => handleUpdateService(service.id, { description: e.target.value })}
                            className="w-full bg-[#0A1E29] border border-[#1A3E50] rounded-xl px-4 py-3 text-white text-xs focus:outline-none focus:ring-1 focus:ring-[#00CFFF] h-24 resize-none placeholder:text-gray-600 leading-relaxed"
                          />
                        </div>
                      </div>
                    ))}
                    {data.services.length > 0 && (
                      <button 
                        onClick={handleAddService} 
                        className="w-full py-4 border-2 border-dashed border-[#1A3E50] rounded-[1.5rem] text-gray-500 font-bold text-xs hover:border-[#00CFFF] hover:text-[#00CFFF] transition uppercase tracking-widest"
                      >
                        + Adicionar Outro Serviço
                      </button>
                    )}
                  </div>
                </div>
              )}

              {currentStep === SetupStep.Schedule && (
                <div className="space-y-3">
                  {WEEKDAYS_PT.map((day, idx) => (
                    <div key={idx} className="flex flex-col sm:flex-row sm:items-center gap-4 bg-[#112D3A] p-4 rounded-xl border border-[#1A3E50]">
                      <div className="flex items-center justify-between sm:justify-start sm:gap-4 sm:w-32">
                        <div className="w-20 font-medium text-sm text-gray-300">{day}</div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" checked={data.schedule[idx].active} onChange={(e) => handleScheduleChange(idx, { active: e.target.checked })} className="sr-only peer" />
                          <div className="w-9 h-5 bg-[#1A3E50] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#00E6A8]"></div>
                        </label>
                      </div>
                      <div className={`flex gap-3 items-center flex-1 justify-between sm:justify-start transition-opacity ${data.schedule[idx].active ? 'opacity-100' : 'opacity-30 pointer-events-none'}`}>
                        <div className="flex items-center gap-2">
                           <input type="time" value={data.schedule[idx].start} onChange={(e) => handleScheduleChange(idx, { start: e.target.value })} className="bg-[#1A3E50] text-xs px-3 py-2 rounded-lg border-none text-white focus:ring-1 focus:ring-[#00CFFF] w-[110px]" />
                        </div>
                        <span className="text-gray-500 text-[10px] uppercase font-bold px-1">até</span>
                        <div className="flex items-center gap-2">
                           <input type="time" value={data.schedule[idx].end} onChange={(e) => handleScheduleChange(idx, { end: e.target.value })} className="bg-[#1A3E50] text-xs px-3 py-2 rounded-lg border-none text-white focus:ring-1 focus:ring-[#00CFFF] w-[110px]" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {currentStep === SetupStep.Preview && (
                <div className="bg-[#112D3A] p-8 rounded-2xl border border-[#1A3E50] text-center">
                  <div className="w-16 h-16 bg-[#00E6A8] rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-[#00E6A8]/20">
                    <svg className="w-8 h-8 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                  </div>
                  <h3 className="text-2xl font-bold mb-4">{data.isSetupComplete ? 'Alterações Salvas!' : 'Tudo Pronto!'}</h3>
                  <p className="text-gray-400 mb-8 max-w-sm mx-auto">Suas configurações foram atualizadas. Você já pode visualizar o resultado ao lado.</p>
                  <button onClick={finishSetup} className="bg-[#00CFFF] text-black font-bold py-4 px-10 rounded-xl hover:scale-105 transition active:scale-95 shadow-lg shadow-[#00CFFF]/20 uppercase text-xs tracking-widest">
                    {data.isSetupComplete ? 'Salvar e Voltar ao Painel' : 'Ir para o Dashboard'}
                  </button>
                </div>
              )}
            </main>

            <footer className="mt-12 pt-8 border-t border-[#1A3E50] flex justify-between sticky bottom-0 bg-[#0A1E29] pb-6">
              <button onClick={prevStep} disabled={currentStep === 0} className={`px-8 py-3 rounded-xl font-bold transition uppercase text-xs ${currentStep === 0 ? 'text-gray-600 cursor-not-allowed bg-[#112D3A]' : 'text-white bg-[#1A3E50] hover:bg-[#254F63]'}`}>VOLTAR</button>
              {currentStep < 3 && <button onClick={nextStep} className="bg-[#00CFFF] text-black font-bold py-3 px-10 rounded-xl hover:scale-105 transition active:scale-95 uppercase text-xs tracking-widest shadow-lg shadow-[#00CFFF]/10">PRÓXIMO</button>}
            </footer>
          </div>
        </div>
      </div>

      <div className="lg:w-[450px] bg-[#07161F] p-6 lg:p-12 flex flex-col items-center justify-center border-l border-[#112D3A] relative">
        <div className="text-xs text-gray-500 mb-4 font-mono uppercase tracking-widest">Live Preview (Client View)</div>
        <PhonePreview data={data} />
      </div>
    </div>
  );
};

function getStepTitle(step: SetupStep): string {
  switch (step) {
    case SetupStep.Identity: return 'Identidade Visual & Marca';
    case SetupStep.Services: return 'Menu de Serviços';
    case SetupStep.Schedule: return 'Horários de Atendimento';
    case SetupStep.Preview: return 'Finalização';
    default: return '';
  }
}

export default SetupWizard;
