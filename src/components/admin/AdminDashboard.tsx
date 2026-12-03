import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Cake, Eye, FileSpreadsheet, Plus, Printer, RefreshCw } from 'lucide-react';
import type { BenefitCountReportItem, ClientRecord } from '../../types/client';
import { formatDateBR, getMonthLabel } from '../../utils/formatters';

interface AdminDashboardProps {
  clients: ClientRecord[];
  benefitReport: BenefitCountReportItem[];
  totalFromServer: number;
  reportLoading: boolean;
  onRefreshReport: () => void;
  onNewClient: () => void;
  onViewClient: (client: ClientRecord) => void;
  onPrintClient: (client: ClientRecord) => void;
  onNavigateTab: (tab: 'clients' | 'reports' | 'birthdays') => void;
}

export function AdminDashboard({
  clients,
  benefitReport,
  totalFromServer,
  reportLoading,
  onRefreshReport,
  onNewClient,
  onViewClient,
  onPrintClient,
  onNavigateTab,
}: AdminDashboardProps) {
  const currentMonth = new Date().getMonth() + 1;
  const currentYearMonth = new Date().toISOString().slice(0, 7);

  const birthdayClientsThisMonth = useMemo(() => {
    return clients
      .filter((c) => c.birthMonth === currentMonth)
      .sort((a, b) => {
        const dayA = Number(a.birthDate.split('-')[2] ?? 99);
        const dayB = Number(b.birthDate.split('-')[2] ?? 99);
        return dayA - dayB;
      });
  }, [clients, currentMonth]);

  const entriesThisMonth = useMemo(() => {
    return clients.filter((c) => c.entryDate?.startsWith(currentYearMonth)).length;
  }, [clients, currentYearMonth]);

  const activeCategoriesCount = useMemo(() => {
    return benefitReport.filter((item) => item.count > 0).length;
  }, [benefitReport]);

  const recentClients = useMemo(() => clients.slice(0, 6), [clients]);

  const chartData = useMemo(
    () =>
      benefitReport.map((item) => ({
        name: item.category,
        shortName:
          item.category.length > 24
            ? item.category.slice(0, 22) + '…'
            : item.category,
        quantidade: item.count,
      })),
    [benefitReport]
  );

  return (
    <div className="space-y-6">
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#182825]">
            Visão Geral do Escritório
          </h1>
          <p className="text-sm text-[#5B6663]">
            Indicadores cadastrais e totalizadores por categoria de benefício em tempo real.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onRefreshReport}
            disabled={reportLoading}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-white border border-[#DCE0DE] text-[#182825] rounded-md hover:bg-[#F3F5F4] transition-colors cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${reportLoading ? 'animate-spin' : ''}`} />
            Atualizar Contagens
          </button>
          <button
            type="button"
            onClick={onNewClient}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#182825] text-white rounded-md hover:bg-[#253D38] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Novo Cliente
          </button>
        </div>
      </div>

      {/* 4-column KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E4E7E5] rounded-lg p-5">
          <p className="text-xs font-medium text-[#5B6663]">Total de Clientes (SUM)</p>
          <p className="text-3xl font-semibold text-[#182825] mt-2 tabular-nums font-mono">
            {totalFromServer}
          </p>
          <p className="text-xs text-[#6B7471] mt-1">
            Soma auditada via consulta ao Firestore
          </p>
        </div>

        <div className="bg-white border border-[#E4E7E5] rounded-lg p-5">
          <p className="text-xs font-medium text-[#5B6663]">Entradas no Mês Atual</p>
          <p className="text-3xl font-semibold text-[#182825] mt-2 tabular-nums font-mono">
            {entriesThisMonth}
          </p>
          <p className="text-xs text-[#6B7471] mt-1">
            Registros com data de entrada em {getMonthLabel(currentMonth)}
          </p>
        </div>

        <div className="bg-white border border-[#E4E7E5] rounded-lg p-5">
          <p className="text-xs font-medium text-[#5B6663]">Categorias com Registros</p>
          <p className="text-3xl font-semibold text-[#182825] mt-2 tabular-nums font-mono">
            {activeCategoriesCount} <span className="text-base font-normal text-[#6B7471]">/ 12</span>
          </p>
          <p className="text-xs text-[#6B7471] mt-1">
            Modalidades previdenciárias ativas
          </p>
        </div>

        <div className="bg-white border border-[#E4E7E5] rounded-lg p-5">
          <p className="text-xs font-medium text-[#5B6663]">Aniversariantes do Mês</p>
          <p className="text-3xl font-semibold text-[#182825] mt-2 tabular-nums font-mono">
            {birthdayClientsThisMonth.length}
          </p>
          <p className="text-xs text-[#6B7471] mt-1">
            Clientes celebrando em {getMonthLabel(currentMonth)}
          </p>
        </div>
      </div>

      {/* Chart + COUNTIF Summary Table */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 bg-white border border-[#E4E7E5] rounded-lg p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#182825]">
                Distribuição por Benefício
              </h2>
              <p className="text-xs text-[#5B6663]">
                Contagem automática equivalente à fórmula COUNTIF da planilha original
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('reports')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#182825] hover:text-[#8C6B3F] cursor-pointer whitespace-nowrap"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Relatório completo
            </button>
          </div>

          <div className="h-[360px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#ECEFED" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#5B6663' }} />
                <YAxis
                  type="category"
                  dataKey="shortName"
                  width={165}
                  tick={{ fontSize: 11, fill: '#182825' }}
                />
                <Tooltip
                  cursor={{ fill: '#F6F7F6' }}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E4E7E5',
                    borderRadius: '6px',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [`${value} cliente(s)`, 'Quantidade']}
                  labelFormatter={(_, payload) =>
                    payload?.[0]?.payload?.name ?? ''
                  }
                />
                <Bar dataKey="quantidade" fill="#182825" radius={[0, 4, 4, 0]} barSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-5 bg-white border border-[#E4E7E5] rounded-lg p-6 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="font-serif text-xl font-semibold text-[#182825]">
              Resumo por Categoria
            </h2>
            <span className="text-xs font-mono text-[#5B6663] tabular-nums">
              Total: {totalFromServer}
            </span>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E4E7E5] text-[11px] font-semibold text-[#5B6663]">
                  <th className="py-2 pr-3">Categoria de Benefício</th>
                  <th className="py-2 text-right">Qtd.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F3F2] text-xs">
                {benefitReport.map((item) => (
                  <tr key={item.category} className="hover:bg-[#FAFBF9]">
                    <td className="py-2 pr-3 text-[#182825]">{item.category}</td>
                    <td className="py-2 text-right font-mono font-medium text-[#182825] tabular-nums">
                      {item.count}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-[#182825] text-xs font-semibold text-[#182825]">
                  <td className="pt-2.5 pr-3">Total Geral (SUM)</td>
                  <td className="pt-2.5 text-right font-mono tabular-nums">{totalFromServer}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>

      {/* Recent Clients + Birthdays */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 bg-white border border-[#E4E7E5] rounded-lg p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="font-serif text-xl font-semibold text-[#182825]">
              Cadastros Recentes
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('clients')}
              className="text-xs font-medium text-[#182825] hover:text-[#8C6B3F] cursor-pointer"
            >
              Ver todos os clientes
            </button>
          </div>

          {recentClients.length === 0 ? (
            <div className="py-10 text-center border border-dashed border-[#DCE0DE] rounded-md">
              <p className="text-sm text-[#5B6663] mb-3">
                Nenhum cliente cadastrado no banco de dados até o momento.
              </p>
              <button
                type="button"
                onClick={onNewClient}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#182825] text-white rounded-md cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Realizar Primeiro Cadastro
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E4E7E5] text-[11px] font-semibold text-[#5B6663]">
                    <th className="py-2.5 pr-3">Nome Completo</th>
                    <th className="py-2.5 px-3">CPF/CNPJ</th>
                    <th className="py-2.5 px-3">Benefício</th>
                    <th className="py-2.5 px-3">Entrada</th>
                    <th className="py-2.5 pl-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F3F2] text-xs">
                  {recentClients.map((client) => (
                    <tr key={client.id} className="hover:bg-[#FAFBF9]">
                      <td className="py-2.5 pr-3 font-medium text-[#182825] max-w-[200px] truncate">
                        {client.fullName}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[#4A5552] tabular-nums whitespace-nowrap">
                        {client.cpfCnpj}
                      </td>
                      <td className="py-2.5 px-3 text-[#4A5552] whitespace-nowrap">
                        {client.benefitCategory}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[#5B6663] tabular-nums whitespace-nowrap">
                        {formatDateBR(client.entryDate)}
                      </td>
                      <td className="py-2.5 pl-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onViewClient(client)}
                            title="Visualizar detalhes"
                            className="p-1.5 rounded hover:bg-[#ECEFED] text-[#182825] cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onPrintClient(client)}
                            title="Imprimir ficha A4"
                            className="p-1.5 rounded hover:bg-[#ECEFED] text-[#182825] cursor-pointer"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="xl:col-span-4 bg-white border border-[#E4E7E5] rounded-lg p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <Cake className="w-4 h-4 text-[#8C6B3F]" />
              <h2 className="font-serif text-xl font-semibold text-[#182825]">
                Aniversariantes ({getMonthLabel(currentMonth)})
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('birthdays')}
              className="text-xs font-medium text-[#182825] hover:text-[#8C6B3F] cursor-pointer"
            >
              Ver lista
            </button>
          </div>

          {birthdayClientsThisMonth.length === 0 ? (
            <p className="text-xs text-[#5B6663] py-6 text-center">
              Nenhum cliente aniversariando em {getMonthLabel(currentMonth)}.
            </p>
          ) : (
            <ul className="divide-y divide-[#F1F3F2]">
              {birthdayClientsThisMonth.slice(0, 6).map((client) => (
                <li key={client.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onViewClient(client)}
                      className="text-xs font-medium text-[#182825] hover:underline truncate block text-left cursor-pointer"
                    >
                      {client.fullName}
                    </button>
                    <p className="text-[11px] text-[#5B6663] truncate">
                      {client.mobile || client.phone || 'Sem telefone'}
                    </p>
                  </div>
                  <span className="text-xs font-mono text-[#8C6B3F] tabular-nums shrink-0">
                    Dia {client.birthDate.split('-')[2]}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
