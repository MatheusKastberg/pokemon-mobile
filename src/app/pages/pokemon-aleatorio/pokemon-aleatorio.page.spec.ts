import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';

import { PokemonAleatorioPageModule } from './pokemon-aleatorio.module';
import { PokemonAleatorioPage } from './pokemon-aleatorio.page';

const URL_POKEMON = 'https://pokeapi.co/api/v2/pokemon';

const RESPOSTA_PIKACHU = {
  id: 25,
  name: 'pikachu',
  weight: 60,
  sprites: {
    front_default: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png',
  },
};

describe('PokemonAleatorioPage', () => {
  let component: PokemonAleatorioPage;
  let fixture: ComponentFixture<PokemonAleatorioPage>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PokemonAleatorioPageModule, RouterModule.forRoot([])],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(PokemonAleatorioPage);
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

  it('deve exibir o botão com o texto "Buscar Pokémon"', () => {
    const botao = fixture.nativeElement.querySelector('.botao-buscar');

    expect(botao.textContent).toContain('Buscar Pokémon');
  });

  it('deve iniciar sem Pokémon, sem carregamento e sem erro', () => {
    expect(component.pokemon()).toBeNull();
    expect(component.carregando()).toBe(false);
    expect(component.erro()).toBeNull();
  });

  it('deve exibir o estado de carregamento enquanto a requisição está em andamento', () => {
    component.buscarPokemon();
    fixture.detectChanges();

    expect(component.carregando()).toBe(true);
    expect(fixture.nativeElement.querySelector('.carregando-box')).toBeTruthy();

    httpMock.expectOne((requisicao) => requisicao.url.startsWith(URL_POKEMON)).flush(RESPOSTA_PIKACHU);
  });

  it('deve desabilitar o botão enquanto a busca está em andamento', () => {
    component.buscarPokemon();
    fixture.detectChanges();

    const botao = fixture.nativeElement.querySelector('ion-button.botao-buscar');
    expect(botao.disabled).toBe(true);

    httpMock.expectOne((requisicao) => requisicao.url.startsWith(URL_POKEMON)).flush(RESPOSTA_PIKACHU);
  });

  it('deve exibir o Pokémon buscado com o peso convertido para quilogramas', () => {
    component.buscarPokemon();
    httpMock.expectOne((requisicao) => requisicao.url.startsWith(URL_POKEMON)).flush(RESPOSTA_PIKACHU);
    fixture.detectChanges();

    expect(component.carregando()).toBe(false);
    expect(component.erro()).toBeNull();
    expect(component.pokemon()).toEqual({
      id: 25,
      nome: 'Pikachu',
      nomeApi: 'pikachu',
      pesoKg: 6,
      imagem: RESPOSTA_PIKACHU.sprites.front_default,
    });
  });

  it('deve desenhar o nome, a imagem e o peso do Pokémon na tela', () => {
    component.buscarPokemon();
    httpMock.expectOne((requisicao) => requisicao.url.startsWith(URL_POKEMON)).flush(RESPOSTA_PIKACHU);
    fixture.detectChanges();

    const elemento = fixture.nativeElement;
    expect(elemento.querySelector('.pokemon-card__nome').textContent).toContain('Pikachu');
    expect(elemento.querySelector('.pokemon-card__dado-valor').textContent).toContain('6,0');
    expect(elemento.querySelector('.pokemon-card__imagem').getAttribute('src')).toBe(
      RESPOSTA_PIKACHU.sprites.front_default
    );
  });

  it('deve exibir mensagem de erro amigável quando a busca falha', () => {
    component.buscarPokemon();
    httpMock
      .expectOne((requisicao) => requisicao.url.startsWith(URL_POKEMON))
      .flush('Erro interno', { status: 500, statusText: 'Internal Server Error' });
    fixture.detectChanges();

    expect(component.carregando()).toBe(false);
    expect(component.erro()).toBe(
      'Não foi possível buscar o Pokémon agora. Tente novamente em instantes.'
    );
    expect(fixture.nativeElement.querySelector('.erro-box__mensagem').textContent).toContain(
      'Não foi possível buscar o Pokémon agora.'
    );
  });

  it('deve permitir tentar novamente depois de um erro', () => {
    component.buscarPokemon();
    httpMock
      .expectOne((requisicao) => requisicao.url.startsWith(URL_POKEMON))
      .flush('Erro interno', { status: 500, statusText: 'Internal Server Error' });
    fixture.detectChanges();

    component.tentarNovamente();
    httpMock.expectOne((requisicao) => requisicao.url.startsWith(URL_POKEMON)).flush(RESPOSTA_PIKACHU);
    fixture.detectChanges();

    expect(component.erro()).toBeNull();
    expect(component.pokemon()?.nome).toBe('Pikachu');
    expect(component.carregando()).toBe(false);
  });

  it('deve buscar um Pokémon pelo nome informado', () => {
    component.termoBusca = 'pikachu';
    component.buscarPorTermo();

    httpMock.expectOne(`${URL_POKEMON}/pikachu`).flush(RESPOSTA_PIKACHU);
    fixture.detectChanges();

    expect(component.carregando()).toBe(false);
    expect(component.pokemon()?.nome).toBe('Pikachu');
    expect(component.pokemon()?.pesoKg).toBe(6);
  });

  it('deve buscar um Pokémon pelo ID informado', () => {
    component.termoBusca = '25';
    component.buscarPorTermo();

    httpMock.expectOne(`${URL_POKEMON}/25`).flush(RESPOSTA_PIKACHU);
    fixture.detectChanges();

    expect(component.pokemon()?.nome).toBe('Pikachu');
  });

  it('deve exibir erro de validação sem fazer requisição à API', () => {
    component.termoBusca = '999';
    component.buscarPorTermo();
    fixture.detectChanges();

    expect(component.erro()).toBe('O ID deve estar entre 1 e 100.');
    expect(component.erroDeValidacao()).toBe(true);
    expect(component.carregando()).toBe(false);
    httpMock.expectNone(() => true);
  });

  it('deve exibir erro amigável quando o Pokémon researched não existe', () => {
    component.termoBusca = 'pikachuu';
    component.buscarPorTermo();

    httpMock
      .expectOne(`${URL_POKEMON}/pikachuu`)
      .flush('Não encontrado', { status: 404, statusText: 'Not Found' });
    fixture.detectChanges();

    expect(component.erro()).toBe('Esse Pokémon não foi encontrado na PokéAPI. Tente novamente.');
    expect(component.erroDeValidacao()).toBe(false);
    expect(component.pokemon()).toBeNull();
  });

  it('deve repetir a busca manual ao tentar novamente', () => {
    component.termoBusca = 'pikachu';
    component.buscarPorTermo();
    httpMock
      .expectOne(`${URL_POKEMON}/pikachu`)
      .flush('Erro interno', { status: 500, statusText: 'Internal Server Error' });
    fixture.detectChanges();

    component.tentarNovamente();
    httpMock.expectOne(`${URL_POKEMON}/pikachu`).flush(RESPOSTA_PIKACHU);
    fixture.detectChanges();

    expect(component.erro()).toBeNull();
    expect(component.pokemon()?.nome).toBe('Pikachu');
  });

  it('deve manter a busca aleatória disponível após uma pesquisa manual', () => {
    component.termoBusca = 'pikachu';
    component.buscarPorTermo();
    httpMock.expectOne(`${URL_POKEMON}/pikachu`).flush(RESPOSTA_PIKACHU);
    fixture.detectChanges();

    component.buscarPokemon();
    httpMock.expectOne((requisicao) => requisicao.url.startsWith(URL_POKEMON)).flush(RESPOSTA_PIKACHU);
    fixture.detectChanges();

    expect(component.pokemon()?.nome).toBe('Pikachu');
  });
});
