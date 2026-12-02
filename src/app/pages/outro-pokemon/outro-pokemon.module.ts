import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular/lazy';

import { PokemonCardModule } from '../../shared/pokemon-card/pokemon-card.module';
import { OutroPokemonPageRoutingModule } from './outro-pokemon-routing.module';
import { OutroPokemonPage } from './outro-pokemon.page';

/** Módulo da tela "Outro Pokémon". */
@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    PokemonCardModule,
    OutroPokemonPageRoutingModule,
  ],
  declarations: [OutroPokemonPage],
})
export class OutroPokemonPageModule {}
