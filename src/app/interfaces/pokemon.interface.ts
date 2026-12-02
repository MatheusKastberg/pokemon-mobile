/**
 * Contratos de dados do aplicativo Pokémon Aleatório.
 *
 * `RespostaPokemonApi` representa o JSON devolvido pela PokéAPI e `Pokemon`
 * é o modelo enxuto, já convertido, consumido pelas telas.
 */

/** Formato (parcial) da resposta de `GET /pokemon/{id}` da PokéAPI. */
export interface RespostaPokemonApi {
  /** Identificador numérico do Pokémon. */
  id: number;
  /** Nome do Pokémon em minúsculas, como "pikachu". */
  name: string;
  /** Peso em hectogramas (hg) — 1 hg = 0,1 kg. */
  weight: number;
  /** Coleção de sprites do Pokémon. */
  sprites: {
    /** URL da imagem frontal padrão (pode não existir para alguns Pokémon). */
    front_default: string | null;
  };
}

/** Pokémon pronto para exibição na interface. */
export interface Pokemon {
  /** Identificador numérico do Pokémon. */
  id: number;
  /** Nome formatado para exibição, como "Pikachu". */
  nome: string;
  /** Nome original da API, como "pikachu". */
  nomeApi: string;
  /** Peso convertido para quilogramas (peso da API dividido por 10). */
  pesoKg: number;
  /** URL da imagem `sprites.front_default` (string vazio quando não houver sprite). */
  imagem: string;
}
