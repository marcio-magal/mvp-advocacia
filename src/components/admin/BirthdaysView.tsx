import { useMemo, useState } from 'react';
import { Cake, Eye, MessageCircle } from 'lucide-react';
import type { ClientRecord } from '../../types/client';
import {
  calculateAge,
  formatDateBR,
  getMonthLabel,
  MONTHS_PT,
  onlyDigits,
} from '../../utils/formatters';

interface BirthdaysViewProps {
  clients: ClientRecord[];
  onViewClient: (client: ClientRecord) => void;
}

export function BirthdaysView({ clients, onViewClient }: BirthdaysViewProps) {
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1);

  const birthdayList = useMemo(() => {
    return clients
      .filter((c) => c.birthMonth === selectedMonth)
      .sort((a, b) => {
        const dayA = Number(a.birthDate.split('-')[2] ?? 99);
        const dayB = Number(b.birthDate.split('-')[2] ?? 99);
        return dayA - dayB;
      });
  }, [clients, selectedMonth]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#182825]">
            Lista de Aniversariantes
          </h1>
          <p className="text-sm text-[#5B6663]">
            Consulte os aniversariantes por mês para acompanhamento e relacionamento com clientes.
          </p>
        </div>

        <div className="shrink-0">
          <select
            aria-label="Selecionar mês"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="px-4 py-2 text-sm bg-white border border-[#DCE0DE] rounded-md text-[#182825] focus:outline-none focus:border-[#182825]"
          >
            {MONTHS_PT.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white border border-[#E4E7E5] rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E4E7E5] bg-[#FAFBF9] flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#182825]">
            <Cake className="w-4 h-4 text-[#8C6B3F]" />
            <span>Aniversariantes de {getMonthLabel(selectedMonth)}</span>
          </div>
          <span className="text-xs font-mono text-[#5B6663] tabular-nums">
            {birthdayList.length} cliente(s)
          </span>
        </div>

        {birthdayList.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#5B6663]">
            Nenhum cliente com data de nascimento registrada no mês de {getMonthLabel(selectedMonth)}.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E4E7E5] text-[11px] font-semibold text-[#5B6663]">
                  <th className="py-3 px-4">Dia</th>
                  <th className="py-3 px-3">Cliente</th>
                  <th className="py-3 px-3">Nascimento / Idade</th>
                  <th className="py-3 px-3">Benefício</th>
                  <th className="py-3 px-3">Celular</th>
                  <th className="py-3 px-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F3F2] text-xs">
                {birthdayList.map((client) => {
                  const day = client.birthDate.split('-')[2] ?? '—';
                  const age = calculateAge(client.birthDate);
                  const mobileDigits = onlyDigits(client.mobile || client.phone);
                  const waHref =
                    mobileDigits.length >= 10
                      ? `https://wa.me/55${mobileDigits}?text=${encodeURIComponent(
                          `Olá, ${client.fullName.split(' ')[0]}! A equipe do escritório Vasconcelos & Coutinho Advocacia deseja um feliz aniversário e muita saúde!`
                        )}`
                      : null;

                  return (
                    <tr key={client.id} className="hover:bg-[#FAFBF9]">
                      <td className="py-3 px-4 font-mono font-semibold text-[#8C6B3F] tabular-nums">
                        {day}
                      </td>
                      <td className="py-3 px-3 font-medium text-[#182825]">{client.fullName}</td>
                      <td className="py-3 px-3 font-mono text-[#4A5552] tabular-nums">
                        {formatDateBR(client.birthDate)}
                        {age !== null ? ` (${age} anos)` : ''}
                      </td>
                      <td className="py-3 px-3 text-[#4A5552]">{client.benefitCategory}</td>
                      <td className="py-3 px-3 font-mono text-[#4A5552] tabular-nums">
                        {client.mobile || client.phone || '—'}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onViewClient(client)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#DCE0DE] rounded text-xs text-[#182825] hover:bg-[#F3F5F4] cursor-pointer"
                          >
                            <Eye className="w-3 h-3" />
                            Ficha
                          </button>
                          {waHref && (
                            <a
                              href={waHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#166534] text-white rounded text-xs hover:bg-[#14532D]"
                            >
                              <MessageCircle className="w-3 h-3" />
                              WhatsApp
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
