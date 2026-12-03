import { Printer, X } from 'lucide-react';
import type { ClientRecord } from '../../types/client';
import { calculateAge, formatDateBR } from '../../utils/formatters';
import { BrandMark } from '../BrandMark';

interface PrintSheetModalProps {
  client: ClientRecord;
  onClose: () => void;
}

function SheetField({ label, value, mono = false }: { label: string; value?: string; mono?: boolean }) {
  const display = value && value.trim().length > 0 ? value : 'Não informado';
  const isEmpty = !value || value.trim().length === 0;
  return (
    <div className="py-1.5 border-b border-[#EFECE5]">
      <p className="text-[10px] uppercase tracking-wider text-[#6B7471]">{label}</p>
      <p
        className={`text-xs mt-0.5 ${
          isEmpty ? 'text-[#9CA3AF] italic' : 'text-[#111827] font-medium'
        } ${mono && !isEmpty ? 'font-mono tabular-nums' : ''}`}
      >
        {display}
      </p>
    </div>
  );
}

export function PrintSheetModal({ client, onClose }: PrintSheetModalProps) {
  const age = calculateAge(client.birthDate);
  const printDate = new Date().toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex flex-col items-center overflow-y-auto p-4 sm:p-6 print-only-container">
      {/* Toolbar hidden during printing */}
      <div className="no-print max-w-[210mm] w-full bg-[#182825] text-white rounded-t-lg px-5 py-3 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold">Pré-visualização de Impressão (A4)</p>
          <p className="text-[11px] text-[#C7D0CD]">
            Credenciais sigilosas como senha do INSS são automaticamente omitidas da ficha.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-white text-[#182825] rounded-md hover:bg-[#FAF8F4] cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Imprimir Ficha (A4)
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar pré-visualização"
            className="p-1.5 text-[#C7D0CD] hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* A4 Sheet */}
      <article className="bg-white text-[#111827] w-full max-w-[210mm] min-h-[270mm] p-8 sm:p-10 shadow-lg border border-[#E4E7E5] print-only-container">
        {/* Firm Letterhead */}
        <header className="flex items-start justify-between gap-6 pb-5 border-b-2 border-[#182825]">
          <div className="flex items-center gap-3.5">
            <BrandMark className="w-10 h-10 shrink-0" />
            <div>
              <h1 className="font-serif text-2xl font-bold text-[#182825] leading-tight">
                Vasconcelos &amp; Coutinho Advocacia
              </h1>
              <p className="text-[11px] text-[#4A5552]">
                Direito Previdenciário e Cível · Av. Paulista, 1420, Conj. 904 · São Paulo/SP
              </p>
              <p className="text-[11px] text-[#5B6663] font-mono">
                Tel: (11) 3180-4200 · contato@vasconceloscoutinho.adv.br
              </p>
            </div>
          </div>

          <div className="text-right shrink-0">
            <p className="text-[10px] uppercase tracking-widest text-[#8C6B3F] font-semibold">
              Documento Interno
            </p>
            <p className="text-xs font-mono text-[#182825] mt-0.5">
              Registro: {client.id.slice(0, 12)}
            </p>
            <p className="text-[11px] font-mono text-[#5B6663]">Emissão: {printDate}</p>
          </div>
        </header>

        {/* Title */}
        <div className="my-5 text-center">
          <h2 className="font-serif text-xl font-bold tracking-wide text-[#182825] uppercase">
            Ficha Cadastral de Cliente
          </h2>
          <p className="text-xs text-[#5B6663] mt-0.5">
            Modalidade de Atendimento: <strong className="text-[#182825]">{client.benefitCategory}</strong>
          </p>
        </div>

        {/* Section 1: Dados Pessoais */}
        <section className="print-section mb-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#182825] bg-[#F3F5F4] px-3 py-1.5 border-y border-[#DCE0DE] mb-2">
            1. Dados Pessoais
          </h3>
          <div className="grid grid-cols-12 gap-x-5">
            <div className="col-span-7">
              <SheetField label="Nome Completo" value={client.fullName} />
            </div>
            <div className="col-span-5">
              <SheetField label="CPF / CNPJ" value={client.cpfCnpj} mono />
            </div>
            <div className="col-span-3">
              <SheetField label="RG" value={client.rg} mono />
            </div>
            <div className="col-span-3">
              <SheetField label="Estado Civil" value={client.maritalStatus} />
            </div>
            <div className="col-span-4">
              <SheetField
                label="Data de Nascimento"
                value={
                  client.birthDate
                    ? `${formatDateBR(client.birthDate)}${age !== null ? ` (${age} anos)` : ''}`
                    : ''
                }
                mono
              />
            </div>
            <div className="col-span-2">
              <SheetField label="Sexo" value={client.gender} />
            </div>
          </div>
        </section>

        {/* Section 2: Endereço */}
        <section className="print-section mb-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#182825] bg-[#F3F5F4] px-3 py-1.5 border-y border-[#DCE0DE] mb-2">
            2. Endereço
          </h3>
          <div className="grid grid-cols-12 gap-x-5">
            <div className="col-span-3">
              <SheetField label="CEP" value={client.zipCode} mono />
            </div>
            <div className="col-span-7">
              <SheetField label="Logradouro" value={client.street} />
            </div>
            <div className="col-span-2">
              <SheetField label="Número" value={client.number} />
            </div>
            <div className="col-span-4">
              <SheetField label="Bairro" value={client.neighborhood} />
            </div>
            <div className="col-span-3">
              <SheetField label="Complemento" value={client.complement} />
            </div>
            <div className="col-span-4">
              <SheetField label="Cidade" value={client.city} />
            </div>
            <div className="col-span-1">
              <SheetField label="UF" value={client.state} />
            </div>
          </div>
        </section>

        {/* Section 3: Contato */}
        <section className="print-section mb-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#182825] bg-[#F3F5F4] px-3 py-1.5 border-y border-[#DCE0DE] mb-2">
            3. Contato
          </h3>
          <div className="grid grid-cols-12 gap-x-5">
            <div className="col-span-4">
              <SheetField label="Telefone Fixo" value={client.phone} mono />
            </div>
            <div className="col-span-4">
              <SheetField label="Celular / WhatsApp" value={client.mobile} mono />
            </div>
            <div className="col-span-4">
              <SheetField label="E-mail" value={client.email} />
            </div>
          </div>
        </section>

        {/* Section 4: Informações Adicionais */}
        <section className="print-section mb-6">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#182825] bg-[#F3F5F4] px-3 py-1.5 border-y border-[#DCE0DE] mb-2">
            4. Informações Adicionais
          </h3>
          <div className="grid grid-cols-12 gap-x-5">
            <div className="col-span-5">
              <SheetField label="Benefício" value={client.benefitCategory} />
            </div>
            <div className="col-span-3">
              <SheetField
                label="Data de Entrada"
                value={client.entryDate ? formatDateBR(client.entryDate) : ''}
                mono
              />
            </div>
            <div className="col-span-4">
              <SheetField label="Corretor / Indicador" value={client.broker} />
            </div>
            <div className="col-span-12 mt-2">
              <p className="text-[10px] uppercase tracking-wider text-[#6B7471] mb-1">
                Observações
              </p>
              <div className="min-h-[68px] p-3 border border-[#DCE0DE] rounded text-xs text-[#111827] whitespace-pre-wrap">
                {client.notes?.trim() ? client.notes : 'Nenhuma observação cadastrada.'}
              </div>
            </div>
          </div>
        </section>

        {/* Signature & LGPD Footer */}
        <footer className="print-section pt-8 mt-8 border-t border-[#DCE0DE]">
          <div className="grid grid-cols-2 gap-10 mb-6">
            <div className="pt-8 border-t border-[#4A5552] text-center">
              <p className="text-xs font-medium text-[#182825]">{client.fullName}</p>
              <p className="text-[10px] text-[#6B7471]">Assinatura do(a) Cliente</p>
            </div>
            <div className="pt-8 border-t border-[#4A5552] text-center">
              <p className="text-xs font-medium text-[#182825]">Vasconcelos &amp; Coutinho Advocacia</p>
              <p className="text-[10px] text-[#6B7471]">Responsável pelo Atendimento</p>
            </div>
          </div>
          <p className="text-[10px] text-[#6B7471] text-center leading-relaxed">
            Documento confidencial destinado exclusivamente ao atendimento jurídico, tratado conforme a
            Lei Geral de Proteção de Dados (Lei nº 13.709/2018). Informações de acesso restrito e
            senhas pessoais não são exibidas neste impresso.
          </p>
        </footer>
      </article>
    </div>
  );
}
