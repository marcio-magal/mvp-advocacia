import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'Erro inesperado na aplicação.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught error:', error, errorInfo);
  }

  private parseReadableError(raw: string): string {
    try {
      const parsed = JSON.parse(raw) as { error?: string; operationType?: string; path?: string };
      if (parsed && parsed.error) {
        if (parsed.error.toLowerCase().includes('permission') || parsed.error.toLowerCase().includes('insufficient')) {
          return `Permissão insuficiente no Firestore (${parsed.operationType ?? 'operação'} em ${parsed.path ?? 'recurso'}). Verifique se sua conta possui autorização administrativa.`;
        }
        return parsed.error;
      }
    } catch {
      // Not JSON
    }
    return raw;
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF8F4] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#E2DDD3] rounded-lg p-8">
            <div className="flex items-center gap-3 text-[#9A3412] mb-4">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h2 className="text-xl font-semibold text-[#182825]">
                Ocorreu uma falha na operação
              </h2>
            </div>
            <p className="text-sm text-[#4A5552] leading-relaxed mb-6">
              {this.parseReadableError(this.state.errorMessage)}
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, errorMessage: '' })}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-[#182825] text-[#FAF8F4] rounded-md hover:bg-[#243B36] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Tentar novamente
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
