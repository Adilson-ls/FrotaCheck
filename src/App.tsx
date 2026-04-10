/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo } from 'react';
import { 
  Truck, 
  CheckCircle, 
  AlertTriangle, 
  LogOut, 
  Plus, 
  History, 
  LayoutDashboard, 
  Car, 
  User, 
  ChevronRight, 
  Search,
  Check,
  X,
  Camera,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  auth, 
  db, 
  loginWithGoogle, 
  logout, 
  handleFirestoreError, 
  OperationType,
  Vehicle,
  Checklist,
  UserProfile
} from './lib/firebase';
import { 
  onAuthStateChanged, 
  User as FirebaseUser 
} from 'firebase/auth';
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  onSnapshot, 
  query, 
  where,
  orderBy, 
  limit,
  addDoc, 
  Timestamp,
  updateDoc,
  deleteDoc
} from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';

// --- Constants ---

const PERGUNTAS_CHECKLIST = [
  { id: 'pneus', categoria: 'Mecânica', texto: 'Estado e pressão dos pneus' },
  { id: 'luzes', categoria: 'Elétrica', texto: 'Faróis, setas e luzes de freio' },
  { id: 'oleo', categoria: 'Mecânica', texto: 'Nível de óleo e fluídos' },
  { id: 'limpeza', categoria: 'Estética', texto: 'Limpeza interna e externa' },
  { id: 'documentos', categoria: 'Legal', texto: 'Documentação do veículo' },
  { id: 'combustivel', categoria: 'Geral', texto: 'Nível de combustível' },
];

// --- Components ---

const LoadingScreen = () => (
  <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50">
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
    >
      <Truck className="w-12 h-12 text-blue-600" />
    </motion.div>
    <p className="mt-4 text-slate-600 font-medium">Carregando FrotaCheck...</p>
  </div>
);

