import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';

/**
 * Registra os dados de locale em português.
 *
 * Sem esse registro o `DecimalPipe` (usado para exibir o peso em kg) não
 * encontra os dados do locale "pt-BR" e lança um erro em tempo de execução.
 * O arquivo é importado tanto por `src/main.ts` (aplicativo) quanto por
 * `src/test-setup.ts` (testes).
 */
registerLocaleData(localePt);
