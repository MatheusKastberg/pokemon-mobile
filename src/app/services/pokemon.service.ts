import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, throwError } from 'rxjs';

import { Pokemon, RespostaPokemonApi } from '../interfaces/pokemon.interface';

/**
 * Serviço responsável por toda a comunicação com a PokéAPI.
 *
 * A implementação usa `HttpClient` com `Observable` e expõe o resultado já
 * convertido para o modelo de exibição (peso em kg, nome formatado etc.).
 */
@Injectable({
  providedIn: 'root',
})
export class PokemonService {
  /** Menor identificador sorteado (inclusive). */
  static readonly ID_MINIMO = 1;

  /** Maior identificador sorteado (inclusive). */
  static readonly ID_MAXIMO = 100;

  /** Endpoint base da PokéAPI. */
  private readonly urlBase = 'https://pokeapi.co/api/v2/pokemon';

  /** Cliente HTTP responsável pelas requisições à PokéAPI. */
  private readonly http = inject(HttpClient);

  /**
   * Sorteia um número inteiro entre 1 e 100 (ambos inclusivos).
   *
   * @returns identificador aleatório válido para a PokéAPI.
   */
  sortearId(): number {
    const quantidade = PokemonService.ID_MAXIMO - PokemonService.ID_MINIMO + 1;

    return PokemonService.ID_MINIMO + Math.floor(Math.random() * quantidade);
  }

  /**
   * Busca um Pokémon específico na PokéAPI pelo identificador.
   *
   * @param id identificador do Pokémon (1 a 100).
   * @returns observable com o Pokémon convertido para o modelo da interface.
   */
  buscarPorId(id: number): Observable<Pokemon> {
    return this.buscar(`${this.urlBase}/${id}`);
  }

  /**
   * Busca um Pokémon específico na PokéAPI pelo nome.
   *
   * O nome é normalizado (sem espaços nas pontas e em minúsculas), como
   * exige a PokéAPI — por exemplo, " Pikachu " vira "pikachu".
   *
   * @param nome nome do Pokémon (ex.: "pikachu").
   * @returns observable com o Pokémon convertido para o modelo da interface.
   */
  buscarPorNome(nome: string): Observable<Pokemon> {
    const nomeNormalizado = nome.trim().toLowerCase();

    return this.buscar(`${this.urlBase}/${encodeURIComponent(nomeNormalizado)}`);
  }

  /**
   * Valida o termo digitado pelo usuário na busca manual.
   *
   * @param termo nome ou identificador informado pelo usuário.
   * @returns mensagem de erro amigável ou `null` quando o termo é válido.
   */
  validarTermoBusca(termo: string): string | null {
    const termoNormalizado = termo.trim().toLowerCase();

    if (!termoNormalizado) {
      return 'Informe o nome ou o ID do Pokémon que você quer encontrar.';
    }

    if (/^\d+$/.test(termoNormalizado)) {
      const id = Number(termoNormalizado);

      if (id < PokemonService.ID_MINIMO || id > PokemonService.ID_MAXIMO) {
        return `O ID deve estar entre ${PokemonService.ID_MINIMO} e ${PokemonService.ID_MAXIMO}.`;
      }

      return null;
    }

    if (!/^[a-z]+$/.test(termoNormalizado)) {
      return 'Digite apenas letras no nome do Pokémon (ex.: pikachu) ou um ID entre 1 e 100.';
    }

    return null;
  }

  /**
   * Sorteia um identificador e busca o Pokémon correspondente na PokéAPI.
   *
   * @returns observable com o Pokémon sorteado.
   */
  buscarAleatorio(): Observable<Pokemon> {
    return this.buscarPorId(this.sortearId());
  }

  /** Executa a requisição na PokéAPI e converte a resposta para o modelo da interface. */
  private buscar(url: string): Observable<Pokemon> {
    return this.http.get<RespostaPokemonApi>(url).pipe(
      map((resposta) => this.paraPokemon(resposta)),
      catchError((erro: HttpErrorResponse) => throwError(() => new Error(this.traduzirErro(erro))))
    );
  }

  /** Converte o JSON da PokéAPI no modelo usado pela interface. */
  private paraPokemon(resposta: RespostaPokemonApi): Pokemon {
    return {
      id: resposta.id,
      nome: this.formatarNome(resposta.name),
      nomeApi: resposta.name,
      pesoKg: resposta.weight / 10,
      imagem: resposta.sprites?.front_default ?? '',
    };
  }

  /** Formata o nome da API para exibição: "pikachu" vira "Pikachu". */
  private formatarNome(nomeApi: string): string {
    return nomeApi.charAt(0).toUpperCase() + nomeApi.slice(1);
  }

  /** Traduz falhas técnicas da API em mensagens amigáveis para o usuário. */
  private traduzirErro(erro: HttpErrorResponse): string {
    if (erro.status === 0) {
      return 'Não foi possível conectar à PokéAPI. Verifique sua conexão e tente novamente.';
    }

    if (erro.status === 404) {
      return 'Esse Pokémon não foi encontrado na PokéAPI. Tente novamente.';
    }

    return 'Não foi possível buscar o Pokémon agora. Tente novamente em instantes.';
  }
}
