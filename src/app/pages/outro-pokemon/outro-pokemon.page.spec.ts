import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';

import { OutroPokemonPageModule } from './outro-pokemon.module';
import { OutroPokemonPage } from './outro-pokemon.page';

const URL_POKEMON = 'https://pokeapi.co/api/v2/pokemon';

const RESPOSTA_BULBASAUR = {
  id: 1,
  name: 'bulbasaur',
  weight: 69,
  sprites: {
    front_default: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png',
  },
};

describe('OutroPokemonPage', () => {
  let component: OutroPokemonPage;
  let fixture: ComponentFixture<OutroPokemonPage>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OutroPokemonPageModule, RouterModule.forRoot([])],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(OutroPokemonPage);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    TestBed.resetTestingModule();
    httpMock.verify();
  });

  it('deve ser criada', () => {
    expect(component).toBeTruthy();
  });

  it('deve exibir o botão com o texto "Buscar Outro Pokémon"', () => {
    const botao = fixture.nativeElement.querySelector('.botao-buscar');

    expect(botao.textContent).toContain('Buscar Outro Pokémon');
  });

  it('deve iniciar sem Pokémon, sem carregamento e sem erro', () => {
    expect(component.pokemon()).toBeNull();
    expect(component.carregando()).toBe(false);
    expect(component.erro()).toBeNull();
  });

  it('deve exibir o estado de carregamento enquanto a requisição está em andamento', () => {
    component.buscarOutroPokemon();
    fixture.detectChanges();

    expect(component.carregando()).toBe(true);
    expect(fixture.nativeElement.querySelector('.carregando-box')).toBeTruthy();

    httpMock.expectOne((requisicao) => requisicao.url.startsWith(URL_POKEMON)).flush(RESPOSTA_BULBASAUR);
  });

  it('deve exibir o Pokémon buscado com o peso convertido para quilogramas', () => {
    component.buscarOutroPokemon();
    httpMock.expectOne((requisicao) => requisicao.url.startsWith(URL_POKEMON)).flush(RESPOSTA_BULBASAUR);
    fixture.detectChanges();

    expect(component.carregando()).toBe(false);
    expect(component.erro()).toBeNull();
    expect(component.pokemon()).toEqual({
      id: 1,
      nome: 'Bulbasaur',
      nomeApi: 'bulbasaur',
      pesoKg: 6.9,
      imagem: RESPOSTA_BULBASAUR.sprites.front_default,
    });
  });

  it('deve exibir mensagem de erro amigável quando a busca falha', () => {
    component.buscarOutroPokemon();
    httpMock
      .expectOne((requisicao) => requisicao.url.startsWith(URL_POKEMON))
      .flush('Erro interno', { status: 500, statusText: 'Internal Server Error' });
    fixture.detectChanges();

    expect(component.carregando()).toBe(false);
    expect(component.erro()).toBe(
      'Não foi possível buscar o Pokémon agora. Tente novamente em instantes.'
    );
    expect(fixture.nativeElement.querySelector('.erro-box__mensagem')).toBeTruthy();
  });

  it('deve permitir tentar novamente depois de um erro', () => {
    component.buscarOutroPokemon();
    httpMock
      .expectOne((requisicao) => requisicao.url.startsWith(URL_POKEMON))
      .flush('Erro interno', { status: 500, statusText: 'Internal Server Error' });
    fixture.detectChanges();

    component.tentarNovamente();
    httpMock.expectOne((requisicao) => requisicao.url.startsWith(URL_POKEMON)).flush(RESPOSTA_BULBASAUR);
    fixture.detectChanges();

    expect(component.erro()).toBeNull();
    expect(component.pokemon()?.nome).toBe('Bulbasaur');
    expect(component.carregando()).toBe(false);
  });

  it('deve buscar um Pokémon pelo nome informado', () => {
    component.termoBusca = 'bulbasaur';
    component.buscarPorTermo();

    httpMock.expectOne(`${URL_POKEMON}/bulbasaur`).flush(RESPOSTA_BULBASAUR);
    fixture.detectChanges();

    expect(component.carregando()).toBe(false);
    expect(component.pokemon()?.nome).toBe('Bulbasaur');
    expect(component.pokemon()?.pesoKg).toBe(6.9);
  });

  it('deve buscar um Pokémon pelo ID informado', () => {
    component.termoBusca = '1';
    component.buscarPorTermo();

    httpMock.expectOne(`${URL_POKEMON}/1`).flush(RESPOSTA_BULBASAUR);
    fixture.detectChanges();

    expect(component.pokemon()?.nome).toBe('Bulbasaur');
  });

  it('deve exibir erro de validação sem fazer requisição à API', () => {
    component.termoBusca = '';
    component.buscarPorTermo();
    fixture.detectChanges();

    expect(component.erro()).toBe(
      'Informe o nome ou o ID do Pokémon que você quer encontrar.'
    );
    expect(component.erroDeValidacao()).toBe(true);
    expect(component.carregando()).toBe(false);
    httpMock.expectNone(() => true);
  });

  it('deve exibir erro amigável quando o Pokémon researched não existe', () => {
    component.termoBusca = 'bulbasaurr';
    component.buscarPorTermo();

    httpMock
      .expectOne(`${URL_POKEMON}/bulbasaurr`)
      .flush('Não encontrado', { status: 404, statusText: 'Not Found' });
    fixture.detectChanges();

    expect(component.erro()).toBe('Esse Pokémon não foi encontrado na PokéAPI. Tente novamente.');
    expect(component.pokemon()).toBeNull();
  });

  it('deve manter a busca aleatória disponível após uma pesquisa manual', () => {
    component.termoBusca = 'bulbasaur';
    component.buscarPorTermo();
    httpMock.expectOne(`${URL_POKEMON}/bulbasaur`).flush(RESPOSTA_BULBASAUR);
    fixture.detectChanges();

    component.buscarOutroPokemon();
    httpMock.expectOne((requisicao) => requisicao.url.startsWith(URL_POKEMON)).flush(RESPOSTA_BULBASAUR);
    fixture.detectChanges();

    expect(component.pokemon()?.nome).toBe('Bulbasaur');
  });
});
