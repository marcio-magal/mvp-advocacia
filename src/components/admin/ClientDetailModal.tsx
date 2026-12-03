import { useEffect, useState } from 'react';
import {
  Clock,
  Copy,
  Edit3,
  Eye,
  EyeOff,
  History,
  KeyRound,
  Lock,
  Printer,
  X,
} from 'lucide-react';
import type { ClientHistoryEntry, ClientRecord } from '../../types/client';
import { fetchClientHistory, fetchClientVault } from '../../services/clientService';
import { demoFetchHistory, demoFetchVault } from '../../services/demoClientStore';
import { decryptSecretWithPassphrase } from '../../utils/cryptoVault';
import { calculateAge, formatDateBR } from '../../utils/formatters';

interface ClientDetailModalProps {
  client: ClientRecord;
  isDemoMode?: boolean;
  sessionVaultPassphrase: string;
  onUpdateSessionVaultPassphrase: (pass: string) => void;
  onEdit: (client: ClientRecord) => void;
  onPrint: (client: ClientRecord) => void;
  onClose: () => void;
}

export function ClientDetailModal({
  client,
  isDemoMode = false,
  sessionVaultPassphrase,
  onUpdateSessionVaultPassphrase,
  onEdit,
  onPrint,
  onClose,
}: ClientDetailModalProps) {
  const [history, setHistory] = useState<ClientHistoryEntry[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  const [vaultKeyInput, setVaultKeyInput] = useState(sessionVaultPassphrase);
  const [decryptedSecret, setDecryptedSecret] = useState<string | null>(null);
  const [showSecret, setShowSecret] = useState(false);
  const [vaultLoading, setVaultLoading] = useState(false);
  const [vaultError, setVaultError] = useState<string | null>(null);
  const [copiedSecret, setCopiedSecret] = useState(false);

  useEffect(() => {
    let active = true;
    setHistoryLoading(true);
    const loader = isDemoMode ? demoFetchHistory(client.id) : fetchClientHistory(client.id);
    loader
      .then((entries) => {
        if (active) setHistory(entries);
      })
      .finally(() => {
        if (active) setHistoryLoading(false);
      });
    return () => {
      active = false;
    };
  }, [client.id, isDemoMode]);

  const handleUnlockVault = async () => {
    setVaultError(null);
    setVaultLoading(true);
    try {
      const payload = isDemoMode
        ? await demoFetchVault(client.id)
        : await fetchClientVault(client.id);
      if (!payload) {
        setVaultError('Nenhuma credencial encontrada no cofre.');
        return;
      }
      const plain = await decryptSecretWithPassphrase(payload, vaultKeyInput.trim());
      onUpdateSessionVaultPassphrase(vaultKeyInput.trim());
      setDecryptedSecret(plain);
      setShowSecret(true);
    } catch (error) {
      setVaultError(error instanceof Error ? error.message : 'Falha ao descriptografar.');
    } finally {
      setVaultLoading(false);
    }
  };

  const handleCopySecret = async () => {
    if (!decryptedSecret) return;
    try {
      await navigator.clipboard.writeText(decryptedSecret);
      setCopiedSecret(true);
      setTimeout(() => setCopiedSecret(false), 2000);
    } catch {
      // Ignore
    }
  };

  const age = calculateAge(client.birthDate);

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto" role="dialog" aria-modal="true">
      <div className="bg-white border border-[#E4E7E5] rounded-lg max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E4E7E5] flex items-center justify-between gap-4 bg-[#FAFBF9]">
          <div className="min-w-0">
            <p className="text-[11px] font-mono text-[#5B6663]">
              Registro: {client.id} · {client.benefitCategory}
            </p>
            <h2 className="font-serif text-2xl font-semibold text-[#182825] truncate">
              {client.fullName}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onPrint(client)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-[#DCE0DE] rounded-md text-[#182825] hover:bg-[#F3F5F4] cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Imprimir Ficha
            </button>
            <button
              type="button"
              onClick={() => onEdit(client)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#182825] text-white rounded-md hover:bg-[#253D38] cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              Editar
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar detalhes"
              className="p-1.5 text-[#5B6663] hover:text-[#182825] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Dados pessoais */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8C6B3F] mb-3">
              Dados Pessoais
            </h3>
            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm border border-[#EFECE5] rounded-md p-4 bg-[#FAFBF9]">
              <div>
                <dt className="text-[11px] text-[#5B6663]">CPF / CNPJ</dt>
                <dd className="font-mono font-medium text-[#182825] mt-0.5">{client.cpfCnpj}</dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#5B6663]">RG</dt>
                <dd className="font-mono text-[#182825] mt-0.5">{client.rg || '—'}</dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#5B6663]">Estado Civil</dt>
                <dd className="text-[#182825] mt-0.5">{client.maritalStatus || '—'}</dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#5B6663]">Data de Nascimento</dt>
                <dd className="font-mono text-[#182825] mt-0.5">
                  {formatDateBR(client.birthDate)}
                  {age !== null ? ` (${age} anos)` : ''}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#5B6663]">Sexo</dt>
                <dd className="text-[#182825] mt-0.5">{client.gender || '—'}</dd>
              </div>
            </dl>
          </div>

          {/* Endereço & Contato */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8C6B3F] mb-3">
                Endereço
              </h3>
              <dl className="space-y-2 text-sm border border-[#EFECE5] rounded-md p-4 bg-[#FAFBF9]">
                <div className="flex justify-between gap-2">
                  <dt className="text-xs text-[#5B6663]">Logradouro</dt>
                  <dd className="text-right text-[#182825]">
                    {client.street ? `${client.street}${client.number ? `, ${client.number}` : ''}` : '—'}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-xs text-[#5B6663]">Bairro</dt>
                  <dd className="text-right text-[#182825]">{client.neighborhood || '—'}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-xs text-[#5B6663]">Complemento</dt>
                  <dd className="text-right text-[#182825]">{client.complement || '—'}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-xs text-[#5B6663]">Cidade / UF</dt>
                  <dd className="text-right text-[#182825]">
                    {client.city ? `${client.city}${client.state ? ` - ${client.state}` : ''}` : client.state || '—'}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-xs text-[#5B6663]">CEP</dt>
                  <dd className="font-mono text-right text-[#182825]">{client.zipCode || '—'}</dd>
                </div>
              </dl>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8C6B3F] mb-3">
                Contato &amp; Informações Adicionais
              </h3>
              <dl className="space-y-2 text-sm border border-[#EFECE5] rounded-md p-4 bg-[#FAFBF9]">
                <div className="flex justify-between gap-2">
                  <dt className="text-xs text-[#5B6663]">Telefone</dt>
                  <dd className="font-mono text-right text-[#182825]">{client.phone || '—'}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-xs text-[#5B6663]">Celular</dt>
                  <dd className="font-mono text-right text-[#182825]">{client.mobile || '—'}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-xs text-[#5B6663]">E-mail</dt>
                  <dd className="text-right text-[#182825] break-all">{client.email || '—'}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-xs text-[#5B6663]">Data de Entrada</dt>
                  <dd className="font-mono text-right text-[#182825]">{formatDateBR(client.entryDate)}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-xs text-[#5B6663]">Corretor</dt>
                  <dd className="text-right text-[#182825]">{client.broker || '—'}</dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Observações */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8C6B3F] mb-2">
              Observações
            </h3>
            <div className="p-4 rounded-md border border-[#EFECE5] bg-[#FAFBF9] text-sm text-[#4A5552] whitespace-pre-wrap">
              {client.notes || 'Sem observações registradas.'}
            </div>
          </div>

          {/* Cofre INSS isolado */}
          {client.hasInssCredential && (
            <div className="p-4 rounded-md border border-[#D4DFD8] bg-[#F3F6F4]">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#182825] mb-2">
                <Lock className="w-4 h-4" />
                Cofre INSS Criptografado (Acesso Restrito · Oculto na Impressão)
              </div>

              {decryptedSecret !== null ? (
                <div className="flex flex-wrap items-center gap-3 mt-2">
                  <div className="px-3 py-1.5 bg-white border border-[#DCE0DE] rounded font-mono text-sm text-[#182825]">
                    {showSecret ? decryptedSecret : '••••••••••••'}
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowSecret((v) => !v)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs border border-[#DCE0DE] bg-white rounded cursor-pointer"
                  >
                    {showSecret ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {showSecret ? 'Ocultar' : 'Mostrar'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCopySecret}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs border border-[#DCE0DE] bg-white rounded cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {copiedSecret ? 'Copiado' : 'Copiar'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDecryptedSecret(null);
                      setShowSecret(false);
                    }}
                    className="text-xs text-[#5B6663] hover:text-[#182825] cursor-pointer"
                  >
                    Bloquear cofre
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <div className="relative flex-1 min-w-[200px]">
                    <KeyRound className="w-3.5 h-3.5 text-[#5B6663] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      value={vaultKeyInput}
                      onChange={(e) => setVaultKeyInput(e.target.value)}
                      placeholder="Digite a frase-chave do cofre..."
                      className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-[#DCE0DE] rounded focus:outline-none focus:border-[#182825]"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={vaultLoading || !vaultKeyInput.trim()}
                    onClick={handleUnlockVault}
                    className="px-3.5 py-1.5 text-xs font-semibold bg-[#182825] text-white rounded hover:bg-[#253D38] disabled:opacity-50 cursor-pointer"
                  >
                    {vaultLoading ? 'Descriptografando...' : 'Desbloquear Cofre'}
                  </button>
                </div>
              )}

              {vaultError && (
                <p className="text-xs text-[#B91C1C] mt-2">{vaultError}</p>
              )}
            </div>
          )}

          {/* Histórico de Alterações */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <History className="w-4 h-4 text-[#8C6B3F]" />
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8C6B3F]">
                Histórico de Alterações (Auditoria LGPD)
              </h3>
            </div>

            {historyLoading ? (
              <p className="text-xs text-[#5B6663]">Carregando trilha de auditoria...</p>
            ) : history.length === 0 ? (
              <p className="text-xs text-[#5B6663]">Nenhum evento registrado.</p>
            ) : (
              <ul className="border border-[#EFECE5] rounded-md divide-y divide-[#EFECE5]">
                {history.map((item) => {
                  const dt = item.createdAt?.toDate ? item.createdAt.toDate() : null;
                  return (
                    <li key={item.id} className="p-3 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <p className="font-medium text-[#182825]">{item.summary}</p>
                        <p className="text-[11px] text-[#6B7471] mt-0.5">
                          Responsável: {item.actorEmail}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#5B6663] shrink-0">
                        <Clock className="w-3 h-3" />
                        {dt ? dt.toLocaleString('pt-BR') : 'Recente'}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
