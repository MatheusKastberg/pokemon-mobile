import { Component } from '@angular/core';

/**
 * Container das abas do aplicativo.
 *
 * As duas telas ("Pokémon Aleatório" e "Outro Pokémon") são carregadas sob
 * demanda pelos módulos declarados em `tabs-routing.module.ts`.
 */
@Component({
  selector: 'app-tabs',
  templateUrl: 'tabs.page.html',
  styleUrls: ['tabs.page.scss'],
  standalone: false,
})
export class TabsPage {}
