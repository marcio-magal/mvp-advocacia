import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Save,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  BENEFIT_CATEGORIES,
  BRAZILIAN_STATES,
  GENDERS,
  MARITAL_STATUSES,
  type BenefitCategory,
  type ClientFormData,
  type ClientRecord,
  type Gender,
  type MaritalStatus,
} from '../../types/client';
import { checkCpfExists, createClient, updateClient } from '../../services/clientService';
import {
  demoCheckCpfExists,
  demoCreateClient,
  demoUpdateClient,
} from '../../services/demoClientStore';
import {
  formatCep,
  formatCpfCnpj,
  formatPhone,
  isValidCpfOrCnpj,
  onlyDigits,
} from '../../utils/formatters';

interface ClientFormProps {
  editingClient: ClientRecord | null;
  isDemoMode?: boolean;
  onDemoClientsUpdated?: (clients: ClientRecord[]) => void;
  sessionVaultPassphrase: string;
  onUpdateSessionVaultPassphrase: (passphrase: string) => void;
  onSuccess: (message: string) => void;
  onCancel: () => void;
}

function getInitialFormState(client: ClientRecord | null): ClientFormData {
  if (client) {
    return {
      fullName: client.fullName ?? '',
      cpfCnpj: client.cpfCnpj ?? '',
      rg: client.rg ?? '',
      maritalStatus: (client.maritalStatus ?? '') as MaritalStatus,
      birthDate: client.birthDate ?? '',
      gender: (client.gender ?? '') as Gender,
      zipCode: client.zipCode ?? '',
      street: client.street ?? '',
      number: client.number ?? '',
      neighborhood: client.neighborhood ?? '',
      complement: client.complement ?? '',
      city: client.city ?? '',
      state: client.state ?? '',
      phone: client.phone ?? '',
      mobile: client.mobile ?? '',
      email: client.email ?? '',
      benefitCategory: client.benefitCategory ?? BENEFIT_CATEGORIES[0],
      entryDate: client.entryDate ?? new Date().toISOString().slice(0, 10),
      broker: client.broker ?? '',
      notes: client.notes ?? '',
      inssPasswordInput: '',
      removeInssCredential: false,
    };
  }
  return {
    fullName: '',
    cpfCnpj: '',
    rg: '',
    maritalStatus: '',
    birthDate: '',
    gender: '',
    zipCode: '',
    street: '',
    number: '',
    neighborhood: '',
    complement: '',
    city: '',
    state: '',
    phone: '',
    mobile: '',
    email: '',
    benefitCategory: BENEFIT_CATEGORIES[0],
    entryDate: new Date().toISOString().slice(0, 10),
    broker: '',
    notes: '',
    inssPasswordInput: '',
    removeInssCredential: false,
  };
}

