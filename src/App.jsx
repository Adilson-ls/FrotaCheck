import React, { useState, useEffect, useRef } from 'react';
import {
  Home, CarFront, ClipboardList, History, Camera, CheckCircle,
  AlertTriangle, ChevronLeft, Save, X, PenTool, Search, Check,
  Database, Loader2, Download, ZoomIn, User, LogOut, BarChart3,
  Mail, Lock, ChevronDown, ChevronUp, MinusCircle, FileText,
  Fuel, ShieldCheck, Settings, Plus, Filter, Users, Wrench, Car,
  ToggleLeft, ToggleRight, ShieldAlert, DollarSign, MapPin, Edit3, Trash2
} from 'lucide-react';

// ==========================================
// CONFIGURAÇÃO SUPABASE & ESTADO GLOBAL
// ==========================================
let supabaseClient = null;

const loadScript = (src, globalVar) => {
  return new Promise((resolve, reject) => {
    if (window[globalVar]) return resolve(window[globalVar]);
    const script = document.createElement('script');
    script.src = src;
    script.onload = () => resolve(window[globalVar]);
    script.onerror = reject;
    document.head.appendChild(script);
  });
};

const initSupabase = () => {
  if (!window.supabase) throw new Error('Supabase não carregado.');
  const SUPABASE_URL = 'https://vpxvsutzberujsdlpias.supabase.co';
  const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZweHZzdXR6YmVydWpzZGxwaWFzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU4NTIyMTIsImV4cCI6MjA5MTQyODIxMn0.ltq2XOm-LK1aWVpsWOod2ENUwfzjAklDBfqpwwygML8';
  supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
};

const LoadingOverlay = ({ message }) => (
  <div className="fixed inset-0 bg-slate-900/80 z-[100] flex flex-col items-center justify-center text-white backdrop-blur-sm">
    <Loader2 size={48} className="animate-spin mb-4 text-blue-500" />
    <p className="font-medium text-lg text-center px-4">{message}</p>
  </div>
);

