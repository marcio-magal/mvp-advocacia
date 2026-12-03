import { useState } from 'react';
import { signInWithPopup, signOut, type User } from 'firebase/auth';
import { ArrowLeft, Eye, Lock, LogOut, ShieldAlert } from 'lucide-react';
import { auth, googleProvider } from '../../firebase';
import { BrandMark } from '../BrandMark';

interface AdminAuthGateProps {
  user: User | null;
  authLoading: boolean;
  isAuthorized: boolean;
  checkingRole: boolean;
  onEnterDemoMode: () => void;
  onBackToSite: () => void;
}

export function AdminAuthGate({
  user,
  authLoading,
  isAuthorized,
  checkingRole,
  onEnterDemoMode,
  onBackToSite,
}: AdminAuthGateProps) {
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Falha ao autenticar com o Google.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Não foi possível concluir o login com o Google. Verifique se os pop-ups estão habilitados.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  if (authLoading || checkingRole) {
    return (
      <div className="min-h-screen bg-[#F6F7F6] flex flex-col items-center justify-center p-6">
        <BrandMark className="w-9 h-9 mb-4" />
        <p className="text-sm text-[#4A5552]">Verificando credenciais de acesso...</p>
      </div>
    );
  }

  if (user && !isAuthorized) {
    return (
      <div className="min-h-screen bg-[#F6F7F6] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#E4E7E5] rounded-lg p-8">
          <div className="flex items-center gap-3 text-[#9A3412] mb-4">
            <ShieldAlert className="w-6 h-6 shrink-0" />
            <h1 className="font-serif text-2xl font-semibold text-[#182825]">
              Acesso Restrito ao Banco Real
            </h1>
          </div>
          <p className="text-sm text-[#4A5552] leading-relaxed mb-4">
            A conta <strong className="font-semibold text-[#182825]">{user.email}</strong> não
            possui permissão administrativa para acessar os prontuários reais armazenados no Firebase.
          </p>
          <p className="text-xs text-[#5B6663] leading-relaxed mb-6">
            Você pode trocar para uma conta autorizada ou explorar o painel completo em modo
            demonstrativo com dados fictícios salvos apenas temporariamente no navegador.
          </p>
          <div className="space-y-3">
            <button
              type="button"
              onClick={onEnterDemoMode}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold bg-[#182825] text-white rounded-md hover:bg-[#253D38] cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              Acessar Painel Demonstrativo (Dados Fictícios)
            </button>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => signOut(auth)}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium border border-[#D8D1C4] text-[#182825] rounded-md hover:bg-[#FAF8F4] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sair e trocar conta
              </button>
              <button
                type="button"
                onClick={onBackToSite}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium border border-[#D8D1C4] text-[#182825] rounded-md hover:bg-[#FAF8F4] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Voltar ao site
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F4] flex flex-col justify-between p-6">
      <div className="max-w-5xl w-full mx-auto pt-2">
        <button
          type="button"
          onClick={onBackToSite}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#4A5552] hover:text-[#182825] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar ao site institucional
        </button>
      </div>

      <div className="max-w-md w-full mx-auto bg-white border border-[#E2DDD3] rounded-lg p-8 sm:p-10">
        <div className="flex items-center gap-3 mb-6">
          <BrandMark className="w-8 h-8" />
          <div>
            <p className="font-serif text-xl font-semibold text-[#182825] leading-tight">
              Vasconcelos &amp; Coutinho
            </p>
            <p className="text-xs text-[#5B6663]">Painel Administrativo de Clientes</p>
          </div>
        </div>

        <div className="border-t border-[#EFECE5] pt-6">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#8C6B3F] mb-2">
            <Lock className="w-3.5 h-3.5" />
            Autenticação Corporativa ou Visita Demonstrativa
          </div>
          <h1 className="font-serif text-2xl font-semibold text-[#182825] mb-3">
            Acesso ao Sistema Interno
          </h1>
          <p className="text-sm text-[#4A5552] leading-relaxed mb-6">
            Entre com uma conta Google autorizada para acessar o banco real no Firebase ou teste
            todas as funcionalidades utilizando dados fictícios temporários.
          </p>

          {authError && (
            <div className="mb-4 p-3 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
              {authError}
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={signingIn}
              className="w-full inline-flex items-center justify-center gap-3 px-4 py-3 text-sm font-semibold bg-[#182825] text-[#FAF8F4] rounded-md hover:bg-[#253D38] disabled:opacity-60 transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81Z"
                />
              </svg>
              {signingIn ? 'Conectando...' : 'Entrar com Google (Painel Real)'}
            </button>

            <div className="relative py-2 flex items-center">
              <div className="flex-grow border-t border-[#EFECE5]" />
              <span className="px-3 text-[11px] text-[#6B7471]">ou</span>
              <div className="flex-grow border-t border-[#EFECE5]" />
            </div>

            <button
              type="button"
              onClick={onEnterDemoMode}
              className="w-full inline-flex items-center justify-center gap-2.5 px-4 py-2.5 text-sm font-medium bg-[#FAF8F4] border border-[#D8D1C4] text-[#182825] rounded-md hover:bg-[#EFECE5] transition-colors cursor-pointer"
            >
              <Eye className="w-4 h-4 text-[#8C6B3F]" />
              Acessar Modo Demonstração (Dados Fictícios)
            </button>
          </div>

          <p className="text-[11px] text-[#6B7471] mt-4 leading-relaxed">
            No modo demonstração, cadastros, edições, exclusões e impressões funcionam normalmente
            apenas na sua sessão atual, sem alterar o banco de dados real no Firebase.
          </p>
        </div>
      </div>

      <div className="text-center text-xs text-[#6B7471] pb-2">
        Vasconcelos &amp; Coutinho Advocacia · Gestão Cadastral
      </div>
    </div>
  );
}