export function ClientForm({
  editingClient,
  isDemoMode = false,
  onDemoClientsUpdated,
  sessionVaultPassphrase,
  onUpdateSessionVaultPassphrase,
  onSuccess,
  onCancel,
}: ClientFormProps) {
  const [form, setForm] = useState<ClientFormData>(() => getInitialFormState(editingClient));
  const [localVaultPassphrase, setLocalVaultPassphrase] = useState(sessionVaultPassphrase);
  const [showInssPassword, setShowInssPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [cepLoading, setCepLoading] = useState(false);
  const [cpfStatus, setCpfStatus] = useState<'idle' | 'checking' | 'valid' | 'invalid' | 'duplicate'>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setForm(getInitialFormState(editingClient));
    setCpfStatus('idle');
    setErrorMsg(null);
  }, [editingClient]);

  const updateField = <K extends keyof ClientFormData>(key: K, value: ClientFormData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleCpfBlur = async () => {
    const digits = onlyDigits(form.cpfCnpj);
    if (!digits) {
      setCpfStatus('idle');
      return;
    }
    if (!isValidCpfOrCnpj(digits)) {
      setCpfStatus('invalid');
      return;
    }
    setCpfStatus('checking');
    try {
      const exists = isDemoMode
        ? await demoCheckCpfExists(digits, editingClient?.id)
        : await checkCpfExists(digits, editingClient?.id);
      setCpfStatus(exists ? 'duplicate' : 'valid');
    } catch {
      setCpfStatus('valid');
    }
  };

  const handleLookupCep = async () => {
    const cepDigits = onlyDigits(form.zipCode);
    if (cepDigits.length !== 8) return;
    setCepLoading(true);
    try {
      const res = await fetch(`https://viacep.com.br/ws/${cepDigits}/json/`);
      if (!res.ok) return;
      const data = (await res.json()) as {
        erro?: boolean;
        logradouro?: string;
        bairro?: string;
        localidade?: string;
        uf?: string;
      };
      if (!data.erro) {
        setForm((prev) => ({
          ...prev,
          street: data.logradouro || prev.street,
          neighborhood: data.bairro || prev.neighborhood,
          city: data.localidade || prev.city,
          state: (data.uf || prev.state).toUpperCase().slice(0, 2),
        }));
      }
    } catch {
      // Silencioso caso não haja conectividade externa
    } finally {
      setCepLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (form.fullName.trim().length < 3) {
      setErrorMsg('Informe o nome completo com ao menos 3 caracteres.');
      return;
    }

    const cpfDigits = onlyDigits(form.cpfCnpj);
    if (!isValidCpfOrCnpj(cpfDigits)) {
      setCpfStatus('invalid');
      setErrorMsg('CPF ou CNPJ inválido. Verifique os dígitos informados.');
      return;
    }

    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setErrorMsg('Formato de e-mail inválido.');
      return;
    }

    const hasInssInput = Boolean(form.inssPasswordInput && form.inssPasswordInput.trim().length > 0);
    const activePassphrase = localVaultPassphrase.trim() || sessionVaultPassphrase.trim();
    if (hasInssInput && activePassphrase.length < 6) {
      setErrorMsg('Para gravar a senha do INSS no cofre criptografado, informe uma frase-chave com ao menos 6 caracteres.');
      return;
    }

    setSubmitting(true);
    try {
      const duplicate = isDemoMode
        ? await demoCheckCpfExists(cpfDigits, editingClient?.id)
        : await checkCpfExists(cpfDigits, editingClient?.id);
      if (duplicate) {
        setCpfStatus('duplicate');
        setErrorMsg('Já existe um cliente cadastrado com este CPF/CNPJ no sistema.');
        setSubmitting(false);
        return;
      }

      if (hasInssInput && activePassphrase) {
        onUpdateSessionVaultPassphrase(activePassphrase);
      }

      if (isDemoMode) {
        const nextClients = editingClient
          ? await demoUpdateClient(editingClient, form, activePassphrase)
          : await demoCreateClient(form, activePassphrase);
        onDemoClientsUpdated?.(nextClients);
        onSuccess(
          editingClient
            ? `Cadastro demonstrativo de ${form.fullName.trim()} atualizado temporariamente.`
            : `Cliente demonstrativo ${form.fullName.trim()} adicionado temporariamente.`
        );
      } else if (editingClient) {
        await updateClient(editingClient, form, activePassphrase);
        onSuccess(`Cadastro de ${form.fullName.trim()} atualizado com sucesso.`);
      } else {
        await createClient(form, activePassphrase);
        onSuccess(`Cliente ${form.fullName.trim()} cadastrado com sucesso.`);
      }
    } catch (error) {
      setErrorMsg(
        error instanceof Error ? error.message : 'Erro ao salvar cadastro no Firestore.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#182825]">
            {editingClient ? 'Editar Cadastro de Cliente' : 'Novo Cadastro de Cliente'}
          </h1>
          <p className="text-sm text-[#5B6663]">
            Preencha as seções abaixo. Campos marcados com * são obrigatórios.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-white border border-[#DCE0DE] text-[#182825] rounded-md hover:bg-[#F3F5F4] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            Cancelar
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold bg-[#182825] text-white rounded-md hover:bg-[#253D38] disabled:opacity-60 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            {submitting
              ? 'Salvando...'
              : editingClient
                ? 'Salvar Alterações'
                : 'Cadastrar Cliente'}
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-md bg-[#FEF2F2] border border-[#FECACA] flex items-start gap-3 text-sm text-[#991B1B]">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Seção 1: Dados pessoais */}
      <section className="bg-white border border-[#E4E7E5] rounded-lg p-6">
        <h2 className="font-serif text-xl font-semibold text-[#182825] pb-3 mb-5 border-b border-[#EFECE5]">
          01. Dados Pessoais
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-6">
            <label htmlFor="cf-fullName" className="block text-xs font-medium text-[#182825] mb-1.5">
              Nome completo *
            </label>
            <input
              id="cf-fullName"
              type="text"
              required
              maxLength={160}
              value={form.fullName}
              onChange={(e) => updateField('fullName', e.target.value)}
              placeholder="Nome completo sem abreviações"
              className="w-full px-3.5 py-2 text-sm bg-[#FAFBF9] border border-[#DCE0DE] rounded-md focus:outline-none focus:border-[#182825]"
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="cf-cpfCnpj" className="block text-xs font-medium text-[#182825] mb-1.5">
              CPF / CNPJ *
            </label>
            <input
              id="cf-cpfCnpj"
              type="text"
              required
              value={form.cpfCnpj}
              onChange={(e) => {
                updateField('cpfCnpj', formatCpfCnpj(e.target.value));
                setCpfStatus('idle');
              }}
              onBlur={handleCpfBlur}
              placeholder="000.000.000-00"
              className="w-full px-3.5 py-2 text-sm font-mono bg-[#FAFBF9] border border-[#DCE0DE] rounded-md focus:outline-none focus:border-[#182825]"
            />
            {cpfStatus === 'invalid' && (
              <p className="text-[11px] text-[#DC2626] mt-1">Dígito verificador inválido.</p>
            )}
            {cpfStatus === 'duplicate' && (
              <p className="text-[11px] text-[#DC2626] mt-1">CPF/CNPJ já cadastrado.</p>
            )}
            {cpfStatus === 'valid' && (
              <p className="text-[11px] text-[#166534] mt-1 inline-flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> CPF/CNPJ válido e disponível
              </p>
            )}
          </div>

          <div className="md:col-span-3">
            <label htmlFor="cf-rg" className="block text-xs font-medium text-[#182825] mb-1.5">
              RG
            </label>
            <input
              id="cf-rg"
              type="text"
              maxLength={30}
              value={form.rg}
              onChange={(e) => updateField('rg', e.target.value)}
              placeholder="Documento de identidade"
              className="w-full px-3.5 py-2 text-sm font-mono bg-[#FAFBF9] border border-[#DCE0DE] rounded-md focus:outline-none focus:border-[#182825]"
            />
          </div>

          <div className="md:col-span-4">
            <label htmlFor="cf-maritalStatus" className="block text-xs font-medium text-[#182825] mb-1.5">
              Estado civil
            </label>
            <select
              id="cf-maritalStatus"
              value={form.maritalStatus}
              onChange={(e) => updateField('maritalStatus', e.target.value as MaritalStatus)}
              className="w-full px-3.5 py-2 text-sm bg-[#FAFBF9] border border-[#DCE0DE] rounded-md focus:outline-none focus:border-[#182825]"
            >
              <option value="">Selecione...</option>
              {MARITAL_STATUSES.filter(Boolean).map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4">
            <label htmlFor="cf-birthDate" className="block text-xs font-medium text-[#182825] mb-1.5">
              Data de nascimento
            </label>
            <input
              id="cf-birthDate"
              type="date"
              value={form.birthDate}
              onChange={(e) => updateField('birthDate', e.target.value)}
              className="w-full px-3.5 py-2 text-sm font-mono bg-[#FAFBF9] border border-[#DCE0DE] rounded-md focus:outline-none focus:border-[#182825]"
            />
          </div>

          <div className="md:col-span-4">
            <label htmlFor="cf-gender" className="block text-xs font-medium text-[#182825] mb-1.5">
              Sexo
            </label>
            <select
              id="cf-gender"
              value={form.gender}
              onChange={(e) => updateField('gender', e.target.value as Gender)}
              className="w-full px-3.5 py-2 text-sm bg-[#FAFBF9] border border-[#DCE0DE] rounded-md focus:outline-none focus:border-[#182825]"
            >
              <option value="">Selecione...</option>
              {GENDERS.filter(Boolean).map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Seção 2: Endereço */}
      <section className="bg-white border border-[#E4E7E5] rounded-lg p-6">
        <h2 className="font-serif text-xl font-semibold text-[#182825] pb-3 mb-5 border-b border-[#EFECE5]">
          02. Endereço
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-3">
            <label htmlFor="cf-zipCode" className="block text-xs font-medium text-[#182825] mb-1.5">
              CEP
            </label>
            <div className="flex gap-1.5">
              <input
                id="cf-zipCode"
                type="text"
                value={form.zipCode}
                onChange={(e) => updateField('zipCode', formatCep(e.target.value))}
                placeholder="00000-000"
                className="w-full px-3.5 py-2 text-sm font-mono bg-[#FAFBF9] border border-[#DCE0DE] rounded-md focus:outline-none focus:border-[#182825]"
              />
              <button
                type="button"
                onClick={handleLookupCep}
                disabled={cepLoading || onlyDigits(form.zipCode).length !== 8}
                title="Buscar endereço pelo CEP"
                className="px-2.5 py-2 bg-[#F3F5F4] border border-[#DCE0DE] rounded-md text-[#182825] hover:bg-[#E7ECE9] disabled:opacity-50 cursor-pointer shrink-0"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="md:col-span-7">
            <label htmlFor="cf-street" className="block text-xs font-medium text-[#182825] mb-1.5">
              Endereço (Logradouro)
            </label>
            <input
              id="cf-street"
              type="text"
              maxLength={180}
              value={form.street}
              onChange={(e) => updateField('street', e.target.value)}
              placeholder="Rua, Avenida, Fazenda, Sítio..."
              className="w-full px-3.5 py-2 text-sm bg-[#FAFBF9] border border-[#DCE0DE] rounded-md focus:outline-none focus:border-[#182825]"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="cf-number" className="block text-xs font-medium text-[#182825] mb-1.5">
              Número
            </label>
            <input
              id="cf-number"
              type="text"
              maxLength={20}
              value={form.number}
              onChange={(e) => updateField('number', e.target.value)}
              placeholder="S/N"
              className="w-full px-3.5 py-2 text-sm bg-[#FAFBF9] border border-[#DCE0DE] rounded-md focus:outline-none focus:border-[#182825]"
            />
          </div>

          <div className="md:col-span-4">
            <label htmlFor="cf-neighborhood" className="block text-xs font-medium text-[#182825] mb-1.5">
              Bairro / Comunidade
            </label>
            <input
              id="cf-neighborhood"
              type="text"
              maxLength={100}
              value={form.neighborhood}
              onChange={(e) => updateField('neighborhood', e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-[#FAFBF9] border border-[#DCE0DE] rounded-md focus:outline-none focus:border-[#182825]"
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="cf-complement" className="block text-xs font-medium text-[#182825] mb-1.5">
              Complemento
            </label>
            <input
              id="cf-complement"
              type="text"
              maxLength={120}
              value={form.complement}
              onChange={(e) => updateField('complement', e.target.value)}
              placeholder="Apto, bloco, referência"
              className="w-full px-3.5 py-2 text-sm bg-[#FAFBF9] border border-[#DCE0DE] rounded-md focus:outline-none focus:border-[#182825]"
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="cf-city" className="block text-xs font-medium text-[#182825] mb-1.5">
              Cidade
            </label>
            <input
              id="cf-city"
              type="text"
              maxLength={100}
              value={form.city}
              onChange={(e) => updateField('city', e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-[#FAFBF9] border border-[#DCE0DE] rounded-md focus:outline-none focus:border-[#182825]"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="cf-state" className="block text-xs font-medium text-[#182825] mb-1.5">
              UF
            </label>
            <select
              id="cf-state"
              value={form.state}
              onChange={(e) => updateField('state', e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-[#FAFBF9] border border-[#DCE0DE] rounded-md focus:outline-none focus:border-[#182825]"
            >
              <option value="">UF</option>
              {BRAZILIAN_STATES.map((uf) => (
                <option key={uf} value={uf}>
                  {uf}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Seção 3: Contato */}
      <section className="bg-white border border-[#E4E7E5] rounded-lg p-6">
        <h2 className="font-serif text-xl font-semibold text-[#182825] pb-3 mb-5 border-b border-[#EFECE5]">
          03. Contato
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="cf-phone" className="block text-xs font-medium text-[#182825] mb-1.5">
              Telefone
            </label>
            <input
              id="cf-phone"
              type="tel"
              value={form.phone}
              onChange={(e) => updateField('phone', formatPhone(e.target.value, false))}
              placeholder="(00) 0000-0000"
              className="w-full px-3.5 py-2 text-sm font-mono bg-[#FAFBF9] border border-[#DCE0DE] rounded-md focus:outline-none focus:border-[#182825]"
            />
          </div>

          <div>
            <label htmlFor="cf-mobile" className="block text-xs font-medium text-[#182825] mb-1.5">
              Celular / WhatsApp
            </label>
            <input
              id="cf-mobile"
              type="tel"
              value={form.mobile}
              onChange={(e) => updateField('mobile', formatPhone(e.target.value, true))}
              placeholder="(00) 00000-0000"
              className="w-full px-3.5 py-2 text-sm font-mono bg-[#FAFBF9] border border-[#DCE0DE] rounded-md focus:outline-none focus:border-[#182825]"
            />
          </div>

          <div>
            <label htmlFor="cf-email" className="block text-xs font-medium text-[#182825] mb-1.5">
              E-mail
            </label>
            <input
              id="cf-email"
              type="email"
              maxLength={160}
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              placeholder="cliente@exemplo.com"
              className="w-full px-3.5 py-2 text-sm bg-[#FAFBF9] border border-[#DCE0DE] rounded-md focus:outline-none focus:border-[#182825]"
            />
          </div>
        </div>
      </section>

      {/* Seção 4: Informações adicionais */}
      <section className="bg-white border border-[#E4E7E5] rounded-lg p-6">
        <h2 className="font-serif text-xl font-semibold text-[#182825] pb-3 mb-5 border-b border-[#EFECE5]">
          04. Informações Adicionais
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-5">
            <label htmlFor="cf-benefitCategory" className="block text-xs font-medium text-[#182825] mb-1.5">
              Benefício *
            </label>
            <select
              id="cf-benefitCategory"
              required
              value={form.benefitCategory}
              onChange={(e) => updateField('benefitCategory', e.target.value as BenefitCategory)}
              className="w-full px-3.5 py-2 text-sm bg-[#FAFBF9] border border-[#DCE0DE] rounded-md focus:outline-none focus:border-[#182825]"
            >
              {BENEFIT_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="cf-entryDate" className="block text-xs font-medium text-[#182825] mb-1.5">
              Data de entrada
            </label>
            <input
              id="cf-entryDate"
              type="date"
              value={form.entryDate}
              onChange={(e) => updateField('entryDate', e.target.value)}
              className="w-full px-3.5 py-2 text-sm font-mono bg-[#FAFBF9] border border-[#DCE0DE] rounded-md focus:outline-none focus:border-[#182825]"
            />
          </div>

          <div className="md:col-span-4">
            <label htmlFor="cf-broker" className="block text-xs font-medium text-[#182825] mb-1.5">
              Corretor
            </label>
            <input
              id="cf-broker"
              type="text"
              maxLength={120}
              value={form.broker}
              onChange={(e) => updateField('broker', e.target.value)}
              placeholder="Nome do indicador ou corretor"
              className="w-full px-3.5 py-2 text-sm bg-[#FAFBF9] border border-[#DCE0DE] rounded-md focus:outline-none focus:border-[#182825]"
            />
          </div>

          <div className="md:col-span-12">
            <label htmlFor="cf-notes" className="block text-xs font-medium text-[#182825] mb-1.5">
              Observações
            </label>
            <textarea
              id="cf-notes"
              rows={3}
              maxLength={2000}
              value={form.notes}
              onChange={(e) => updateField('notes', e.target.value)}
              placeholder="Anotações sobre documentação, pendências ou histórico do atendimento (não digite senhas neste campo)..."
              className="w-full px-3.5 py-2 text-sm bg-[#FAFBF9] border border-[#DCE0DE] rounded-md focus:outline-none focus:border-[#182825]"
            />
          </div>
        </div>

        {/* Cofre Criptografado LGPD para Senha INSS (opcional e isolado) */}
        <div className="mt-6 pt-5 border-t border-[#EFECE5]">
          <div className="flex items-start gap-3 mb-4">
            <ShieldCheck className="w-5 h-5 text-[#182825] mt-0.5 shrink-0" />
            <div>
              <h3 className="text-sm font-semibold text-[#182825]">
                Credencial Meu INSS — Cofre Criptografado (Opcional / LGPD)
              </h3>
              <p className="text-xs text-[#5B6663] leading-relaxed mt-0.5">
                Por boas práticas de privacidade, recomenda-se priorizar acesso via Procuração
                Eletrônica. Quando indispensável registrar a senha, ela nunca é salva em texto
                puro nem exibida em impressões A4 ou exportações: é cifrada no navegador com
                AES-GCM-256 e armazenada em subcoleção isolada.
              </p>
            </div>
          </div>

          {editingClient?.hasInssCredential && (
            <div className="mb-3 p-3 rounded-md bg-[#F3F6F4] border border-[#D4DFD8] flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#182825]">
                <Lock className="w-3.5 h-3.5" />
                Este cliente já possui credencial criptografada armazenada no cofre.
              </span>
              <label className="inline-flex items-center gap-2 text-[#991B1B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(form.removeInssCredential)}
                  onChange={(e) => updateField('removeInssCredential', e.target.checked)}
                />
                Remover credencial existente ao salvar
              </label>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="cf-inss-pass" className="block text-xs font-medium text-[#182825] mb-1.5">
                {editingClient?.hasInssCredential
                  ? 'Nova Senha INSS (deixe em branco para manter a atual)'
                  : 'Senha INSS (opcional)'}
              </label>
              <div className="relative">
                <input
                  id="cf-inss-pass"
                  type={showInssPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={form.inssPasswordInput ?? ''}
                  onChange={(e) => updateField('inssPasswordInput', e.target.value)}
                  placeholder="Somente se indispensável"
                  className="w-full pr-10 px-3.5 py-2 text-sm bg-[#FAFBF9] border border-[#DCE0DE] rounded-md focus:outline-none focus:border-[#182825]"
                />
                <button
                  type="button"
                  onClick={() => setShowInssPassword((v) => !v)}
                  aria-label="Alternar visibilidade"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5B6663] hover:text-[#182825] cursor-pointer"
                >
                  {showInssPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="cf-vault-key" className="block text-xs font-medium text-[#182825] mb-1.5">
                <span className="inline-flex items-center gap-1">
                  <KeyRound className="w-3.5 h-3.5 text-[#8C6B3F]" />
                  Frase-chave do Cofre (mantida apenas na sessão)
                </span>
              </label>
              <input
                id="cf-vault-key"
                type="password"
                autoComplete="off"
                value={localVaultPassphrase}
                onChange={(e) => setLocalVaultPassphrase(e.target.value)}
                placeholder="Mínimo 6 caracteres para criptografar"
                className="w-full px-3.5 py-2 text-sm bg-[#FAFBF9] border border-[#DCE0DE] rounded-md focus:outline-none focus:border-[#182825]"
              />
            </div>
          </div>
        </div>
      </section>
    </form>
  );
}
