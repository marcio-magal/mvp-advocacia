import { Download, RefreshCw } from 'lucide-react';
import type { BenefitCountReportItem } from '../../types/client';

interface BenefitsReportViewProps {
  benefitReport: BenefitCountReportItem[];
  totalFromServer: number;
  loading: boolean;
  onRefresh: () => void;
}

export function BenefitsReportView({
  benefitReport,
  totalFromServer,
  loading,
  onRefresh,
}: BenefitsReportViewProps) {
  const handleExportSummaryCsv = () => {
    const headers = ['Categoria de Benefício', 'Quantidade (COUNTIF)', 'Participação (%)'];
    const rows = benefitReport.map((item) => {
      const pct = totalFromServer > 0 ? ((item.count / totalFromServer) * 100).toFixed(1) : '0.0';
      return [`"${item.category}"`, String(item.count), `"${pct.replace('.', ',')}%"`];
    });
    rows.push(['"TOTAL GERAL (SUM)"', String(totalFromServer), '"100,0%"']);

    const csv =
      '\uFEFF' + [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.setAttribute('download', 'relatorio-beneficios-vasconcelos-coutinho.csv');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#182825]">
            Relatório Quantitativo por Benefício
          </h1>
          <p className="text-sm text-[#5B6663]">
            Contabilização automática via consultas ao Firestore (equivalente às funções COUNTIF e SUM da planilha).
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-white border border-[#DCE0DE] text-[#182825] rounded-md hover:bg-[#F3F5F4] cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Recalcular
          </button>
          <button
            type="button"
            onClick={handleExportSummaryCsv}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#182825] text-white rounded-md hover:bg-[#253D38] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Exportar Resumo CSV
          </button>
        </div>
      </div>

      <div className="bg-white border border-[#E4E7E5] rounded-lg overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#FAFBF9] border-b border-[#E4E7E5] text-xs font-semibold text-[#5B6663]">
              <th className="py-3.5 px-5">#</th>
              <th className="py-3.5 px-4">Categoria de Benefício</th>
              <th className="py-3.5 px-4">Proporção</th>
              <th className="py-3.5 px-5 text-right">Clientes (COUNTIF)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1F3F2] text-sm">
            {benefitReport.map((item, index) => {
              const pct = totalFromServer > 0 ? (item.count / totalFromServer) * 100 : 0;
              return (
                <tr key={item.category} className="hover:bg-[#FAFBF9]">
                  <td className="py-3 px-5 font-mono text-xs text-[#6B7471] tabular-nums">
                    {String(index + 1).padStart(2, '0')}
                  </td>
                  <td className="py-3 px-4 font-medium text-[#182825]">{item.category}</td>
                  <td className="py-3 px-4 w-56">
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-2 bg-[#ECEFED] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#182825] rounded-full transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-xs font-mono text-[#5B6663] tabular-nums w-12 text-right">
                        {pct.toFixed(1)}%
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-5 text-right font-mono font-semibold text-[#182825] tabular-nums">
                    {item.count}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="bg-[#FAFBF9] border-t-2 border-[#182825] text-sm font-semibold text-[#182825]">
              <td className="py-3.5 px-5" colSpan={2}>
                Total Geral de Cadastros (SUM)
              </td>
              <td className="py-3.5 px-4 text-xs font-mono text-[#5B6663] tabular-nums">
                100.0%
              </td>
              <td className="py-3.5 px-5 text-right font-mono text-base tabular-nums">
                {totalFromServer}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
