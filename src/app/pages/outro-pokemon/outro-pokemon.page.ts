import { Component, OnDestroy, inject, signal } from '@angular/core';
import { Subscription } from 'rxjs';

import { Pokemon } from '../../interfaces/pokemon.interface';
import { PokemonService } from '../../services/pokemon.service';

/**
 * Tela 2 — "Outro Pokémon".
 *
 * Esta tela é totalmente independente da tela 1: possui o próprio estado
 * (resultado, carregamento e erro) e nunca altera o Pokémon exibido na
 * tela "Pokémon Aleatório".
 *
 * O estado é mantido em `signals` porque o projeto utiliza detecção de
 * mudanças *zoneless* (Angular 22 sem zone.js): a atualização de um signal
 * marca a view como suja e agenda a re-renderização de forma automática.
 */
@Component({
  selector: 'app-outro-pokemon',
  templateUrl: 'outro-pokemon.page.html',
  styleUrls: ['outro-pokemon.page.scss'],
  standalone: false,
})
export class OutroPokemonPage implements OnDestroy {
  /** Pokémon exibido nesta tela. */
  readonly pokemon = signal<Pokemon | null>(null);

  /** Indica que uma busca está em andamento. */
  readonly carregando = signal(false);

  /** Mensagem amigável exibida quando a busca falha. */
  readonly erro = signal<string | null>(null);

  /** Indica que o erro foi de validação do termo digitado (não exige nova requisição). */
  readonly erroDeValidacao = signal(false);

  /** Termo digitado pelo usuário na busca manual (nome ou ID). */
  termoBusca = '';

  /** Armazena as requisições em andamento para cancelá-las ao sair da tela. */
  private readonly requisicoes = new Subscription();

  /** Serviço que fala com a PokéAPI. */
  private readonly pokemonService = inject(PokemonService);

  /** Tipo da última busca executada, usado pelo botão "Tentar novamente". */
  private modoBusca: 'aleatorio' | 'manual' = 'aleatorio';

  /** Sorteia um Pokémon e busca os dados dele na PokéAPI. */
  buscarOutroPokemon(): void {
    this.modoBusca = 'aleatorio';
    this.iniciarBusca();

    this.requisicoes.add(
      this.pokemonService.buscarAleatorio().subscribe({
        next: (pokemon: Pokemon) => this.exibirPokemon(pokemon),
        error: (falha: Error) => this.exibirErro(falha.message),
      })
    );
  }

  /** Busca um Pokémon pelo nome ou pelo ID digitados pelo usuário. */
  buscarPorTermo(): void {
    const erroValidacao = this.pokemonService.validarTermoBusca(this.termoBusca);

    if (erroValidacao) {
      this.erroDeValidacao.set(true);
      this.erro.set(erroValidacao);
      this.carregando.set(false);
      this.pokemon.set(null);

      return;
    }

    this.modoBusca = 'manual';
    this.iniciarBusca();

    const termo = this.termoBusca.trim().toLowerCase();
    const requisicao = /^\d+$/.test(termo)
      ? this.pokemonService.buscarPorId(Number(termo))
      : this.pokemonService.buscarPorNome(termo);

    this.requisicoes.add(
      requisicao.subscribe({
        next: (pokemon: Pokemon) => this.exibirPokemon(pokemon),
        error: (falha: Error) => this.exibirErro(falha.message),
      })
    );
  }

  /** Repete a última busca depois de uma falha. */
  tentarNovamente(): void {
    if (this.modoBusca === 'manual') {
      this.buscarPorTermo();

      return;
    }

    this.buscarOutroPokemon();
  }

  ngOnDestroy(): void {
    this.requisicoes.unsubscribe();
  }

  /** Prepara a tela para uma nova requisição. */
  private iniciarBusca(): void {
    this.carregando.set(true);
    this.erro.set(null);
    this.erroDeValidacao.set(false);
    this.pokemon.set(null);
  }

  /** Exibe o Pokémon encontrado. */
  private exibirPokemon(pokemon: Pokemon): void {
    this.pokemon.set(pokemon);
    this.carregando.set(false);
  }

  /** Exibe a mensagem de erro amigável. */
  private exibirErro(mensagem: string): void {
    this.erro.set(mensagem);
    this.carregando.set(false);
  }
}