export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'login' | 'motorista_home' | 'checklist' | 'gestor_home' | 'gestor_veiculos' | 'gestor_veiculo_form'>('login');
  
  // App State
  const [veiculos, setVeiculos] = useState<Vehicle[]>([]);
  const [historicoChecklists, setHistoricoChecklists] = useState<Checklist[]>([]);
  const [selectedVeiculo, setSelectedVeiculo] = useState<Vehicle | null>(null);
  const [editingVeiculo, setEditingVeiculo] = useState<Vehicle | null>(null);

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        // Fetch or create profile
        const profileRef = doc(db, 'users', firebaseUser.uid);
        try {
          const profileSnap = await getDoc(profileRef);
          if (profileSnap.exists()) {
            setProfile(profileSnap.data() as UserProfile);
          } else {
            // Default to driver if not exists (or we can show a role selection)
            // For this MVP, we'll let them choose on first login or assume driver
            // But the prompt says "Entrar como Motorista" or "Entrar como Gestor"
            // We'll handle this in the login screen
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, `users/${firebaseUser.uid}`);
        }
      } else {
        setProfile(null);
        setView('login');
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  // Data Listeners
  useEffect(() => {
    if (!user || !profile) return;

    const vQuery = query(collection(db, 'vehicles'), orderBy('plate'));
    const unsubscribeV = onSnapshot(vQuery, (snapshot) => {
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Vehicle));
      setVeiculos(list);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'vehicles'));

    const cQuery = profile.role === 'manager' 
      ? query(collection(db, 'checklists'), orderBy('timestamp', 'desc'), limit(50))
      : query(collection(db, 'checklists'), where('driverId', '==', user.uid), orderBy('timestamp', 'desc'), limit(50));
    
    const unsubscribeC = onSnapshot(cQuery, (snapshot) => {
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Checklist));
      setHistoricoChecklists(list);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'checklists'));

    return () => {
      unsubscribeV();
      unsubscribeC();
    };
  }, [user, profile]);

  // View Logic
  useEffect(() => {
    if (profile) {
      if (profile.role === 'driver') {
        setView('motorista_home');
      } else {
        setView('gestor_home');
      }
    }
  }, [profile]);

  // --- Handlers ---

  const handleLogin = async (role: 'driver' | 'manager') => {
    try {
      const firebaseUser = await loginWithGoogle();
      if (firebaseUser) {
        const profileRef = doc(db, 'users', firebaseUser.uid);
        const profileSnap = await getDoc(profileRef);
        
        let userProfile: UserProfile;
        if (profileSnap.exists()) {
          userProfile = profileSnap.data() as UserProfile;
          // If they try to log in with a different role than stored, we respect the stored one
          // or we could update it. For MVP, we respect the stored one.
        } else {
          userProfile = {
            uid: firebaseUser.uid,
            email: firebaseUser.email || '',
            displayName: firebaseUser.displayName || 'Usuário',
            role: role
          };
          await setDoc(profileRef, userProfile);
        }
        setProfile(userProfile);
        toast.success(`Bem-vindo, ${userProfile.displayName}!`);
      }
    } catch (error) {
      toast.error('Falha ao entrar com Google.');
    }
  };

  const handleLogout = async () => {
    await logout();
    setView('login');
    toast.info('Sessão encerrada.');
  };

  // --- Renderers ---

  if (loading) return <LoadingScreen />;

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Toaster position="top-center" />
      
      <AnimatePresence mode="wait">
        {view === 'login' && (
          <motion.div 
            key="login"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex items-center justify-center min-h-screen p-4"
          >
            <Card className="w-full max-w-md shadow-xl border-none">
              <CardHeader className="text-center space-y-4">
                <div className="mx-auto bg-blue-600 p-3 rounded-2xl w-fit shadow-lg shadow-blue-200">
                  <Truck className="w-10 h-10 text-white" />
                </div>
                <div>
                  <CardTitle className="text-3xl font-bold tracking-tight">FrotaCheck</CardTitle>
                  <CardDescription className="text-slate-500">Sistema de Inspeção Veicular</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 pt-4">
                <Button 
                  onClick={() => handleLogin('driver')} 
                  className="w-full h-14 text-lg font-semibold bg-blue-600 hover:bg-blue-700 transition-all"
                >
                  <User className="mr-2 w-5 h-5" /> Entrar como Motorista
                </Button>
                <Button 
                  onClick={() => handleLogin('manager')} 
                  variant="outline" 
                  className="w-full h-14 text-lg font-semibold border-2 hover:bg-slate-50"
                >
                  <LayoutDashboard className="mr-2 w-5 h-5" /> Entrar como Gestor
                </Button>
              </CardContent>
              <CardFooter className="justify-center">
                <p className="text-xs text-slate-400">© 2026 FrotaCheck MVP</p>
              </CardFooter>
            </Card>
          </motion.div>
        )}

        {profile?.role === 'driver' && (
          <DriverView 
            view={view} 
            setView={setView} 
            veiculos={veiculos} 
            selectedVeiculo={selectedVeiculo}
            setSelectedVeiculo={setSelectedVeiculo}
            profile={profile}
            handleLogout={handleLogout}
          />
        )}

        {profile?.role === 'manager' && (
          <ManagerView 
            view={view} 
            setView={setView} 
            veiculos={veiculos} 
            historico={historicoChecklists}
            editingVeiculo={editingVeiculo}
            setEditingVeiculo={setEditingVeiculo}
            profile={profile}
            handleLogout={handleLogout}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Driver View ---

function DriverView({ view, setView, veiculos, selectedVeiculo, setSelectedVeiculo, profile, handleLogout }: any) {
  const [km, setKm] = useState('');
  const [respostas, setRespostas] = useState<Record<string, 'CONFORME' | 'NAO_CONFORME'>>({});
  const [submitting, setSubmitting] = useState(false);

  const isFormComplete = useMemo(() => {
    return km !== '' && PERGUNTAS_CHECKLIST.every(p => respostas[p.id]);
  }, [km, respostas]);

  const handleSubmitChecklist = async () => {
    if (!selectedVeiculo || !isFormComplete) return;
    setSubmitting(true);

    const status = Object.values(respostas).includes('NAO_CONFORME') ? 'REPROVADO' : 'APROVADO';
    
    const checklistData: Partial<Checklist> = {
      vehicleId: selectedVeiculo.id,
      vehiclePlate: selectedVeiculo.plate,
      vehicleModel: selectedVeiculo.model,
      driverId: profile.uid,
      driverName: profile.displayName,
      driverEmail: profile.email,
      timestamp: Timestamp.now(),
      km: Number(km),
      responses: respostas,
      status: status as 'APROVADO' | 'REPROVADO'
    };

    try {
      await addDoc(collection(db, 'checklists'), checklistData);
      
      // Update vehicle status
      const vRef = doc(db, 'vehicles', selectedVeiculo.id);
      await updateDoc(vRef, {
        lastChecklistAt: Timestamp.now(),
        lastChecklistStatus: status,
        status: status === 'REPROVADO' ? 'MANUTENÇÃO' : 'EM USO'
      });

      toast.success('Checklist enviado com sucesso!');
      setView('motorista_home');
      setSelectedVeiculo(null);
      setKm('');
      setRespostas({});
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'checklists');
      toast.error('Erro ao enviar checklist.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto min-h-screen flex flex-col">
      <header className="bg-white border-b p-4 flex justify-between items-center sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <Truck className="text-blue-600 w-6 h-6" />
          <h1 className="font-bold text-lg">FrotaCheck</h1>
        </div>
        <Button variant="ghost" size="icon" onClick={handleLogout}>
          <LogOut className="w-5 h-5 text-slate-500" />
        </Button>
      </header>

      <main className="flex-1 p-4 pb-24">
        {view === 'motorista_home' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <div className="mb-6">
              <h2 className="text-2xl font-bold">Olá, {profile.displayName.split(' ')[0]}</h2>
              <p className="text-slate-500">Selecione um veículo para iniciar</p>
            </div>

            <div className="grid gap-3">
              {veiculos.map((v: Vehicle) => (
                <Card 
                  key={v.id} 
                  className="cursor-pointer hover:border-blue-300 transition-colors active:scale-[0.98]"
                  onClick={() => {
                    setSelectedVeiculo(v);
                    setView('checklist');
                  }}
                >
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-xl ${v.status === 'DISPONÍVEL' ? 'bg-green-100 text-green-700' : v.status === 'MANUTENÇÃO' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                        <Car className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="font-bold text-lg leading-tight">{v.plate}</p>
                        <p className="text-sm text-slate-500">{v.model}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant={v.status === 'DISPONÍVEL' ? 'outline' : 'secondary'} className={v.status === 'DISPONÍVEL' ? 'text-green-600 border-green-200' : ''}>
                        {v.status}
                      </Badge>
                      <ChevronRight className="w-5 h-5 text-slate-300 ml-auto mt-1" />
                    </div>
                  </CardContent>
                </Card>
              ))}
              {veiculos.length === 0 && (
                <div className="text-center py-12 text-slate-400">
                  <Car className="w-12 h-12 mx-auto mb-2 opacity-20" />
                  <p>Nenhum veículo cadastrado.</p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {view === 'checklist' && selectedVeiculo && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <div className="flex items-center gap-2 mb-4">
              <Button variant="ghost" size="sm" onClick={() => setView('motorista_home')}>
                Voltar
              </Button>
              <h2 className="font-bold text-xl">Checklist: {selectedVeiculo.plate}</h2>
            </div>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-slate-500 uppercase tracking-wider">Informações Iniciais</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="km">Quilometragem Atual (Km)</Label>
                  <Input 
                    id="km" 
                    type="number" 
                    placeholder="Ex: 150230" 
                    value={km}
                    onChange={(e) => setKm(e.target.value)}
                    className="h-12 text-lg"
                  />
                </div>
              </CardContent>
            </Card>

            <div className="space-y-4">
              <h3 className="font-bold text-lg px-1">Itens de Inspeção</h3>
              {PERGUNTAS_CHECKLIST.map((p) => (
                <Card key={p.id} className={respostas[p.id] === 'NAO_CONFORME' ? 'border-red-200 bg-red-50/30' : ''}>
                  <CardContent className="p-4">
                    <div className="flex flex-col gap-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <Badge variant="outline" className="mb-1 text-[10px] uppercase font-bold">{p.categoria}</Badge>
                          <p className="font-medium">{p.texto}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          variant={respostas[p.id] === 'CONFORME' ? 'default' : 'outline'}
                          className={`flex-1 h-12 ${respostas[p.id] === 'CONFORME' ? 'bg-green-600 hover:bg-green-700' : ''}`}
                          onClick={() => setRespostas(prev => ({ ...prev, [p.id]: 'CONFORME' }))}
                        >
                          <Check className="w-4 h-4 mr-2" /> OK
                        </Button>
                        <Button 
                          variant={respostas[p.id] === 'NAO_CONFORME' ? 'destructive' : 'outline'}
                          className="flex-1 h-12"
                          onClick={() => setRespostas(prev => ({ ...prev, [p.id]: 'NAO_CONFORME' }))}
                        >
                          <AlertTriangle className="w-4 h-4 mr-2" /> Avaria
                        </Button>
                      </div>
                      {respostas[p.id] === 'NAO_CONFORME' && (
                        <div className="mt-2 p-3 bg-white rounded-lg border border-red-100 flex items-center justify-center gap-2 text-red-600 text-sm font-medium">
                          <Camera className="w-4 h-4" /> Capturar Foto da Avaria
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Button 
              className="w-full h-14 text-lg font-bold shadow-lg shadow-blue-100" 
              disabled={!isFormComplete || submitting}
              onClick={handleSubmitChecklist}
            >
              {submitting ? 'Enviando...' : 'Finalizar Inspeção'}
            </Button>
          </motion.div>
        )}
      </main>
    </div>
  );
}

// --- Manager View ---

function ManagerView({ view, setView, veiculos, historico, editingVeiculo, setEditingVeiculo, profile, handleLogout }: any) {
  const [isAddingVeiculo, setIsAddingVeiculo] = useState(false);
  const [formData, setFormData] = useState({ plate: '', model: '', status: 'DISPONÍVEL' });

  const stats = useMemo(() => {
    const total = historico.length;
    const aprovados = historico.filter((h: Checklist) => h.status === 'APROVADO').length;
    const reprovados = total - aprovados;
    return { total, aprovados, reprovados };
  }, [historico]);

  const handleSaveVeiculo = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingVeiculo) {
        const vRef = doc(db, 'vehicles', editingVeiculo.id);
        await updateDoc(vRef, formData);
        toast.success('Veículo atualizado!');
      } else {
        await addDoc(collection(db, 'vehicles'), formData);
        toast.success('Veículo adicionado!');
      }
      setEditingVeiculo(null);
      setIsAddingVeiculo(false);
      setFormData({ plate: '', model: '', status: 'DISPONÍVEL' });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'vehicles');
    }
  };

  const handleDeleteVeiculo = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este veículo?')) {
      try {
        await deleteDoc(doc(db, 'vehicles', id));
        toast.success('Veículo excluído.');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `vehicles/${id}`);
      }
    }
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-slate-900 text-white p-6 flex flex-col">
        <div className="flex items-center gap-3 mb-10">
          <div className="bg-blue-600 p-2 rounded-lg">
            <Truck className="w-6 h-6" />
          </div>
          <h1 className="font-bold text-xl tracking-tight">FrotaCheck</h1>
        </div>

        <nav className="space-y-2 flex-1">
          <Button 
            variant={view === 'gestor_home' ? 'secondary' : 'ghost'} 
            className="w-full justify-start" 
            onClick={() => setView('gestor_home')}
          >
            <LayoutDashboard className="mr-2 w-4 h-4" /> Dashboard
          </Button>
          <Button 
            variant={view === 'gestor_veiculos' ? 'secondary' : 'ghost'} 
            className="w-full justify-start" 
            onClick={() => setView('gestor_veiculos')}
          >
            <Car className="mr-2 w-4 h-4" /> Frota de Veículos
          </Button>
        </nav>

        <div className="pt-6 border-t border-slate-800">
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-xs font-bold">
              {profile.displayName.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium truncate">{profile.displayName}</p>
              <p className="text-xs text-slate-400">Gestor</p>
            </div>
          </div>
          <Button variant="ghost" className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-900/20" onClick={handleLogout}>
            <LogOut className="mr-2 w-4 h-4" /> Sair
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-auto">
        {view === 'gestor_home' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
            <div className="flex justify-between items-end">
              <div>
                <h2 className="text-3xl font-bold">Dashboard</h2>
                <p className="text-slate-500">Visão geral da frota e inspeções</p>
              </div>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Total de Inspeções</CardDescription>
                  <CardTitle className="text-4xl font-bold">{stats.total}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center text-xs text-slate-400">
                    <History className="w-3 h-3 mr-1" /> Últimos 30 dias
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Aprovados</CardDescription>
                  <CardTitle className="text-4xl font-bold text-green-600">{stats.aprovados}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-green-500 h-full" style={{ width: `${(stats.aprovados / stats.total) * 100 || 0}%` }} />
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Reprovados / Avarias</CardDescription>
                  <CardTitle className="text-4xl font-bold text-red-600">{stats.reprovados}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-red-500 h-full" style={{ width: `${(stats.reprovados / stats.total) * 100 || 0}%` }} />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent History */}
            <Card>
              <CardHeader>
                <CardTitle>Histórico Recente</CardTitle>
                <CardDescription>Últimas inspeções realizadas pelos motoristas</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Data/Hora</TableHead>
                      <TableHead>Veículo</TableHead>
                      <TableHead>Motorista</TableHead>
                      <TableHead>Km</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {historico.map((h: Checklist) => (
                      <TableRow key={h.id}>
                        <TableCell className="font-medium">
                          {h.timestamp.toDate().toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                        </TableCell>
                        <TableCell>
                          <div className="font-bold">{h.vehiclePlate}</div>
                          <div className="text-xs text-slate-500">{h.vehicleModel}</div>
                        </TableCell>
                        <TableCell>{h.driverName}</TableCell>
                        <TableCell>{h.km.toLocaleString()} km</TableCell>
                        <TableCell>
                          <Badge variant={h.status === 'APROVADO' ? 'default' : 'destructive'} className={h.status === 'APROVADO' ? 'bg-green-100 text-green-700 hover:bg-green-100' : ''}>
                            {h.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm">Ver Detalhes</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    {historico.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-10 text-slate-400">
                          Nenhuma inspeção registrada.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {view === 'gestor_veiculos' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-3xl font-bold">Frota de Veículos</h2>
                <p className="text-slate-500">Gerencie os veículos cadastrados no sistema</p>
              </div>
              <Dialog open={isAddingVeiculo} onOpenChange={setIsAddingVeiculo}>
                <DialogTrigger render={
                  <Button onClick={() => {
                    setEditingVeiculo(null);
                    setFormData({ plate: '', model: '', status: 'DISPONÍVEL' });
                  }}>
                    <Plus className="mr-2 w-4 h-4" /> Novo Veículo
                  </Button>
                } />
                <DialogContent>
                  <form onSubmit={handleSaveVeiculo}>
                    <DialogHeader>
                      <DialogTitle>{editingVeiculo ? 'Editar Veículo' : 'Adicionar Novo Veículo'}</DialogTitle>
                      <DialogDescription>Preencha os dados do veículo para o checklist.</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid gap-2">
                        <Label htmlFor="plate">Placa</Label>
                        <Input 
                          id="plate" 
                          placeholder="ABC-1234" 
                          value={formData.plate}
                          onChange={(e) => setFormData({...formData, plate: e.target.value})}
                          required
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="model">Modelo</Label>
                        <Input 
                          id="model" 
                          placeholder="Ex: MB Accelo 1016" 
                          value={formData.model}
                          onChange={(e) => setFormData({...formData, model: e.target.value})}
                          required
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="status">Status Inicial</Label>
                        <Select 
                          value={formData.status} 
                          onValueChange={(v: any) => setFormData({...formData, status: v})}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione o status" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="DISPONÍVEL">Disponível</SelectItem>
                            <SelectItem value="EM USO">Em Uso</SelectItem>
                            <SelectItem value="MANUTENÇÃO">Manutenção</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button type="submit">Salvar Veículo</Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="pl-6">Placa</TableHead>
                      <TableHead>Modelo</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Última Inspeção</TableHead>
                      <TableHead className="text-right pr-6">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {veiculos.map((v: Vehicle) => (
                      <TableRow key={v.id}>
                        <TableCell className="pl-6 font-bold">{v.plate}</TableCell>
                        <TableCell>{v.model}</TableCell>
                        <TableCell>
                          <Badge variant={v.status === 'DISPONÍVEL' ? 'outline' : 'secondary'} className={v.status === 'DISPONÍVEL' ? 'text-green-600 border-green-200' : ''}>
                            {v.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {v.lastChecklistAt ? (
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-slate-500">
                                {v.lastChecklistAt.toDate().toLocaleDateString()}
                              </span>
                              <Badge variant="outline" className={v.lastChecklistStatus === 'APROVADO' ? 'text-green-600' : 'text-red-600'}>
                                {v.lastChecklistStatus}
                              </Badge>
                            </div>
                          ) : '-'}
                        </TableCell>
                        <TableCell className="text-right pr-6 space-x-2">
                          <Button variant="ghost" size="sm" onClick={() => {
                            setEditingVeiculo(v);
                            setFormData({ plate: v.plate, model: v.model, status: v.status });
                            setIsAddingVeiculo(true);
                          }}>Editar</Button>
                          <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-600" onClick={() => handleDeleteVeiculo(v.id)}>Excluir</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </main>
    </div>
  );
}
