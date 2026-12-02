import { Component, input } from '@angular/core';

import { Pokemon } from '../../interfaces/pokemon.interface';

/**
 * Componente puramente apresentacional que exibe os dados de um Pokémon.
 *
 * Ele não guarda estado nem faz requisições: recebe o Pokémon por `input`
 * e apenas o renderiza. Assim, cada tela mantém seus próprios dados.
 */
@Component({
  selector: 'app-pokemon-card',
  templateUrl: 'pokemon-card.component.html',
  styleUrls: ['pokemon-card.component.scss'],
  standalone: false,
})
export class PokemonCardComponent {
  /** Pokémon exibido pelo cartão (`null` enquanto não houver resultado). */
  readonly pokemon = input<Pokemon | null>(null);
}
