import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Edit3,
  Eye,
  Lock,
  Plus,
  Printer,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { BENEFIT_CATEGORIES, type ClientRecord } from '../../types/client';
import {
  exportClientsToCsv,
  formatDateBR,
  MONTHS_PT,
  onlyDigits,
} from '../../utils/formatters';

interface ClientListProps {
  clients: ClientRecord[];
  loading: boolean;
  onNewClient: () => void;
  onViewClient: (client: ClientRecord) => void;
  onEditClient: (client: ClientRecord) => void;
  onPrintClient: (client: ClientRecord) => void;
  onDeleteClient: (client: ClientRecord) => Promise<void>;
}

export function ClientList({
  clients,
  loading,
  onNewClient,
  onViewClient,
  onEditClient,
  onPrintClient,
  onDeleteClient,
}: ClientListProps) {
  const [searchText, setSearchText] = useState('');
  const [benefitFilter, setBenefitFilter] = useState<string>('ALL');
  const [birthMonthFilter, setBirthMonthFilter] = useState<string>('ALL');
  const [pageSize, setPageSize] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const [pendingDelete, setPendingDelete] = useState<ClientRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filteredClients = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const qDigits = onlyDigits(searchText);

    return clients.filter((client) => {
      if (benefitFilter !== 'ALL' && client.benefitCategory !== benefitFilter) {
        return false;
      }
      if (birthMonthFilter !== 'ALL' && client.birthMonth !== Number(birthMonthFilter)) {
        return false;
      }
      if (!q) return true;

      const matchName = client.fullName.toLowerCase().includes(q);
      const matchId = client.id.toLowerCase().includes(q);
      const matchCpf = qDigits.length > 0 && client.cpfNormalized.includes(qDigits);
      const matchCpfFormatted = client.cpfCnpj.toLowerCase().includes(q);
      const matchBroker = client.broker?.toLowerCase().includes(q);

      return matchName || matchId || matchCpf || matchCpfFormatted || matchBroker;
    });
  }, [clients, searchText, benefitFilter, birthMonthFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredClients.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedClients = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredClients.slice(start, start + pageSize);
  }, [filteredClients, safePage, pageSize]);

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await onDeleteClient(pendingDelete);
      setPendingDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#182825]">
            Base de Clientes
          </h1>
          <p className="text-sm text-[#5B6663]">
            Pesquise por nome, CPF/CNPJ, código de registro ou mês de nascimento.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => exportClientsToCsv(filteredClients)}
            disabled={filteredClients.length === 0}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-white border border-[#DCE0DE] text-[#182825] rounded-md hover:bg-[#F3F5F4] disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Exportar Excel (CSV)
          </button>
          <button
            type="button"
            onClick={onNewClient}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#182825] text-white rounded-md hover:bg-[#253D38] cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Novo Cliente
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white border border-[#E4E7E5] rounded-lg p-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#6B7471] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => {
                setSearchText(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Buscar por nome, CPF/CNPJ, código ou corretor..."
              className="w-full pl-9 pr-8 py-2 text-sm bg-[#FAFBF9] border border-[#DCE0DE] rounded-md focus:outline-none focus:border-[#182825]"
            />
            {searchText && (
              <button
                type="button"
                onClick={() => {
                  setSearchText('');
                  setCurrentPage(1);
                }}
                aria-label="Limpar busca"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B7471] hover:text-[#182825] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="md:col-span-4">
            <select
              aria-label="Filtrar por benefício"
              value={benefitFilter}
              onChange={(e) => {
                setBenefitFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 text-sm bg-[#FAFBF9] border border-[#DCE0DE] rounded-md focus:outline-none focus:border-[#182825]"
            >
              <option value="ALL">Todos os benefícios</option>
              {BENEFIT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filtrar por mês de nascimento"
              value={birthMonthFilter}
              onChange={(e) => {
                setBirthMonthFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 text-sm bg-[#FAFBF9] border border-[#DCE0DE] rounded-md focus:outline-none focus:border-[#182825]"
            >
              <option value="ALL">Mês de nascimento: Todos</option>
              {MONTHS_PT.map((m) => (
                <option key={m.value} value={String(m.value)}>
                  Nascidos em {m.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-[#E4E7E5] rounded-lg overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-3">
            {[1, 2, 3, 4].map((row) => (
              <div key={row} className="h-10 bg-[#F3F5F4] rounded animate-pulse" />
            ))}
          </div>
        ) : filteredClients.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <p className="text-sm font-medium text-[#182825] mb-1">
              Nenhum registro encontrado
            </p>
            <p className="text-xs text-[#5B6663] mb-4">
              {clients.length === 0
                ? 'Cadastre o primeiro cliente para iniciar a base do escritório.'
                : 'Ajuste os termos de pesquisa ou os filtros selecionados.'}
            </p>
            {clients.length === 0 && (
              <button
                type="button"
                onClick={onNewClient}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#182825] text-white rounded-md cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Cadastrar Primeiro Cliente
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#FAFBF9] border-b border-[#E4E7E5] text-[11px] font-semibold text-[#5B6663]">
                    <th className="py-3 px-4">Cliente / Código</th>
                    <th className="py-3 px-3">CPF/CNPJ</th>
                    <th className="py-3 px-3">Benefício</th>
                    <th className="py-3 px-3">Contato</th>
                    <th className="py-3 px-3">Nascimento</th>
                    <th className="py-3 px-3">Entrada</th>
                    <th className="py-3 px-4 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F3F2] text-xs">
                  {paginatedClients.map((client) => (
                    <tr key={client.id} className="hover:bg-[#FAFBF9] transition-colors">
                      <td className="py-3 px-4 max-w-[230px]">
                        <button
                          type="button"
                          onClick={() => onViewClient(client)}
                          className="font-semibold text-[#182825] hover:underline truncate block text-left w-full cursor-pointer"
                        >
                          {client.fullName}
                        </button>
                        <div className="text-[11px] text-[#6B7471] flex items-center gap-1.5 mt-0.5 truncate">
                          <span className="font-mono">{client.id.slice(0, 8)}</span>
                          {client.city && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>
                                {client.city}
                                {client.state ? `/${client.state}` : ''}
                              </span>
                            </>
                          )}
                          {client.hasInssCredential && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-0.5 text-[#182825]" title="Possui credencial protegida no cofre">
                                <Lock className="w-2.5 h-2.5" /> Cofre
                              </span>
                            </>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono text-[#182825] tabular-nums whitespace-nowrap">
                        {client.cpfCnpj}
                      </td>
                      <td className="py-3 px-3 text-[#4A5552] whitespace-nowrap">
                        {client.benefitCategory}
                      </td>
                      <td className="py-3 px-3 font-mono text-[#4A5552] tabular-nums whitespace-nowrap">
                        {client.mobile || client.phone || '—'}
                      </td>
                      <td className="py-3 px-3 font-mono text-[#5B6663] tabular-nums whitespace-nowrap">
                        {formatDateBR(client.birthDate)}
                      </td>
                      <td className="py-3 px-3 font-mono text-[#5B6663] tabular-nums whitespace-nowrap">
                        {formatDateBR(client.entryDate)}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onViewClient(client)}
                            title="Visualizar ficha completa e histórico"
                            className="p-1.5 rounded hover:bg-[#ECEFED] text-[#182825] cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onEditClient(client)}
                            title="Editar cadastro"
                            className="p-1.5 rounded hover:bg-[#ECEFED] text-[#182825] cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onPrintClient(client)}
                            title="Imprimir ficha A4"
                            className="p-1.5 rounded hover:bg-[#ECEFED] text-[#182825] cursor-pointer"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDelete(client)}
                            title="Excluir cadastro"
                            className="p-1.5 rounded hover:bg-[#FEE2E2] text-[#B91C1C] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="px-4 py-3 border-t border-[#E4E7E5] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#5B6663]">
              <div className="flex items-center gap-3">
                <span className="tabular-nums">
                  Exibindo {paginatedClients.length} de {filteredClients.length} registro(s)
                </span>
                <select
                  aria-label="Registros por página"
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="px-2 py-1 bg-[#FAFBF9] border border-[#DCE0DE] rounded text-xs text-[#182825]"
                >
                  <option value={10}>10 por página</option>
                  <option value={25}>25 por página</option>
                  <option value={50}>50 por página</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={safePage <= 1}
                  className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#DCE0DE] rounded bg-white text-[#182825] disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  Anterior
                </button>
                <span className="font-mono tabular-nums px-2">
                  {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage >= totalPages}
                  className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#DCE0DE] rounded bg-white text-[#182825] disabled:opacity-40 cursor-pointer"
                >
                  Próxima
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Confirmation Modal for Deletion */}
      {pendingDelete && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white border border-[#E4E7E5] rounded-lg max-w-md w-full p-6">
            <h3 className="font-serif text-2xl font-semibold text-[#182825] mb-2">
              Confirmar Exclusão
            </h3>
            <p className="text-sm text-[#4A5552] leading-relaxed mb-4">
              Tem certeza que deseja excluir permanentemente o cadastro de{' '}
              <strong className="font-semibold text-[#182825]">{pendingDelete.fullName}</strong>{' '}
              (CPF/CNPJ <span className="font-mono">{pendingDelete.cpfCnpj}</span>)?
            </p>
            <p className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded p-3 mb-6">
              Esta ação removerá o registro principal, o índice de CPF, o histórico de alterações
              e eventual credencial do cofre criptografado no Firestore.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setPendingDelete(null)}
                className="px-4 py-2 text-xs font-medium border border-[#DCE0DE] rounded-md text-[#182825] hover:bg-[#F3F5F4] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-xs font-semibold bg-[#B91C1C] text-white rounded-md hover:bg-[#991B1B] disabled:opacity-60 cursor-pointer"
              >
                {deleting ? 'Excluindo...' : 'Excluir Definitivamente'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
