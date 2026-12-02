import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';

import { OutroPokemonPageModule } from './outro-pokemon/outro-pokemon.module';
import { OutroPokemonPage } from './outro-pokemon/outro-pokemon.page';
import { PokemonAleatorioPageModule } from './pokemon-aleatorio/pokemon-aleatorio.module';
import { PokemonAleatorioPage } from './pokemon-aleatorio/pokemon-aleatorio.page';

const URL_POKEMON = 'https://pokeapi.co/api/v2/pokemon';

const RESPOSTA_PIKACHU = {
  id: 25,
  name: 'pikachu',
  weight: 60,
  sprites: {
    front_default: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png',
  },
};

const RESPOSTA_BULBASAUR = {
  id: 1,
  name: 'bulbasaur',
  weight: 69,
  sprites: {
    front_default: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png',
  },
};

/**
 * Verifica que as duas telas são realmente independentes: cada uma guarda o
 * próprio estado e a busca de uma tela não interfere no resultado da outra.
 */
describe('Independência entre as telas', () => {
  let tela1: PokemonAleatorioPage;
  let tela2: OutroPokemonPage;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PokemonAleatorioPageModule, OutroPokemonPageModule, RouterModule.forRoot([])],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    const fixture1 = TestBed.createComponent(PokemonAleatorioPage);
    const fixture2 = TestBed.createComponent(OutroPokemonPage);
    tela1 = fixture1.componentInstance;
    tela2 = fixture2.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);

    fixture1.detectChanges();
    fixture2.detectChanges();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    TestBed.resetTestingModule();
    httpMock.verify();
  });

  it('deve exibir um Pokémon diferente em cada tela sem alterar o resultado anterior', () => {
    vi.spyOn(Math, 'random').mockReturnValueOnce(0).mockReturnValueOnce(0.5);

    tela1.buscarPokemon();
    httpMock.expectOne(`${URL_POKEMON}/1`).flush(RESPOSTA_PIKACHU);

    const resultadoDaTela1 = tela1.pokemon();

    tela2.buscarOutroPokemon();
    httpMock.expectOne(`${URL_POKEMON}/51`).flush(RESPOSTA_BULBASAUR);

    expect(tela1.pokemon()).toBe(resultadoDaTela1);
    expect(tela1.pokemon()?.nome).toBe('Pikachu');
    expect(tela2.pokemon()?.nome).toBe('Bulbasaur');
  });

  it('não deve alterar o Pokémon da tela 1 quando a busca da tela 2 falha', () => {
    vi.spyOn(Math, 'random').mockReturnValueOnce(0).mockReturnValueOnce(0.5);

    tela1.buscarPokemon();
    httpMock.expectOne(`${URL_POKEMON}/1`).flush(RESPOSTA_PIKACHU);

    tela2.buscarOutroPokemon();
    httpMock
      .expectOne(`${URL_POKEMON}/51`)
      .flush('Erro interno', { status: 500, statusText: 'Internal Server Error' });

    expect(tela1.pokemon()?.nome).toBe('Pikachu');
    expect(tela1.erro()).toBeNull();
    expect(tela2.pokemon()).toBeNull();
    expect(tela2.erro()).toBeTruthy();
  });

  it('não deve alterar o Pokémon da tela 2 quando a busca da tela 1 falha', () => {
    vi.spyOn(Math, 'random').mockReturnValueOnce(0).mockReturnValueOnce(0.5);

    tela2.buscarOutroPokemon();
    httpMock.expectOne(`${URL_POKEMON}/1`).flush(RESPOSTA_BULBASAUR);

    tela1.buscarPokemon();
    httpMock
      .expectOne(`${URL_POKEMON}/51`)
      .flush('Erro interno', { status: 500, statusText: 'Internal Server Error' });

    expect(tela2.pokemon()?.nome).toBe('Bulbasaur');
    expect(tela2.erro()).toBeNull();
    expect(tela1.pokemon()).toBeNull();
    expect(tela1.erro()).toBeTruthy();
  });

  it('deve preservar o Pokémon da tela quando a aba é desativada e reativada', () => {
    // O `IonRouterOutlet` do Ionic desativa (detach) a aba sem destruir o
    // componente; o estado da tela deve continuar disponível.
    const fixture = TestBed.createComponent(PokemonAleatorioPage);
    fixture.detectChanges();

    fixture.componentInstance.buscarPokemon();
    httpMock.expectOne((requisicao) => requisicao.url.startsWith(URL_POKEMON)).flush(RESPOSTA_PIKACHU);
    fixture.detectChanges();

    fixture.componentRef.changeDetectorRef.detach();
    fixture.componentRef.changeDetectorRef.reattach();
    fixture.detectChanges();

    expect(fixture.componentInstance.pokemon()?.nome).toBe('Pikachu');
  });
});
