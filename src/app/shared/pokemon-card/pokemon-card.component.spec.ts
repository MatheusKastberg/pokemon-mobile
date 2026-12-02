import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Pokemon } from '../../interfaces/pokemon.interface';
import { PokemonCardComponent } from './pokemon-card.component';
import { PokemonCardModule } from './pokemon-card.module';

const PIKACHU: Pokemon = {
  id: 25,
  nome: 'Pikachu',
  nomeApi: 'pikachu',
  pesoKg: 6,
  imagem: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png',
};

describe('PokemonCardComponent', () => {
  let component: PokemonCardComponent;
  let fixture: ComponentFixture<PokemonCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PokemonCardModule],
    }).compileComponents();

    fixture = TestBed.createComponent(PokemonCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('não deve exibir nada quando não há Pokémon informado', () => {
    expect(fixture.nativeElement.querySelector('.pokemon-card')).toBeNull();
  });

  it('deve exibir o nome, o id e o peso do Pokémon', () => {
    fixture.componentRef.setInput('pokemon', PIKACHU);
    fixture.detectChanges();

    const elemento = fixture.nativeElement;
    expect(elemento.querySelector('.pokemon-card__nome').textContent).toContain('Pikachu');
    expect(elemento.querySelector('.pokemon-card__id').textContent).toContain('25');
    expect(elemento.querySelector('.pokemon-card__dado-valor').textContent).toContain('6,0');
    expect(elemento.querySelector('.pokemon-card__dado-valor').textContent).toContain('kg');
  });

  it('deve exibir a imagem recebida da API com texto alternativo', () => {
    fixture.componentRef.setInput('pokemon', PIKACHU);
    fixture.detectChanges();

    const imagem = fixture.nativeElement.querySelector('.pokemon-card__imagem');
    expect(imagem.getAttribute('src')).toBe(PIKACHU.imagem);
    expect(imagem.getAttribute('alt')).toBe('Imagem do Pokémon Pikachu');
  });
});
