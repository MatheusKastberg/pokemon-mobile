import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { IonicModule } from '@ionic/angular/lazy';

import { PokemonCardComponent } from './pokemon-card.component';

/** Módulo do cartão de Pokémon, compartilhado entre as duas telas. */
@NgModule({
  imports: [CommonModule, IonicModule],
  declarations: [PokemonCardComponent],
  exports: [PokemonCardComponent],
})
export class PokemonCardModule {}
