import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular/lazy';

import { PokemonCardModule } from '../../shared/pokemon-card/pokemon-card.module';
import { PokemonAleatorioPageRoutingModule } from './pokemon-aleatorio-routing.module';
import { PokemonAleatorioPage } from './pokemon-aleatorio.page';

/** Módulo da tela "Pokémon Aleatório". */
@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    PokemonCardModule,
    PokemonAleatorioPageRoutingModule,
  ],
  declarations: [PokemonAleatorioPage],
})
export class PokemonAleatorioPageModule {}
