"use client";

import { useState, useEffect, useCallback, FormEvent } from "react";
import styles from "./page.module.css";

interface Movie {
  imdbID: string;
  Title: string;
  Year: string;
  Poster: string;
}

function MovieCard({ movie, isFavorited, onToggleFavorite }: { movie: Movie, isFavorited: boolean, onToggleFavorite: (m: Movie) => void }) {
  const hasPoster = movie.Poster && movie.Poster !== "N/A";
  
  return (
    <div className={styles.card}>
      <div className={styles.posterWrapper}>
        {hasPoster ? (
          <img src={movie.Poster} alt={movie.Title} className={styles.poster} />
        ) : (
          <div className={styles.noPoster}><span>Sem imagem</span></div>
        )}
      </div>
      <div className={styles.cardBody}>
        <h3 className={styles.movieTitle}>{movie.Title}</h3>
        <p className={styles.movieYear}>{movie.Year}</p>
      </div>
      <button
        className={`${styles.favBtn} ${isFavorited ? styles.favBtnActive : ""}`}
        onClick={() => onToggleFavorite(movie)}
      >
        {isFavorited ? "★ Favoritado" : "☆ Favoritar"}
      </button>
    </div>
  );
}

export default function Home() {
  const [query, setQuery] = useState("batman");
  const [inputValue, setInputValue] = useState("batman");
  const [movies, setMovies] = useState<Movie[]>([]);
  const [favorites, setFavorites] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // NOVO: Estado para controlar qual seção mostrar ('search' ou 'favorites')
  const [activeTab, setActiveTab] = useState<'search' | 'favorites'>('search');

  const API_KEY = "9c7ab7c9";

  const fetchMovies = useCallback(async (searchTerm: string) => {
    if (!searchTerm.trim()) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`https://www.omdbapi.com/?s=${encodeURIComponent(searchTerm)}&apikey=${API_KEY}`);
      const data = await res.json();

      if (data.Response === "True") {
        setMovies(data.Search);
      } else {
        setMovies([]);
        setError(data.Error || "Nenhum filme encontrado.");
      }
    } catch (err) {
      setError("Erro ao procurar filmes.");
      setMovies([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMovies(query);
  }, [query, fetchMovies]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    setQuery(inputValue);
    setActiveTab('search'); // Volta para a busca ao pesquisar algo novo
  };

  const handleToggleFavorite = (movie: Movie) => {
    setFavorites((prev) => {
      const isFav = prev.some((f) => f.imdbID === movie.imdbID);
      if (isFav) return prev.filter((f) => f.imdbID !== movie.imdbID);
      return [...prev, movie];
    });
  };

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <h1 className={styles.logo}>🎬 Catálogo de Filmes</h1>
        <p className={styles.subtitle}>Explore filmes ou gerencie sua lista pessoal.</p>
        
        <div className={styles.navContainer}>
          
          {/* NOVO: Botão Home */}
          <button 
            onClick={() => setActiveTab('search')}
            className={`${styles.homeBtn} ${activeTab === 'search' ? styles.homeBtnActive : ""}`}
            title="Página Inicial"
          >
            🏠︎
          </button>

          <form onSubmit={handleSearch} className={styles.searchForm}>
            <input
              className={styles.searchInput}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Procurar filmes..."
            />
            <button type="submit" className={styles.searchBtn}>Buscar</button>
          </form>

          {/* NOVO: Botão de Favoritos no Cabeçalho */}
          <button 
            onClick={() => setActiveTab('favorites')}
            className={`${styles.navFavBtn} ${activeTab === 'favorites' ? styles.navFavBtnActive : ""}`}
          >
            ★ Meus Favoritos ({favorites.length})
          </button>

        </div>
      </header>

      {/* RENDERIZAÇÃO CONDICIONAL: Mostra uma seção OU a outra */}
      {activeTab === 'search' ? (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Resultados para <span className={styles.queryHighlight}>"{query}"</span></h2>
          
          {loading && <div className={styles.feedback}><div className={styles.spinner}></div><p>Buscando...</p></div>}
          
          {error && !loading && <div className={styles.errorBox}><p>⚠️ {error}</p></div>}

          {!loading && !error && (
            <div className={styles.grid}>
              {movies.map((movie) => (
                <MovieCard
                  key={movie.imdbID}
                  movie={movie}
                  isFavorited={favorites.some(f => f.imdbID === movie.imdbID)}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}
            </div>
          )}
        </section>
      ) : (
        <section className={`${styles.section} ${styles.favoritesPage}`}>
          <h2 className={styles.sectionTitle}>★ Minha Lista Particular</h2>
          {favorites.length === 0 ? (
            <div className={styles.emptyState}>
              <p>Você ainda não tem favoritos. Volte para a busca e clique na estrela! ✨</p>
              <button onClick={() => setActiveTab('search')} className={styles.backBtn}>Voltar para a Busca</button>
            </div>
          ) : (
            <div className={styles.grid}>
              {favorites.map((movie) => (
                <MovieCard
                  key={movie.imdbID}
                  movie={movie}
                  isFavorited={true}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  );
}