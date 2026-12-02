import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { TabsPage } from './tabs.page';

const routes: Routes = [
  {
    path: 'tabs',
    component: TabsPage,
    children: [
      {
        path: 'pokemon-aleatorio',
        loadChildren: () =>
          import('../pokemon-aleatorio/pokemon-aleatorio.module').then(
            (m) => m.PokemonAleatorioPageModule
          ),
      },
      {
        path: 'outro-pokemon',
        loadChildren: () =>
          import('../outro-pokemon/outro-pokemon.module').then((m) => m.OutroPokemonPageModule),
      },
      {
        path: '',
        redirectTo: '/tabs/pokemon-aleatorio',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: '',
    redirectTo: '/tabs/pokemon-aleatorio',
    pathMatch: 'full',
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TabsPageRoutingModule {}
