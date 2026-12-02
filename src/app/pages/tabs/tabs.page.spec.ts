import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';

import { TabsPageModule } from './tabs.module';
import { TabsPage } from './tabs.page';

describe('TabsPage', () => {
  let component: TabsPage;
  let fixture: ComponentFixture<TabsPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TabsPageModule, RouterModule.forRoot([])],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TabsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('deve conter exatamente duas abas', () => {
    const abas = fixture.nativeElement.querySelectorAll('ion-tab-button');

    expect(abas.length).toBe(2);
  });

  it('deve apontar para as rotas das duas telas', () => {
    const abas = fixture.nativeElement.querySelectorAll('ion-tab-button');

    expect(abas[0].getAttribute('tab')).toBe('pokemon-aleatorio');
    expect(abas[0].getAttribute('href')).toBe('/tabs/pokemon-aleatorio');
    expect(abas[1].getAttribute('tab')).toBe('outro-pokemon');
    expect(abas[1].getAttribute('href')).toBe('/tabs/outro-pokemon');
  });

  it('deve exibir os nomes e ícones das abas', () => {
    const abas = fixture.nativeElement.querySelectorAll('ion-tab-button');

    expect(abas[0].querySelector('ion-label').textContent).toContain('Pokémon Aleatório');
    expect(abas[0].querySelector('ion-icon').getAttribute('name')).toBe('dice');
    expect(abas[1].querySelector('ion-label').textContent).toContain('Outro Pokémon');
    expect(abas[1].querySelector('ion-icon').getAttribute('name')).toBe('shuffle');
  });
});
