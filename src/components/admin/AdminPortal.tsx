import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import {
  BarChart3,
  Cake,
  CheckCircle2,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { auth } from '../../firebase';
import {
  checkIsAuthorizedAdmin,
  deleteClient,
  fetchBenefitCountsFromFirestore,
  subscribeClients,
} from '../../services/clientService';
import {
  BENEFIT_CATEGORIES,
  type BenefitCountReportItem,
  type ClientRecord,
} from '../../types/client';
import { BrandMark } from '../BrandMark';
import { AdminAuthGate } from './AdminAuthGate';
import { AdminDashboard } from './AdminDashboard';
import { BenefitsReportView } from './BenefitsReportView';
import { BirthdaysView } from './BirthdaysView';
import { ClientDetailModal } from './ClientDetailModal';
import { ClientForm } from './ClientForm';
import { ClientList } from './ClientList';
import { PrintSheetModal } from './PrintSheetModal';
import { TeamLgpdView } from './TeamLgpdView';

type AdminTab = 'dashboard' | 'clients' | 'form' | 'birthdays' | 'reports' | 'lgpd';

interface AdminPortalProps {
  onBackToSite: () => void;
}

const TAB_TITLES: Record<AdminTab, string> = {
  dashboard: 'Visão Geral',
  clients: 'Base de Clientes',
  form: 'Cadastro de Cliente',
  birthdays: 'Aniversariantes',
  reports: 'Relatório de Benefícios',
  lgpd: 'LGPD & Equipe',
};

export function AdminPortal({ onBackToSite }: AdminPortalProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [checkingRole, setCheckingRole] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [clientsLoading, setClientsLoading] = useState(true);
  const [firestoreError, setFirestoreError] = useState<Error | null>(null);

  const [benefitReport, setBenefitReport] = useState<BenefitCountReportItem[]>(() =>
    BENEFIT_CATEGORIES.map((category) => ({ category, count: 0 }))
  );
  const [totalFromServer, setTotalFromServer] = useState(0);
  const [reportLoading, setReportLoading] = useState(false);

  const [editingClient, setEditingClient] = useState<ClientRecord | null>(null);
  const [viewingClient, setViewingClient] = useState<ClientRecord | null>(null);
  const [printingClient, setPrintingClient] = useState<ClientRecord | null>(null);

  const [sessionVaultPassphrase, setSessionVaultPassphrase] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  if (firestoreError) {
    throw firestoreError;
  }

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthLoading(false);

      if (!nextUser) {
        setIsAuthorized(false);
        setClients([]);
        return;
      }

      setCheckingRole(true);
      try {
        const ok = await checkIsAuthorizedAdmin(
          nextUser.uid,
          nextUser.email,
          nextUser.emailVerified
        );
        setIsAuthorized(ok);
      } finally {
        setCheckingRole(false);
      }
    });
    return () => unsub();
  }, []);

  const refreshReport = useCallback(async () => {
    if (!user || !isAuthorized) return;
    setReportLoading(true);
    try {
      const result = await fetchBenefitCountsFromFirestore();
      setBenefitReport(result.items);
      setTotalFromServer(result.total);
    } catch (err) {
      if (err instanceof Error) setFirestoreError(err);
    } finally {
      setReportLoading(false);
    }
  }, [user, isAuthorized]);

  useEffect(() => {
    if (!user || !isAuthorized) return;
    setClientsLoading(true);

    const unsub = subscribeClients(
      (list) => {
        setClients(list);
        setClientsLoading(false);
        void refreshReport();
      },
      (err) => {
        setClientsLoading(false);
        setFirestoreError(err);
      }
    );

    return () => unsub();
  }, [user, isAuthorized, refreshReport]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  if (!user || authLoading || checkingRole || !isAuthorized) {
    return (
      <AdminAuthGate
        user={user}
        authLoading={authLoading}
        isAuthorized={isAuthorized}
        checkingRole={checkingRole}
        onBackToSite={onBackToSite}
      />
    );
  }

  const handleNewClient = () => {
    setEditingClient(null);
    setActiveTab('form');
    setSidebarOpen(false);
  };

  const handleEditClient = (client: ClientRecord) => {
    setViewingClient(null);
    setEditingClient(client);
    setActiveTab('form');
  };

  const handleDeleteClient = async (client: ClientRecord) => {
    await deleteClient(client);
    if (viewingClient?.id === client.id) setViewingClient(null);
    showToast(`Cadastro de ${client.fullName} excluído.`);
  };

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'dashboard', label: 'Visão Geral', icon: LayoutDashboard },
    { id: 'clients', label: 'Clientes', icon: Users },
    { id: 'form', label: editingClient ? 'Editar Cadastro' : 'Novo Cadastro', icon: PlusCircle },
    { id: 'birthdays', label: 'Aniversariantes', icon: Cake },
    { id: 'reports', label: 'Relatórios', icon: BarChart3 },
    { id: 'lgpd', label: 'Equipe & LGPD', icon: ShieldCheck },
  ];

  return (
    <>
      <div className="no-print min-h-screen bg-[#F6F7F6] text-[#182825] flex">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden no-print"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`no-print fixed lg:static inset-y-0 left-0 z-50 w-64 bg-[#182825] text-[#FAF8F4] flex flex-col justify-between transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          <div className="h-16 px-5 border-b border-white/15 flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <BrandMark className="w-6 h-6 shrink-0" inverted />
              <span className="font-serif text-base font-semibold truncate">
                Vasconcelos &amp; Coutinho
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1 text-[#C7D0CD] hover:text-white cursor-pointer"
              aria-label="Fechar barra lateral"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="p-3 space-y-1" aria-label="Menu administrativo">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === 'form' && activeTab !== 'form') {
                      setEditingClient(null);
                    }
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-white/12 text-white'
                      : 'text-[#C7D0CD] hover:bg-white/6 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/15 space-y-3">
          <div className="text-xs">
            <p className="font-medium text-white truncate">{user.displayName || 'Administrador'}</p>
            <p className="text-[11px] text-[#A3B1AD] truncate">{user.email}</p>
          </div>

          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={onBackToSite}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-1.5 text-xs font-medium bg-white/8 hover:bg-white/14 text-[#FAF8F4] rounded-md transition-colors cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Ver Site Público
            </button>
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-1.5 text-xs font-medium text-[#D4B483] hover:bg-white/8 rounded-md transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Encerrar Sessão
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Breadcrumb Bar */}
        <header className="no-print h-16 bg-white border-b border-[#E4E7E5] px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Abrir menu lateral"
              className="lg:hidden p-2 rounded-md border border-[#DCE0DE] text-[#182825] cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="text-xs text-[#5B6663] flex items-center gap-2 truncate">
              <span className="hidden sm:inline">Painel Administrativo</span>
              <span className="hidden sm:inline" aria-hidden="true">/</span>
              <span className="font-semibold text-[#182825] truncate">
                {TAB_TITLES[activeTab]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden md:inline text-xs font-mono text-[#5B6663] tabular-nums">
              {clients.length} cliente(s) carregado(s)
            </span>
          </div>
        </header>

        <main className="no-print flex-1 p-6 lg:p-8 overflow-y-auto">
          {toastMessage && (
            <div className="mb-6 p-3.5 rounded-md bg-[#F0FDF4] border border-[#BBF7D0] flex items-center justify-between gap-3 text-xs font-medium text-[#166534]">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                {toastMessage}
              </span>
              <button
                type="button"
                onClick={() => setToastMessage(null)}
                className="text-[#166534] hover:opacity-70 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {activeTab === 'dashboard' && (
            <AdminDashboard
              clients={clients}
              benefitReport={benefitReport}
              totalFromServer={totalFromServer}
              reportLoading={reportLoading}
              onRefreshReport={() => void refreshReport()}
              onNewClient={handleNewClient}
              onViewClient={(c) => setViewingClient(c)}
              onPrintClient={(c) => setPrintingClient(c)}
              onNavigateTab={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'clients' && (
            <ClientList
              clients={clients}
              loading={clientsLoading}
              onNewClient={handleNewClient}
              onViewClient={(c) => setViewingClient(c)}
              onEditClient={handleEditClient}
              onPrintClient={(c) => setPrintingClient(c)}
              onDeleteClient={handleDeleteClient}
            />
          )}

          {activeTab === 'form' && (
            <ClientForm
              editingClient={editingClient}
              sessionVaultPassphrase={sessionVaultPassphrase}
              onUpdateSessionVaultPassphrase={setSessionVaultPassphrase}
              onSuccess={(msg) => {
                setEditingClient(null);
                setActiveTab('clients');
                showToast(msg);
              }}
              onCancel={() => {
                setEditingClient(null);
                setActiveTab('clients');
              }}
            />
          )}

          {activeTab === 'birthdays' && (
            <BirthdaysView
              clients={clients}
              onViewClient={(c) => setViewingClient(c)}
            />
          )}

          {activeTab === 'reports' && (
            <BenefitsReportView
              benefitReport={benefitReport}
              totalFromServer={totalFromServer}
              loading={reportLoading}
              onRefresh={() => void refreshReport()}
            />
          )}

          {activeTab === 'lgpd' && (
            <TeamLgpdView
              currentUserEmail={user.email}
              currentUserUid={user.uid}
              sessionVaultPassphrase={sessionVaultPassphrase}
              onUpdateSessionVaultPassphrase={setSessionVaultPassphrase}
            />
          )}
        </main>
      </div>
      </div>

      {/* Modals */}
      {viewingClient && (
        <ClientDetailModal
          client={viewingClient}
          sessionVaultPassphrase={sessionVaultPassphrase}
          onUpdateSessionVaultPassphrase={setSessionVaultPassphrase}
          onEdit={handleEditClient}
          onPrint={(c) => {
            setViewingClient(null);
            setPrintingClient(c);
          }}
          onClose={() => setViewingClient(null)}
        />
      )}

      {printingClient && (
        <PrintSheetModal
          client={printingClient}
          onClose={() => setPrintingClient(null)}
        />
      )}
    </>
  );
}