const EditVehicleModal = ({ vehicle, onSave, onCancel }) => {
  const [formData, setFormData] = useState({ ...vehicle });

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-3xl w-full max-w-md flex flex-col shadow-2xl animate-in fade-in zoom-in-95 duration-200 overflow-hidden">
        <div className="p-5 bg-slate-800 text-white flex justify-between items-center">
          <h3 className="font-bold flex items-center gap-2 text-lg"><Edit3 size={20}/> Editar Veículo</h3>
          <button onClick={onCancel} className="hover:bg-slate-700 p-1 rounded-full transition-colors"><X size={24} /></button>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1 text-slate-500 uppercase">Placa</label>
              <input type="text" className="w-full border-2 border-slate-100 p-3 rounded-xl uppercase font-bold" value={formData.placa} readOnly disabled />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1 text-slate-500 uppercase">Modelo</label>
              <input type="text" className="w-full border-2 border-slate-100 p-3 rounded-xl" value={formData.modelo} onChange={e => setFormData({ ...formData, modelo: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1 text-slate-500 uppercase">Ano</label>
              <input type="text" className="w-full border-2 border-slate-100 p-3 rounded-xl" value={formData.ano} onChange={e => setFormData({ ...formData, ano: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1 text-slate-500 uppercase">Cor</label>
              <input type="text" className="w-full border-2 border-slate-100 p-3 rounded-xl" value={formData.cor} onChange={e => setFormData({ ...formData, cor: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1 text-slate-500 uppercase">Combustível</label>
            <select className="w-full border-2 border-slate-100 p-3 rounded-xl" value={formData.combustivel} onChange={e => setFormData({ ...formData, combustivel: e.target.value })}>
              <option value="Gasolina">Gasolina</option>
              <option value="Gasóleo">Gasóleo</option>
              <option value="Híbrido">Híbrido</option>
              <option value="Elétrico">Elétrico</option>
              <option value="GPL">GPL</option>
            </select>
          </div>
          <button onClick={() => onSave(formData)} className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold shadow-lg hover:bg-blue-700 transition-all mt-2">Atualizar Dados</button>
        </div>
      </div>
    </div>
  );
};

const MaintenanceModal = ({ vehicle, onSave, onCancel }) => {
  const [formData, setFormData] = useState({ descricao: '', local: '', valor: '' });
  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-3xl w-full max-w-md flex flex-col shadow-2xl animate-in fade-in zoom-in-95 duration-200 overflow-hidden">
        <div className="p-5 bg-blue-600 text-white flex justify-between items-center">
          <h3 className="font-bold flex items-center gap-2 text-lg"><Wrench size={20}/> Detalhes da Manutenção</h3>
          <button onClick={onCancel} className="hover:bg-blue-700 p-1 rounded-full transition-colors"><X size={24} /></button>
        </div>
        <div className="p-6 space-y-4">
          <p className="text-slate-500 text-sm">Registar saída da oficina para o veículo: <strong className="text-slate-900">{vehicle.placa}</strong></p>
          <div>
            <label className="block text-xs font-bold mb-1.5 text-slate-500 uppercase tracking-widest">O que foi feito?</label>
            <div className="relative">
              <Wrench size={16} className="absolute left-3 top-3 text-slate-400" />
              <textarea className="w-full border-2 border-slate-100 bg-slate-50 rounded-xl p-3 pl-10 text-sm outline-none focus:border-blue-500 resize-none" rows="3" placeholder="Ex: Troca de óleo, pastilhas de travão..." value={formData.descricao} onChange={e => setFormData({ ...formData, descricao: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5 text-slate-500 uppercase tracking-widest">Onde foi feito?</label>
            <div className="relative">
              <MapPin size={16} className="absolute left-3 top-3.5 text-slate-400" />
              <input type="text" placeholder="Oficina ou Local" className="w-full border-2 border-slate-100 bg-slate-50 rounded-xl p-3 pl-10 text-sm outline-none focus:border-blue-500" value={formData.local} onChange={e => setFormData({ ...formData, local: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5 text-slate-500 uppercase tracking-widest">Valor do Serviço (€)</label>
            <div className="relative">
              <DollarSign size={16} className="absolute left-3 top-3.5 text-slate-400" />
              <input type="number" placeholder="0.00" step="0.01" className="w-full border-2 border-slate-100 bg-slate-50 rounded-xl p-3 pl-10 text-sm outline-none focus:border-blue-500 font-bold" value={formData.valor} onChange={e => setFormData({ ...formData, valor: e.target.value })} />
            </div>
          </div>
          <button disabled={!formData.descricao || !formData.local || !formData.valor} onClick={() => onSave(formData)} className={`w-full py-4 rounded-2xl font-bold text-base flex items-center justify-center gap-2 transition-all mt-4 ${formData.descricao && formData.local && formData.valor ? 'bg-emerald-600 text-white shadow-lg' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}>
            <CheckCircle size={20} /> Concluir e Libertar
          </button>
        </div>
      </div>
    </div>
  );
};

const EvidenceModal = ({ item, onSave, onCancel }) => {
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [note, setNote] = useState('');
  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setPhotoPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };
  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-md flex flex-col shadow-2xl animate-in fade-in zoom-in-95 duration-200 overflow-hidden">
        <div className="p-5 bg-red-600 text-white flex justify-between items-center">
          <h3 className="font-bold flex items-center gap-2 text-lg"><AlertTriangle size={20}/> Registar Avaria</h3>
          <button onClick={onCancel} className="hover:bg-red-700 p-1 rounded-full transition-colors"><X size={24} /></button>
        </div>
        <div className="p-5 space-y-5">
          <p className="text-slate-600">Item: <strong className="text-slate-900">{item.nome_item}</strong></p>
          <div>
            <label className="block text-sm font-bold mb-2 text-slate-700 uppercase tracking-wide">Foto da Evidência</label>
            {photoPreview ? (
              <div className="relative rounded-xl overflow-hidden border border-slate-200 group">
                <img src={photoPreview} alt="Evidência" className="w-full h-40 object-cover" />
                <button onClick={() => { setPhotoPreview(null); setPhotoFile(null); }} className="absolute top-2 right-2 bg-black/60 text-white p-1.5 rounded-full"><X size={16} /></button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center h-40 border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 cursor-pointer hover:bg-slate-100 transition-colors">
                <Camera size={32} className="text-slate-400 mb-2" />
                <span className="text-slate-500 text-xs font-medium">Tirar foto da avaria</span>
                <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handlePhotoUpload} />
              </label>
            )}
          </div>
          <div>
            <label className="block text-sm font-bold mb-2 text-slate-700 uppercase tracking-wide">Observação</label>
            <textarea className="w-full border border-slate-300 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none" rows="3" placeholder="Descreva o problema..." value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          <button disabled={!photoFile || !note.trim()} onClick={() => onSave({ file: photoFile, previewUrl: photoPreview, note })} className={`w-full py-3.5 rounded-xl font-bold text-base flex items-center justify-center gap-2 transition-all ${photoFile && note.trim() ? 'bg-blue-600 text-white shadow-lg' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}>
            <Save size={18} /> Salvar Evidência
          </button>
        </div>
      </div>
    </div>
  );
};

const SignaturePad = ({ onSave, onCancel }) => {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const startDrawing = (e) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX || (e.touches && e.touches[0].clientX)) - rect.left;
    const y = (e.clientY || (e.touches && e.touches[0].clientY)) - rect.top;
    ctx.beginPath(); ctx.moveTo(x, y); setIsDrawing(true);
  };
  const draw = (e) => {
    if (!isDrawing) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX || (e.touches && e.touches[0].clientX)) - rect.left;
    const y = (e.clientY || (e.touches && e.touches[0].clientY)) - rect.top;
    ctx.lineTo(x, y); ctx.stroke();
  };
  const stopDrawing = () => setIsDrawing(false);
  const clear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };
  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden flex flex-col shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="p-5 bg-slate-800 text-white flex justify-between items-center">
          <h3 className="font-semibold flex items-center gap-2 text-lg"><PenTool size={20}/> Assinatura Digital</h3>
          <button onClick={onCancel} className="hover:bg-slate-700 p-1 rounded-full transition-colors"><X size={24} /></button>
        </div>
        <div className="p-5">
          <div className="flex justify-center bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl overflow-hidden">
            <canvas ref={canvasRef} width={320} height={200} className="touch-none cursor-crosshair bg-white" onMouseDown={startDrawing} onMouseMove={draw} onMouseUp={stopDrawing} onMouseOut={stopDrawing} onTouchStart={startDrawing} onTouchMove={draw} onTouchEnd={stopDrawing} />
          </div>
          <div className="flex gap-3 mt-5">
            <button onClick={clear} className="flex-1 py-3 text-slate-700 font-bold bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors">Limpar</button>
            <button onClick={() => onSave(canvasRef.current.toDataURL('image/png'))} className="flex-1 py-3 text-white font-bold bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md transition-colors">Confirmar</button>
          </div>
        </div>
      </div>
    </div>
  );
};

const SetupScreen = ({ onConfigured }) => {
  const [showSql, setShowSql] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  useEffect(() => {
    const autoConnect = async () => {
      try {
        const { error } = await supabaseClient.from('frota_pcb_manutencoes').select('id').limit(1);
        if (error) {
          setErrorMsg('Estrutura da Base de Dados incompleta. Execute o script no SQL Editor.');
          setShowSql(true);
          return;
        }
        onConfigured();
      } catch (err) { setErrorMsg(`Erro ao conectar: ${err.message}`); }
    };
    autoConnect();
  }, []);
  const sqlScript = `
CREATE TABLE IF NOT EXISTS frota_pcb_veiculos ( 
  id TEXT PRIMARY KEY, 
  placa TEXT NOT NULL, 
  modelo TEXT NOT NULL, 
  status TEXT NOT NULL,
  ano TEXT,
  cor TEXT,
  combustivel TEXT
);
CREATE TABLE IF NOT EXISTS frota_pcb_itens ( id TEXT PRIMARY KEY, categoria TEXT NOT NULL, nome_item TEXT NOT NULL );
CREATE TABLE IF NOT EXISTS colaboradores ( id UUID DEFAULT gen_random_uuid() PRIMARY KEY, nome TEXT NOT NULL );
CREATE TABLE IF NOT EXISTS app_usuarios ( id UUID DEFAULT gen_random_uuid() PRIMARY KEY, email TEXT UNIQUE NOT NULL, role TEXT NOT NULL DEFAULT 'vistoriador', ativo BOOLEAN DEFAULT true, created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() );
CREATE TABLE IF NOT EXISTS frota_pcb_pai ( id UUID DEFAULT gen_random_uuid() PRIMARY KEY, vistoriador_id UUID REFERENCES auth.users(id), created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(), veiculo_id TEXT REFERENCES frota_pcb_veiculos(id), tipo_vistoria TEXT NOT NULL, nome_condutor TEXT NOT NULL, quilometragem INTEGER NOT NULL, assinatura_url TEXT, nivel_combustivel TEXT, foto_painel_url TEXT );
CREATE TABLE IF NOT EXISTS frota_pcb_filho ( id UUID DEFAULT gen_random_uuid() PRIMARY KEY, checklist_id UUID REFERENCES frota_pcb_pai(id) ON DELETE CASCADE, item_id TEXT REFERENCES frota_pcb_itens(id), status TEXT NOT NULL );
CREATE TABLE IF NOT EXISTS frota_pcb_evidencias ( id UUID DEFAULT gen_random_uuid() PRIMARY KEY, resposta_id UUID REFERENCES frota_pcb_filho(id) ON DELETE CASCADE, photo_url TEXT NOT NULL, observacao TEXT NOT NULL );
CREATE TABLE IF NOT EXISTS frota_pcb_manutencoes ( id UUID DEFAULT gen_random_uuid() PRIMARY KEY, veiculo_id TEXT REFERENCES frota_pcb_veiculos(id), descricao TEXT NOT NULL, local TEXT NOT NULL, valor DECIMAL(10,2) NOT NULL, created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() );
INSERT INTO app_usuarios (email, role, ativo) VALUES ('admin@frota.com', 'admin', true), ('adilsonl677@gmail.com', 'admin', true) ON CONFLICT (email) DO UPDATE SET role = 'admin', ativo = true;
`;
  return (
    <div className="p-6 h-full flex flex-col justify-center items-center bg-slate-900 text-white">
      {!errorMsg ? <LoadingOverlay message="A verificar segurança e acessos..." /> : (
        <div className="bg-slate-800 p-8 rounded-3xl border border-slate-700 shadow-2xl max-w-2xl w-full">
          <div className="flex justify-center mb-6"><ShieldAlert size={56} className="text-amber-500" /></div>
          <h2 className="text-2xl font-bold text-center mb-3">Base de Dados</h2>
          {showSql && <textarea readOnly className="w-full h-56 bg-slate-950 text-emerald-400 text-xs p-4 rounded-xl border border-slate-700 font-mono" value={sqlScript}></textarea>}
          <button onClick={() => window.location.reload()} className="w-full mt-6 bg-blue-600 hover:bg-blue-700 font-bold py-4 rounded-xl transition-colors">Recarregar</button>
        </div>
      )}
    </div>
  );
};

const LoginScreen = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setErrorMsg('');
    try {
      if (isRegistering) {
        const { error } = await supabaseClient.auth.signUp({ email, password });
        if (error) throw error;
        alert('Registo feito! Se o seu e-mail for administrativo, entrará diretamente.');
        setIsRegistering(false); setPassword('');
      } else {
        const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (err) { setErrorMsg(err.message); } finally { setLoading(false); }
  };
  return (
    <div className="p-6 md:p-12 h-full flex flex-col bg-slate-50 justify-center">
      <div className="flex-1 flex flex-col justify-center items-center max-w-md mx-auto w-full">
        <div className="w-24 h-24 bg-blue-600 rounded-[2rem] flex items-center justify-center text-white shadow-xl mb-6 shadow-blue-200/50"><ShieldCheck size={48} /></div>
        <h1 className="text-3xl font-extrabold text-slate-800 mb-2 text-center">Checklist Frota</h1>
        {errorMsg && <div className="w-full bg-red-50 text-red-700 p-4 rounded-xl text-sm mb-6 border border-red-200 flex items-center gap-2"><AlertTriangle size={16}/>{errorMsg}</div>}
        <form onSubmit={handleSubmit} className="w-full space-y-5">
          <div className="relative">
            <Mail className="absolute left-4 top-4 text-slate-400" size={20} />
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="O seu E-mail" className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 text-base shadow-sm" required />
          </div>
          <div className="relative">
            <Lock className="absolute left-4 top-4 text-slate-400" size={20} />
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Senha segura" className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 text-base shadow-sm" required />
          </div>
          <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold py-4 rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 text-lg">
            {loading ? <Loader2 size={24} className="animate-spin" /> : (isRegistering ? 'Criar Conta' : 'Entrar')}
          </button>
        </form>
        <button type="button" onClick={() => setIsRegistering(!isRegistering)} className="mt-6 text-sm text-slate-500 hover:text-blue-600 font-medium transition-colors">{isRegistering ? 'Já tem acesso? Faça login.' : 'Novo utilizador? Solicite a sua conta.'}</button>
      </div>
    </div>
  );
};

const AdminPanelScreen = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const carregarUsuarios = async () => {
    const { data } = await supabaseClient.from('app_usuarios').select('*').order('created_at', { ascending: false });
    if (data) setUsuarios(data);
  };
  useEffect(() => { carregarUsuarios(); }, []);
  const handleUpdateRole = async (id, novaRole) => { await supabaseClient.from('app_usuarios').update({ role: novaRole }).eq('id', id); carregarUsuarios(); };
  const handleToggleAtivo = async (id, estadoAtual) => { await supabaseClient.from('app_usuarios').update({ ativo: !estadoAtual }).eq('id', id); carregarUsuarios(); };
  const filteredUsers = usuarios.filter(u => u.email.toLowerCase().includes(searchTerm.toLowerCase()));
  return (
    <div className="flex flex-col h-full bg-slate-50">
      <div className="bg-slate-800 px-6 pt-8 pb-4 shadow-sm z-10 border-b border-slate-700 text-white">
        <h2 className="font-extrabold text-2xl flex items-center gap-2"><ShieldCheck size={28}/> Admin Global</h2>
      </div>
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
        <div className="relative mb-4">
          <Search className="absolute left-3 top-3 text-slate-400" size={18} />
          <input type="text" placeholder="Buscar e-mail..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl outline-none" />
        </div>
        {filteredUsers.map(u => (
          <div key={u.id} className={`bg-white p-5 rounded-2xl border shadow-sm ${u.ativo ? 'border-slate-200' : 'border-red-300 bg-red-50'}`}>
            <h4 className="font-bold text-slate-800 truncate mb-3">{u.email}</h4>
            <div className="flex items-center justify-between border-t border-slate-100 pt-3">
              <select value={u.role} onChange={(e) => handleUpdateRole(u.id, e.target.value)} className="bg-slate-100 text-sm font-medium rounded-lg px-2 py-1"><option value="vistoriador">Vistoriador</option><option value="admin">Admin</option></select>
              <button onClick={() => handleToggleAtivo(u.id, u.ativo)} className={`flex items-center gap-1 text-sm font-bold ${u.ativo ? 'text-red-500' : 'text-emerald-600'}`}>{u.ativo ? <><ToggleRight size={20}/> Suspender</> : <><ToggleLeft size={20}/> Ativar</>}</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const HomeScreen = ({ onNavigate, userSession }) => {
  const inspectorName = userSession?.user?.email?.split('@')[0] || 'Vistoriador';
  const avatarUrl = userSession?.user?.user_metadata?.avatar_url;
  const [stats, setStats] = useState({ total: 0, disponivel: 0, indisponivel: 0 });
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const fetchStats = async () => {
      const { data } = await supabaseClient.from('frota_pcb_veiculos').select('status');
      if (data) setStats({ total: data.length, disponivel: data.filter(v => v.status === 'disponivel').length, indisponivel: data.filter(v => v.status === 'indisponivel').length });
      setLoading(false);
    };
    fetchStats();
  }, []);
  return (
    <div className="flex flex-col h-full bg-slate-50">
      <div className="bg-gradient-to-r from-blue-700 to-blue-800 pt-12 pb-8 px-6 text-white shadow-md rounded-b-[2.5rem] relative">
        <button onClick={() => onNavigate('perfil')} className="absolute top-6 right-6 p-3 bg-white/10 hover:bg-white/20 rounded-full transition-colors"><Settings size={20} /></button>
        <div className="flex items-center gap-4 mb-2">
          <div className="bg-white/20 p-1 w-14 h-14 rounded-2xl backdrop-blur-sm flex items-center justify-center overflow-hidden shrink-0">{avatarUrl ? <img src={avatarUrl} alt="Perfil" className="w-full h-full object-cover" /> : <User size={28} />}</div>
          <div><p className="text-blue-200 text-xs uppercase tracking-widest font-bold mb-1">Vistoriador</p><h1 className="text-2xl font-extrabold capitalize">{inspectorName}</h1></div>
        </div>
      </div>
      <div className="flex-1 p-6 space-y-6 overflow-y-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100"><p className="text-3xl font-extrabold text-emerald-600">{stats.disponivel}</p><p className="text-xs font-bold text-slate-500 uppercase">Disponíveis</p></div>
          <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100"><p className="text-3xl font-extrabold text-amber-600">{stats.indisponivel}</p><p className="text-xs font-bold text-slate-500 uppercase">Em Uso</p></div>
        </div>
        <button onClick={() => onNavigate('consult')} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-5 hover:shadow-md transition-all group w-full text-left">
          <div className="bg-blue-50 p-4 rounded-2xl group-hover:bg-blue-600 transition-colors"><ClipboardList className="text-blue-600 group-hover:text-white" size={28} /></div>
          <div className="flex-1"><h3 className="font-bold text-slate-800 text-lg">Nova Vistoria</h3><p className="text-sm text-slate-500">Inspeção Técnica Completa</p></div>
          <ChevronLeft className="rotate-180 text-slate-300" size={24}/>
        </button>
        <button onClick={() => onNavigate('history')} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-5 hover:shadow-md transition-all group w-full text-left">
          <div className="bg-indigo-50 p-4 rounded-2xl group-hover:bg-indigo-600 transition-colors"><History className="text-indigo-600 group-hover:text-white" size={28} /></div>
          <div className="flex-1"><h3 className="font-bold text-slate-800 text-lg">Histórico</h3><p className="text-sm text-slate-500">Consultar Checklists Passados</p></div>
          <ChevronLeft className="rotate-180 text-slate-300" size={24}/>
        </button>
      </div>
    </div>
  );
};

const FrotaScreen = ({ userRole }) => {
  const [veiculos, setVeiculos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editVehicle, setEditVehicle] = useState(null);
  const [formData, setFormData] = useState({
    placa: '', modelo: '', ano: '', cor: '', combustivel: 'Gasolina'
  });

  const carregar = async () => {
    setLoading(true);
    const { data } = await supabaseClient.from('frota_pcb_veiculos').select('*').order('placa');
    if (data) setVeiculos(data);
    setLoading(false);
  };

  useEffect(() => { carregar(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabaseClient.from('frota_pcb_veiculos').insert({
      id: `v_${Date.now()}`,
      placa: formData.placa.toUpperCase(),
      modelo: formData.modelo,
      status: 'disponivel',
      ano: formData.ano,
      cor: formData.cor,
      combustivel: formData.combustivel
    });
    if (error) alert(error.message);
    setFormData({ placa: '', modelo: '', ano: '', cor: '', combustivel: 'Gasolina' });
    carregar();
  };

  const handleUpdate = async (updatedData) => {
    setLoading(true);
    const { error } = await supabaseClient.from('frota_pcb_veiculos')
      .update({
        modelo: updatedData.modelo,
        ano: updatedData.ano,
        cor: updatedData.cor,
        combustivel: updatedData.combustivel
      })
      .eq('id', updatedData.id);

    if (error) alert(error.message);
    setEditVehicle(null);
    carregar();
  };

  const isAdmin = userRole === 'admin';

  return (
    <div className="flex flex-col h-full bg-slate-50">
      {loading && <LoadingOverlay message="A carregar frota..." />}
      {editVehicle && <EditVehicleModal vehicle={editVehicle} onSave={handleUpdate} onCancel={() => setEditVehicle(null)} />}

      <div className="bg-white px-6 pt-8 pb-4 shadow-sm z-10 border-b border-slate-200">
        <h2 className="font-extrabold text-2xl text-slate-800">Frota de Veículos</h2>
        <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-bold">{isAdmin ? 'Acesso Total (Admin)' : 'Acesso de Leitura'}</p>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
        {isAdmin && (
          <form onSubmit={handleAdd} className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200 space-y-3">
            <h3 className="font-bold text-slate-700 flex items-center gap-2"><Plus size={18}/> Novo Veículo</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input type="text" placeholder="Placa" value={formData.placa} onChange={e => setFormData({ ...formData, placa: e.target.value })} required className="w-full border p-3 rounded-xl uppercase font-bold text-sm" />
              <input type="text" placeholder="Modelo" value={formData.modelo} onChange={e => setFormData({ ...formData, modelo: e.target.value })} required className="w-full border p-3 rounded-xl text-sm" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input type="text" placeholder="Ano" value={formData.ano} onChange={e => setFormData({ ...formData, ano: e.target.value })} required className="w-full border p-3 rounded-xl text-sm" />
              <input type="text" placeholder="Cor" value={formData.cor} onChange={e => setFormData({ ...formData, cor: e.target.value })} required className="w-full border p-3 rounded-xl text-sm" />
            </div>
            <select value={formData.combustivel} onChange={e => setFormData({ ...formData, combustivel: e.target.value })} className="w-full border p-3 rounded-xl text-sm bg-white">
              <option value="Gasolina">Gasolina</option>
              <option value="Gasóleo">Gasóleo</option>
              <option value="Híbrido">Híbrido</option>
              <option value="Elétrico">Elétrico</option>
              <option value="GPL">GPL</option>
            </select>
            <button disabled={loading} className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 transition-all flex items-center justify-center gap-2">
              <Save size={18}/> Cadastrar Veículo
            </button>
          </form>
        )}

        <div className="space-y-3 pb-8">
          {veiculos.map(v => (
            <div key={v.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-3">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-black text-xl text-slate-900">{v.placa}</h4>
                  <p className="text-sm font-bold text-blue-600">{v.modelo}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className={`text-[9px] uppercase font-black px-2 py-1 rounded-md ${v.status === 'disponivel' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                    {v.status}
                  </span>
                  {isAdmin && (
                    <button onClick={() => setEditVehicle(v)} className="p-2 text-slate-400 hover:text-blue-600 bg-slate-50 rounded-lg transition-colors">
                      <Edit3 size={16} />
                    </button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-50 text-[10px] uppercase font-bold text-slate-400">
                <div className="flex flex-col"><span className="text-slate-300">Ano</span><span className="text-slate-600">{v.ano || '-'}</span></div>
                <div className="flex flex-col"><span className="text-slate-300">Cor</span><span className="text-slate-600">{v.cor || '-'}</span></div>
                <div className="flex flex-col"><span className="text-slate-300">Tipo</span><span className="text-slate-600">{v.combustivel || '-'}</span></div>
              </div>
            </div>
          ))}
          {veiculos.length === 0 && <p className="text-center text-slate-400 text-sm py-10">Nenhum veículo cadastrado.</p>}
        </div>
      </div>
    </div>
  );
};

const MotoristasScreen = () => {
  const [motoristas, setMotoristas] = useState([]);
  const [nome, setNome] = useState('');
  const carregar = async () => { const { data } = await supabaseClient.from('colaboradores').select('*').order('nome'); if (data) setMotoristas(data); };
  useEffect(() => { carregar(); }, []);
  const handleAdd = async (e) => { e.preventDefault(); await supabaseClient.from('colaboradores').insert({ nome }); setNome(''); carregar(); };
  return (
    <div className="flex flex-col h-full bg-slate-50">
      <div className="bg-white px-6 pt-8 pb-4 shadow-sm z-10 border-b border-slate-200"><h2 className="font-extrabold text-2xl text-slate-800">Motoristas</h2></div>
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
        <form onSubmit={handleAdd} className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200 space-y-3"><input type="text" placeholder="Nome completo" value={nome} onChange={e => setNome(e.target.value)} required className="w-full border p-3 rounded-xl"/><button className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl">Registar</button></form>
        <div className="space-y-3">{motoristas.map(m => (<div key={m.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-3"><div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center"><User size={20}/></div><span className="font-bold text-slate-800">{m.nome}</span></div>))}</div>
      </div>
    </div>
  );
};

const ManutencaoScreen = () => {
  const [veiculos, setVeiculos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [maintenanceVehicle, setMaintenanceVehicle] = useState(null);
  const carregar = async () => { setLoading(true); const { data } = await supabaseClient.from('frota_pcb_veiculos').select('*').order('placa'); if (data) setVeiculos(data); setLoading(false); };
  useEffect(() => { carregar(); }, []);
  const handleMaintenanceSave = async (data) => {
    setLoading(true);
    try {
      await supabaseClient.from('frota_pcb_manutencoes').insert({ veiculo_id: maintenanceVehicle.id, descricao: data.descricao, local: data.local, valor: Number(data.valor) });
      await supabaseClient.from('frota_pcb_veiculos').update({ status: 'disponivel' }).eq('id', maintenanceVehicle.id);
      setMaintenanceVehicle(null); carregar(); alert('Manutenção registada!');
    } catch (err) { alert(err.message); } finally { setLoading(false); }
  };
  const enviarOficina = async (id) => { setLoading(true); await supabaseClient.from('frota_pcb_veiculos').update({ status: 'manutencao' }).eq('id', id); carregar(); };
  return (
    <div className="flex flex-col h-full bg-slate-50">
      {loading && <LoadingOverlay message="A processar..." />}
      {maintenanceVehicle && <MaintenanceModal vehicle={maintenanceVehicle} onSave={handleMaintenanceSave} onCancel={() => setMaintenanceVehicle(null)} />}
      <div className="bg-white px-6 pt-8 pb-4 shadow-sm z-10 border-b border-slate-200"><h2 className="font-extrabold text-2xl text-slate-800 flex items-center gap-2"><Wrench size={24}/> Oficina</h2></div>
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8">
        <div><h3 className="text-xs font-bold text-red-600 uppercase tracking-widest mb-4">Na Oficina</h3><div className="space-y-3">{veiculos.filter(v => v.status === 'manutencao').map(v => (<div key={v.id} className="bg-white p-5 rounded-2xl border flex justify-between items-center shadow-sm"><div><h4 className="font-bold">{v.placa}</h4><p className="text-xs text-slate-500">{v.modelo}</p></div><button onClick={() => setMaintenanceVehicle(v)} className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-xs font-bold">Dar Baixa</button></div>))}</div></div>
        <div><h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">No Pátio</h3><div className="space-y-3">{veiculos.filter(v => v.status === 'disponivel').map(v => (<div key={v.id} className="bg-white p-4 rounded-2xl border flex justify-between items-center opacity-80"><div><h4 className="font-bold">{v.placa}</h4></div><button onClick={() => enviarOficina(v.id)} className="bg-slate-100 text-slate-500 px-4 py-2 rounded-xl text-xs font-bold uppercase">Enviar Oficina</button></div>))}</div></div>
      </div>
    </div>
  );
};

const ProfileScreen = ({ userSession, onLogout }) => {
  const [avatarUrl, setAvatarUrl] = useState(userSession?.user?.user_metadata?.avatar_url || null);
  const handleUpload = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    try {
      const path = `avatars/${userSession.user.id}-${Date.now()}.jpg`;
      await supabaseClient.storage.from('evidencias').upload(path, file);
      const { data } = supabaseClient.storage.from('evidencias').getPublicUrl(path);
      await supabaseClient.auth.updateUser({ data: { avatar_url: data.publicUrl } });
      setAvatarUrl(data.publicUrl);
    } catch (err) { alert(err.message); }
  };
  return (
    <div className="flex flex-col h-full bg-slate-50">
      <div className="bg-white px-6 pt-8 pb-4 shadow-sm border-b"><h2 className="font-extrabold text-2xl text-slate-800">Perfil</h2></div>
      <div className="flex-1 p-6 flex flex-col items-center">
        <div className="relative w-32 h-32 bg-blue-100 rounded-full flex items-center justify-center border-4 border-white shadow-xl overflow-hidden group mb-4">
          {avatarUrl ? <img src={avatarUrl} className="w-full h-full object-cover" /> : <User size={48} />}
          <label className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity"><Camera className="text-white" /><input type="file" className="hidden" onChange={handleUpload} /></label>
        </div>
        <h3 className="font-bold text-xl">{userSession.user.email.split('@')[0]}</h3>
        <p className="text-slate-500 mb-8">{userSession.user.email}</p>
        <button onClick={onLogout} className="w-full flex items-center justify-center gap-3 p-4 bg-red-50 text-red-600 rounded-2xl font-bold"><LogOut size={20} /> Sair</button>
      </div>
    </div>
  );
};

const ConsultScreen = ({ onNavigate }) => {
  const [veiculos, setVeiculos] = useState([]);
  const [search, setSearch] = useState('');
  useEffect(() => { supabaseClient.from('frota_pcb_veiculos').select('*').then(({ data }) => setVeiculos(data || [])); }, []);
  const filtered = veiculos.filter(v => v.status !== 'manutencao' && v.placa.includes(search.toUpperCase()));
  return (
    <div className="flex flex-col h-full bg-slate-50">
      <div className="bg-white px-6 pt-8 pb-4 shadow-sm flex items-center gap-4"><button onClick={() => onNavigate('home')} className="p-2 bg-slate-100 rounded-full"><ChevronLeft /></button><h2 className="font-extrabold text-xl">Selecionar Veículo</h2></div>
      <div className="px-6 py-4"><div className="relative"><Search className="absolute left-3 top-3 text-slate-400" size={20}/><input type="text" placeholder="Procurar Placa..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-white border rounded-2xl shadow-sm outline-none" /></div></div>
      <div className="flex-1 overflow-y-auto px-6 pb-4 space-y-3">{filtered.map(v => (<div key={v.id} className="bg-white p-5 rounded-2xl border flex justify-between items-center shadow-sm"><div><h4 className="font-bold text-lg">{v.placa}</h4><p className="text-sm text-slate-500">{v.modelo}</p></div><button onClick={() => onNavigate('checklist', { vehicle: v })} className="w-12 h-12 bg-blue-600 text-white rounded-xl flex items-center justify-center"><ChevronLeft className="rotate-180"/></button></div>))}</div>
    </div>
  );
};

const ChecklistScreen = ({ onNavigate, vehicle, userSession }) => {
  const [items, setItems] = useState([]);
  const [colaboradores, setColaboradores] = useState([]);
  const [loadingMsg, setLoadingMsg] = useState('A carregar...');
  const [expandedPart, setExpandedPart] = useState('');
  const [evidenceItem, setEvidenceItem] = useState(null);
  const [showSignature, setShowSignature] = useState(false);
  const [fuelLevel, setFuelLevel] = useState('');
  const [kmPhotoFile, setKmPhotoFile] = useState(null);
  const [kmPhotoPreview, setKmPhotoPreview] = useState(null);
  const [activeChecklist, setActiveChecklist] = useState({ vehicleId: vehicle.id, type: vehicle.status === 'disponivel' ? 'retirada' : 'devolucao', driver: '', km: '', answers: {} });
  useEffect(() => { const init = async () => { const { data: it } = await supabaseClient.from('frota_pcb_itens').select('*'); const { data: co } = await supabaseClient.from('colaboradores').select('*'); setItems(it || []); setColaboradores(co || []); if (it && it.length > 0) setExpandedPart(it[0].categoria); setLoadingMsg(null); }; init(); }, []);
  const handleAnswer = (item, status) => { if (status === 'Não OK') setEvidenceItem(item); else setActiveChecklist(prev => ({ ...prev, answers: { ...prev.answers, [item.id]: { status } } })); };
  const handleFinish = async (sigData) => {
    setLoadingMsg('A guardar...');
    try {
      const sigBlob = await (await fetch(sigData)).blob();
      const sigPath = `assinaturas/${Date.now()}.png`;
      const sigUpload = await supabaseClient.storage.from('evidencias').upload(sigPath, sigBlob);
      const sigUrl = supabaseClient.storage.from('evidencias').getPublicUrl(sigPath).data.publicUrl;
      const kmPath = `painel/${Date.now()}.jpg`;
      const kmUpload = await supabaseClient.storage.from('evidencias').upload(kmPath, kmPhotoFile);
      const kmUrl = supabaseClient.storage.from('evidencias').getPublicUrl(kmPath).data.publicUrl;
      const { data: pai } = await supabaseClient.from('frota_pcb_pai').insert({ vistoriador_id: userSession.user.id, veiculo_id: vehicle.id, tipo_vistoria: activeChecklist.type, nome_condutor: activeChecklist.driver, quilometragem: Number(activeChecklist.km), assinatura_url: sigUrl, nivel_combustivel: fuelLevel, foto_painel_url: kmUrl }).select().single();
      for (const [itemId, ans] of Object.entries(activeChecklist.answers)) {
        const { data: filho } = await supabaseClient.from('frota_pcb_filho').insert({ checklist_id: pai.id, item_id: itemId, status: ans.status }).select().single();
        if (ans.status === 'Não OK' && ans.file) {
          const evPath = `avarias/${Date.now()}.jpg`;
          await supabaseClient.storage.from('evidencias').upload(evPath, ans.file);
          const evUrl = supabaseClient.storage.from('evidencias').getPublicUrl(evPath).data.publicUrl;
          await supabaseClient.from('frota_pcb_evidencias').insert({ resposta_id: filho.id, photo_url: evUrl, observacao: ans.note });
        }
      }
      await supabaseClient.from('frota_pcb_veiculos').update({ status: activeChecklist.type === 'retirada' ? 'indisponivel' : 'disponivel' }).eq('id', vehicle.id);
      onNavigate('home'); alert('Checklist gravado!');
    } catch (err) { alert(err.message); } finally { setLoadingMsg(null); }
  };
  const isComplete = activeChecklist.driver && activeChecklist.km && fuelLevel && kmPhotoFile && Object.keys(activeChecklist.answers).length === items.length;
  return (
    <div className="flex flex-col h-full bg-slate-50 relative">
      {loadingMsg && <LoadingOverlay message={loadingMsg} />}
      {showSignature && <SignaturePad onSave={handleFinish} onCancel={() => setShowSignature(false)} />}
      {evidenceItem && <EvidenceModal item={evidenceItem} onSave={data => { setActiveChecklist(prev => ({ ...prev, answers: { ...prev.answers, [evidenceItem.id]: { status: 'Não OK', ...data } } })); setEvidenceItem(null); }} onCancel={() => setEvidenceItem(null)} />}
      <div className={`px-6 pt-8 pb-6 text-white ${activeChecklist.type === 'retirada' ? 'bg-emerald-600' : 'bg-amber-600'}`}><div className="flex items-center gap-4"><button onClick={() => onNavigate('consult')} className="p-2 bg-white/20 rounded-full"><ChevronLeft /></button><h2 className="font-extrabold text-xl capitalize">{activeChecklist.type}</h2></div><p className="mt-1 opacity-90">{vehicle.placa}</p></div>
      <div className="flex-1 overflow-y-auto pb-32 pt-6 px-4 space-y-6">
        <div className="bg-white p-6 rounded-3xl shadow-sm border space-y-4">
          <select value={activeChecklist.driver} onChange={e => setActiveChecklist({ ...activeChecklist, driver: e.target.value })} className="w-full border-2 border-slate-100 py-3 px-4 rounded-xl outline-none focus:border-blue-500 bg-slate-50"><option value="">Condutor...</option>{colaboradores.map(c => <option key={c.id} value={c.nome}>{c.nome}</option>)}</select>
          <div className="grid grid-cols-5 gap-1 bg-slate-50 p-1 rounded-xl border border-slate-100">{['V', '1/4', '1/2', '3/4', 'C'].map(lvl => (<button key={lvl} onClick={() => setFuelLevel(lvl)} className={`py-2 text-[10px] font-bold rounded-lg ${fuelLevel === lvl ? 'bg-blue-600 text-white' : 'text-slate-400'}`}>{lvl}</button>))}</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2"><input type="number" value={activeChecklist.km} onChange={e => setActiveChecklist({ ...activeChecklist, km: e.target.value })} placeholder="KM" className="border-2 border-slate-100 p-3 rounded-xl bg-slate-50 font-bold"/><label className={`flex items-center justify-center gap-2 border-2 rounded-xl cursor-pointer ${kmPhotoPreview ? 'border-emerald-500 bg-emerald-50 text-emerald-600' : 'border-dashed border-slate-300 text-slate-400'}`}><Camera size={18}/> {kmPhotoPreview ? 'OK' : 'Foto KM'}<input type="file" className="hidden" onChange={e => { const f = e.target.files[0]; if (f) { setKmPhotoFile(f); setKmPhotoPreview(URL.createObjectURL(f)); } }} /></label></div>
        </div>
        <div className="space-y-4">{Object.entries(items.reduce((acc, item) => { if (!acc[item.categoria]) acc[item.categoria] = []; acc[item.categoria].push(item); return acc; }, {})).map(([part, partItems]) => (<div key={part} className="bg-white rounded-3xl border overflow-hidden shadow-sm"><button onClick={() => setExpandedPart(expandedPart === part ? '' : part)} className="w-full p-5 flex justify-between items-center font-bold text-slate-800">{part} {expandedPart === part ? <ChevronUp size={20}/> : <ChevronDown size={20}/>}</button>{expandedPart === part && (<div className="border-t">{partItems.map(item => (<div key={item.id} className="p-4 border-b last:border-0"><p className="font-semibold mb-3 text-sm text-slate-700">{item.nome_item}</p><div className="flex gap-2"><button onClick={() => handleAnswer(item, 'OK')} className={`flex-1 py-2 text-xs font-bold rounded-lg border ${activeChecklist.answers[item.id]?.status === 'OK' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-400'}`}>OK</button><button onClick={() => handleAnswer(item, 'Não OK')} className={`flex-1 py-2 text-xs font-bold rounded-lg border ${activeChecklist.answers[item.id]?.status === 'Não OK' ? 'bg-red-600 text-white border-red-600' : 'bg-white text-slate-400'}`}>AVARIA</button><button onClick={() => handleAnswer(item, 'NA')} className={`flex-1 py-2 text-xs font-bold rounded-lg border ${activeChecklist.answers[item.id]?.status === 'NA' ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-400'}`}>N/A</button></div></div>))}</div>)}</div>))}</div>
      </div>
      <div className="absolute bottom-0 w-full bg-white/90 backdrop-blur-md p-6 border-t shadow-2xl"><button disabled={!isComplete} onClick={() => setShowSignature(true)} className={`w-full py-4 rounded-2xl font-bold text-lg transition-all ${isComplete ? 'bg-blue-600 text-white shadow-lg' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}>Finalizar Checklist</button></div>
    </div>
  );
};

const HistoryScreen = ({ onNavigate }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { supabaseClient.from('frota_pcb_pai').select('*, frota_pcb_veiculos(placa), frota_pcb_filho(*, frota_pcb_evidencias(*))').order('created_at', { ascending: false }).then(r => { setData(r.data || []); setLoading(false); }); }, []);
  return (
    <div className="flex flex-col h-full bg-slate-50">
      <div className="bg-white px-6 pt-8 pb-4 border-b flex items-center gap-4"><button onClick={() => onNavigate('home')} className="p-2 bg-slate-100 rounded-full"><ChevronLeft /></button><h2 className="font-extrabold text-2xl">Histórico</h2></div>
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">{loading ? <Loader2 className="animate-spin mx-auto"/> : data.map(h => (<div key={h.id} className="bg-white p-5 rounded-2xl border shadow-sm"><div className="flex justify-between items-start mb-2"><span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-md ${h.tipo_vistoria === 'retirada' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{h.tipo_vistoria}</span><span className="text-[10px] text-slate-400">{new Date(h.created_at).toLocaleDateString()}</span></div><h4 className="font-bold text-lg">{h.frota_pcb_veiculos?.placa}</h4><div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl"><p><strong>Condutor:</strong> {h.nome_condutor}</p><p><strong>KM:</strong> {h.quilometragem}</p></div></div>))}</div>
    </div>
  );
};

const BottomNav = ({ currentScreen, onNavigate, userRole }) => {
  const tabs = [{ id: 'home', icon: Home, label: 'Home' }, { id: 'frota', icon: Car, label: 'Frota' }, { id: 'motoristas', icon: Users, label: 'Motoristas' }, { id: 'manutencao', icon: Wrench, label: 'Oficina' }, { id: 'perfil', icon: User, label: 'Perfil' }];
  if (userRole === 'admin') tabs.splice(4, 0, { id: 'adminpanel', icon: ShieldCheck, label: 'Admin' });
  return (
    <div className="bg-white border-t px-2 py-3 flex justify-between items-center z-50 relative overflow-x-auto no-scrollbar">{tabs.map(tab => (<button key={tab.id} onClick={() => onNavigate(tab.id)} className={`flex-1 flex flex-col items-center justify-center transition-all min-w-[60px] ${currentScreen === tab.id ? 'text-blue-600' : 'text-slate-400'}`}><tab.icon size={22} /><span className="text-[9px] mt-1 font-bold">{tab.label}</span></button>))}</div>
  );
};

export default function App() {
  const [isConfigured, setIsConfigured] = useState(false);
  const [session, setSession] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [currentScreen, setCurrentScreen] = useState('home');
  const [screenProps, setScreenProps] = useState({});
  const [depsLoaded, setDepsLoaded] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2', 'supabase').then(() => {
      initSupabase();
      setDepsLoaded(true);

      const fetchUserRole = async (userEmail) => {
        const { data } = await supabaseClient.from('app_usuarios').select('*').eq('email', userEmail).single();
        if (data && data.ativo) {
          setUserRole(data.role);
        } else if (userEmail === 'adilsonl677@gmail.com' || userEmail === 'admin@frota.com') {
          await supabaseClient.from('app_usuarios').upsert({ email: userEmail, role: 'admin', ativo: true });
          setUserRole('admin');
        } else {
          setUserRole('vistoriador');
        }
      };

      supabaseClient.auth.onAuthStateChange(async (_event, authSession) => {
        if (authSession) {
          setSession(authSession);
          await fetchUserRole(authSession.user.email);
        } else {
          setSession(null);
          setUserRole(null);
        }
        setCheckingAuth(false);
      });

      supabaseClient.auth.getSession().then(({ data: { session: s } }) => {
        if (s) {
          setSession(s);
          fetchUserRole(s.user.email).finally(() => setCheckingAuth(false));
        } else {
          setCheckingAuth(false);
        }
      });
    });
  }, []);

  const navigate = (screen, props = {}) => { setScreenProps(props); setCurrentScreen(screen); };

  if (!depsLoaded || checkingAuth) return <LoadingOverlay message="A carregar ambiente seguro..." />;

  return (
    <div className="bg-slate-100 min-h-screen flex items-center justify-center p-2 sm:p-4 md:p-6 lg:p-8 font-sans">
      <div className="bg-white w-full h-[100dvh] sm:h-[90vh] md:h-[85vh] lg:h-[80vh] max-w-sm sm:max-w-md md:max-w-lg lg:max-w-2xl xl:max-w-4xl rounded-none sm:rounded-2xl md:rounded-[2.5rem] shadow-none sm:shadow-lg md:shadow-xl lg:shadow-2xl overflow-hidden flex flex-col relative border-0 md:border">
        {!session ? <LoginScreen /> : !isConfigured ? <SetupScreen onConfigured={() => setIsConfigured(true)} /> : (
          <>
            <div className="flex-1 overflow-hidden relative">
              {currentScreen === 'home' && <HomeScreen onNavigate={navigate} userSession={session} />}
              {currentScreen === 'frota' && <FrotaScreen userRole={userRole} />}
              {currentScreen === 'motoristas' && <MotoristasScreen />}
              {currentScreen === 'manutencao' && <ManutencaoScreen />}
              {currentScreen === 'perfil' && <ProfileScreen userSession={session} onLogout={() => supabaseClient.auth.signOut()} />}
              {currentScreen === 'adminpanel' && userRole === 'admin' && <AdminPanelScreen />}
              {currentScreen === 'consult' && <ConsultScreen onNavigate={navigate} />}
              {currentScreen === 'checklist' && <ChecklistScreen onNavigate={navigate} userSession={session} {...screenProps} />}
              {currentScreen === 'history' && <HistoryScreen onNavigate={navigate} />}
            </div>
            <BottomNav currentScreen={currentScreen} onNavigate={navigate} userRole={userRole} />
          </>
        )}
      </div>
    </div>
  );
}
