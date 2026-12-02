import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { PokemonAleatorioPage } from './pokemon-aleatorio.page';

const routes: Routes = [
  {
    path: '',
    component: PokemonAleatorioPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PokemonAleatorioPageRoutingModule {}
