import { useEffect, useState, type FormEvent } from 'react';
import { KeyRound, ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import type { AdminUserRecord } from '../../types/client';
import {
  addAuthorizedAdmin,
  BOOTSTRAPPED_ADMIN_EMAIL,
  fetchAuthorizedAdmins,
  removeAuthorizedAdmin,
} from '../../services/clientService';

interface TeamLgpdViewProps {
  isDemoMode?: boolean;
  currentUserEmail: string | null;
  currentUserUid: string;
  sessionVaultPassphrase: string;
  onUpdateSessionVaultPassphrase: (pass: string) => void;
}

export function TeamLgpdView({
  isDemoMode = false,
  currentUserEmail,
  currentUserUid,
  sessionVaultPassphrase,
  onUpdateSessionVaultPassphrase,
}: TeamLgpdViewProps) {
  const isBootstrapAdmin = !isDemoMode && currentUserEmail?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL;
  const [admins, setAdmins] = useState<AdminUserRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [newUid, setNewUid] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<'admin' | 'advogado'>('advogado');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [vaultInput, setVaultInput] = useState(sessionVaultPassphrase);

  const loadAdmins = async () => {
    if (!isBootstrapAdmin) return;
    setLoading(true);
    try {
      const list = await fetchAuthorizedAdmins();
      setAdmins(list);
    } catch {
      // Ignored if not bootstrap admin
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAdmins();
  }, [isBootstrapAdmin]);

  const handleAddAdmin = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setFeedback(null);
    try {
      await addAuthorizedAdmin(newUid, newEmail, newName, newRole);
      setNewUid('');
      setNewEmail('');
      setNewName('');
      setFeedback('Profissional adicionado à lista de acesso autorizado.');
      await loadAdmins();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Falha ao adicionar usuário.');
    }
  };

  const handleRemoveAdmin = async (uid: string) => {
    setErrorMsg(null);
    try {
      await removeAuthorizedAdmin(uid);
      await loadAdmins();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Falha ao remover acesso.');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-[#182825]">
          Governança LGPD &amp; Equipe Autorizada
        </h1>
        <p className="text-sm text-[#5B6663]">
          Gerencie a frase-chave do cofre da sessão e os perfis autorizados no painel.
        </p>
      </div>

      {/* Cofre da Sessão */}
      <section className="bg-white border border-[#E4E7E5] rounded-lg p-6">
        <div className="flex items-start gap-3 mb-4">
          <KeyRound className="w-5 h-5 text-[#8C6B3F] mt-0.5 shrink-0" />
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#182825]">
              Cofre Criptografado da Sessão (AES-GCM-256)
            </h2>
            <p className="text-xs text-[#5B6663] leading-relaxed mt-1">
              A frase-chave fica armazenada exclusivamente na memória temporária desta aba e é
              descartada ao sair ou recarregar a página. Nunca é enviada ao banco de dados.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="password"
            value={vaultInput}
            onChange={(e) => setVaultInput(e.target.value)}
            placeholder="Definir ou atualizar frase-chave da sessão (mín. 6 caracteres)"
            className="flex-1 min-w-[260px] px-3.5 py-2 text-sm bg-[#FAFBF9] border border-[#DCE0DE] rounded-md focus:outline-none focus:border-[#182825]"
          />
          <button
            type="button"
            onClick={() => {
              onUpdateSessionVaultPassphrase(vaultInput.trim());
              setFeedback('Frase-chave do cofre atualizada na sessão atual.');
            }}
            className="px-4 py-2 text-xs font-semibold bg-[#182825] text-white rounded-md hover:bg-[#253D38] cursor-pointer"
          >
            Aplicar na Sessão
          </button>
          {sessionVaultPassphrase && (
            <button
              type="button"
              onClick={() => {
                setVaultInput('');
                onUpdateSessionVaultPassphrase('');
                setFeedback('Cofre bloqueado e frase-chave limpa da memória.');
              }}
              className="px-3.5 py-2 text-xs font-medium border border-[#DCE0DE] rounded-md text-[#182825] hover:bg-[#F3F5F4] cursor-pointer"
            >
              Limpar Memória
            </button>
          )}
        </div>
      </section>

      {/* Diretrizes LGPD */}
      <section className="bg-white border border-[#E4E7E5] rounded-lg p-6">
        <div className="flex items-center gap-2 mb-3">
          <ShieldCheck className="w-5 h-5 text-[#182825]" />
          <h2 className="font-serif text-xl font-semibold text-[#182825]">
            Práticas de Proteção de Dados Aplicadas
          </h2>
        </div>
        <ul className="space-y-2 text-xs text-[#4A5552] leading-relaxed list-disc pl-5">
          <li>
            <strong>Minimização e Sigilo:</strong> Credenciais opcionais de portais externos (Meu
            INSS) não ficam em texto puro; são cifradas no navegador antes do envio e isoladas em
            subcoleção separada.
          </li>
          <li>
            <strong>Impressão e Exportação Seguras:</strong> As fichas A4 e exportações CSV
            excluem automaticamente qualquer senha ou metadado do cofre.
          </li>
          <li>
            <strong>Trilha de Auditoria Imutável:</strong> Cada criação ou alteração em prontuário
            registra autor, e-mail, data/hora do servidor e campos modificados.
          </li>
          <li>
            <strong>Controle de Acesso via Firestore Rules:</strong> Leituras e escritas exigem
            conta Google autenticada com e-mail verificado e permissão administrativa explícita.
          </li>
        </ul>
      </section>

      {isDemoMode && (
        <section className="bg-[#FAF8F4] border border-[#D8D1C4] rounded-lg p-6">
          <h2 className="font-serif text-xl font-semibold text-[#182825] mb-1">
            Gestão de Equipe e Permissões (Somente Modo Autenticado)
          </h2>
          <p className="text-xs text-[#4A5552] leading-relaxed">
            No modo demonstração, o gerenciamento de colaboradores autorizados no Firebase fica
            desabilitado. Para gerenciar acessos reais ao banco de dados, autentique-se com a conta
            administrativa principal.
          </p>
        </section>
      )}

      {/* Controle de Equipe */}
      {isBootstrapAdmin && (
        <section className="bg-white border border-[#E4E7E5] rounded-lg p-6 space-y-5">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#182825]">
              Administradores e Advogados Autorizados
            </h2>
            <p className="text-xs text-[#5B6663] mt-1">
              Sua conta principal ({BOOTSTRAPPED_ADMIN_EMAIL} · UID{' '}
              <span className="font-mono">{currentUserUid}</span>) possui acesso mestre. Você pode
              conceder acesso adicional informando o UID do Firebase Authentication do colaborador.
            </p>
          </div>

          {feedback && (
            <div className="p-3 rounded bg-[#F0FDF4] border border-[#BBF7D0] text-xs text-[#166534]">
              {feedback}
            </div>
          )}
          {errorMsg && (
            <div className="p-3 rounded bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleAddAdmin} className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <input
              type="text"
              required
              value={newUid}
              onChange={(e) => setNewUid(e.target.value)}
              placeholder="UID do Firebase Auth"
              className="md:col-span-3 px-3 py-2 text-xs font-mono bg-[#FAFBF9] border border-[#DCE0DE] rounded-md"
            />
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Nome do profissional"
              className="md:col-span-3 px-3 py-2 text-xs bg-[#FAFBF9] border border-[#DCE0DE] rounded-md"
            />
            <input
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="E-mail Google"
              className="md:col-span-3 px-3 py-2 text-xs bg-[#FAFBF9] border border-[#DCE0DE] rounded-md"
            />
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as 'admin' | 'advogado')}
              className="md:col-span-1 px-2 py-2 text-xs bg-[#FAFBF9] border border-[#DCE0DE] rounded-md"
            >
              <option value="advogado">Adv.</option>
              <option value="admin">Admin</option>
            </select>
            <button
              type="submit"
              className="md:col-span-2 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#182825] text-white rounded-md hover:bg-[#253D38] cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              Autorizar
            </button>
          </form>

          {loading ? (
            <p className="text-xs text-[#5B6663]">Carregando equipe...</p>
          ) : admins.length === 0 ? (
            <p className="text-xs text-[#5B6663]">
              Nenhum colaborador adicional cadastrado além do administrador principal.
            </p>
          ) : (
            <div className="border border-[#EFECE5] rounded-md divide-y divide-[#EFECE5]">
              {admins.map((adm) => (
                <div key={adm.uid} className="p-3 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-semibold text-[#182825]">
                      {adm.name} · <span className="font-normal text-[#5B6663]">{adm.role}</span>
                    </p>
                    <p className="text-[11px] text-[#6B7471] font-mono">
                      {adm.email} · UID: {adm.uid}
                    </p>
                  </div>
                  {adm.uid !== currentUserUid && (
                    <button
                      type="button"
                      onClick={() => handleRemoveAdmin(adm.uid)}
                      className="p-1.5 text-[#B91C1C] hover:bg-[#FEE2E2] rounded cursor-pointer"
                      title="Revogar acesso"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
