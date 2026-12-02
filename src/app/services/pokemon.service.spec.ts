import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { Pokemon } from '../interfaces/pokemon.interface';
import { PokemonService } from './pokemon.service';

const URL_POKEMON = 'https://pokeapi.co/api/v2/pokemon';

const RESPOSTA_API = {
  id: 25,
  name: 'pikachu',
  weight: 60,
  sprites: {
    front_default: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png',
  },
};

describe('PokemonService', () => {
  let service: PokemonService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PokemonService, provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(PokemonService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    vi.restoreAllMocks();
  });

  it('deve ser criado', () => {
    expect(service).toBeTruthy();
  });

  it('deve sortear o menor id (1) quando Math.random() retorna 0', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);

    expect(service.sortearId()).toBe(PokemonService.ID_MINIMO);
  });

  it('deve sortear o maior id (100) quando Math.random() retorna o limite superior', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.999999);

    expect(service.sortearId()).toBe(PokemonService.ID_MAXIMO);
  });

  it('deve sortear sempre um inteiro entre 1 e 100 (inclusive)', () => {
    for (let tentativa = 0; tentativa < 500; tentativa++) {
      const id = service.sortearId();

      expect(Number.isInteger(id)).toBe(true);
      expect(id).toBeGreaterThanOrEqual(PokemonService.ID_MINIMO);
      expect(id).toBeLessThanOrEqual(PokemonService.ID_MAXIMO);
    }
  });

  it('deve fazer requisição GET no endpoint da PokéAPI', () => {
    service.buscarPorId(25).subscribe();

    const requisicao = httpMock.expectOne(`${URL_POKEMON}/25`);
    expect(requisicao.request.method).toBe('GET');

    requisicao.flush(RESPOSTA_API);
  });

  it('deve converter a resposta da API no modelo da interface', () => {
    let pokemon: Pokemon | undefined;

    service.buscarPorId(25).subscribe((resultado) => (pokemon = resultado));
    httpMock.expectOne(`${URL_POKEMON}/25`).flush(RESPOSTA_API);

    expect(pokemon).toEqual({
      id: 25,
      nome: 'Pikachu',
      nomeApi: 'pikachu',
      pesoKg: 6,
      imagem: RESPOSTA_API.sprites.front_default,
    });
  });

  it('deve converter o peso de hectogramas para quilogramas (divisão por 10)', () => {
    let pokemon: Pokemon | undefined;

    service.buscarPorId(1).subscribe((resultado) => (pokemon = resultado));
    httpMock.expectOne(`${URL_POKEMON}/1`).flush({
      id: 1,
      name: 'bulbasaur',
      weight: 69,
      sprites: { front_default: 'https://example.test/1.png' },
    });

    expect(pokemon?.pesoKg).toBe(6.9);
  });

  it('deve usar a imagem sprites.front_default devolvida pela API', () => {
    let pokemon: Pokemon | undefined;

    service.buscarPorId(4).subscribe((resultado) => (pokemon = resultado));
    httpMock.expectOne(`${URL_POKEMON}/4`).flush({
      id: 4,
      name: 'charmander',
      weight: 85,
      sprites: { front_default: 'https://example.test/4.png' },
    });

    expect(pokemon?.imagem).toBe('https://example.test/4.png');
  });

  it('deve buscar o id sorteado quando o método aleatório é chamado', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);

    service.buscarAleatorio().subscribe();

    const requisicao = httpMock.expectOne(`${URL_POKEMON}/51`);
    expect(requisicao.request.method).toBe('GET');

    requisicao.flush(RESPOSTA_API);
  });

  it('deve buscar um Pokémon pelo nome informado pelo usuário', () => {
    let pokemon: Pokemon | undefined;

    service.buscarPorNome('pikachu').subscribe((resultado) => (pokemon = resultado));

    const requisicao = httpMock.expectOne(`${URL_POKEMON}/pikachu`);
    expect(requisicao.request.method).toBe('GET');

    requisicao.flush(RESPOSTA_API);
    expect(pokemon?.nome).toBe('Pikachu');
  });

  it('deve normalizar o nome informado (espaços e maiúsculas)', () => {
    service.buscarPorNome('  PiKaChU  ').subscribe();

    httpMock.expectOne(`${URL_POKEMON}/pikachu`).flush(RESPOSTA_API);
  });

  it('deve buscar um Pokémon pelo ID informado pelo usuário', () => {
    service.buscarPorId(7).subscribe();

    httpMock.expectOne(`${URL_POKEMON}/7`).flush(RESPOSTA_API);
  });

  it('deve aceitar nomes e IDs válidos na busca manual', () => {
    expect(service.validarTermoBusca('pikachu')).toBeNull();
    expect(service.validarTermoBusca('  Pikachu ')).toBeNull();
    expect(service.validarTermoBusca('25')).toBeNull();
    expect(service.validarTermoBusca(' 100 ')).toBeNull();
    expect(service.validarTermoBusca('1')).toBeNull();
  });

  it('deve recusar um termo vazio', () => {
    expect(service.validarTermoBusca('   ')).toBe(
      'Informe o nome ou o ID do Pokémon que você quer encontrar.'
    );
  });

  it('deve recusar um ID fora da faixa de 1 a 100', () => {
    expect(service.validarTermoBusca('0')).toBe('O ID deve estar entre 1 e 100.');
    expect(service.validarTermoBusca('101')).toBe('O ID deve estar entre 1 e 100.');
  });

  it('deve recusar nomes com caracteres inválidos', () => {
    expect(service.validarTermoBusca('pika chu')).toBe(
      'Digite apenas letras no nome do Pokémon (ex.: pikachu) ou um ID entre 1 e 100.'
    );
    expect(service.validarTermoBusca('pikachu1')).toBe(
      'Digite apenas letras no nome do Pokémon (ex.: pikachu) ou um ID entre 1 e 100.'
    );
  });

  it('deve converter falha de conexão em mensagem amigável', () => {
    let erro: Error | undefined;

    service.buscarPorId(25).subscribe({ error: (falha: Error) => (erro = falha) });
    httpMock
      .expectOne(`${URL_POKEMON}/25`)
      .error(new ErrorEvent('Falha de rede'), { status: 0, statusText: 'Unknown Error' });

    expect(erro?.message).toBe(
      'Não foi possível conectar à PokéAPI. Verifique sua conexão e tente novamente.'
    );
  });

  it('deve converter Pokémon inexistente (404) em mensagem amigável', () => {
    let erro: Error | undefined;

    service.buscarPorId(25).subscribe({ error: (falha: Error) => (erro = falha) });
    httpMock
      .expectOne(`${URL_POKEMON}/25`)
      .flush('Não encontrado', { status: 404, statusText: 'Not Found' });

    expect(erro?.message).toBe('Esse Pokémon não foi encontrado na PokéAPI. Tente novamente.');
  });

  it('deve converter erro inesperado (500) em mensagem amigável', () => {
    let erro: Error | undefined;

    service.buscarPorId(25).subscribe({ error: (falha: Error) => (erro = falha) });
    httpMock
      .expectOne(`${URL_POKEMON}/25`)
      .flush('Erro interno', { status: 500, statusText: 'Internal Server Error' });

    expect(erro?.message).toBe('Não foi possível buscar o Pokémon agora. Tente novamente em instantes.');
  });
});
