"use client";
// VIDEO CON CONTROLES PROPIOS (colores de TANOSOFT). Estilos: "REPRODUCTOR DE VIDEO" en globals.css.
// Uso: <Video src="/videos/x.mp4" poster="/videos/x.jpg" titulo="De qué trata" />
import { useEffect, useRef, useState } from "react";

const ICONOS = {
  play: <path d="M8 5.5v13l10.5-6.5z" className="relleno" />,
  pausa: <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" className="relleno" />,
  repetir: <path d="M5 12a7 7 0 1 0 2.2-5.1M7.5 3v4.2h4.2" />,
  sonido: <><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" className="relleno" /><path d="M15 9.2a4 4 0 0 1 0 5.6M17.5 6.5a8 8 0 0 1 0 11" /></>,
  silencio: <><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" className="relleno" /><path d="M15.5 9.5l5 5M20.5 9.5l-5 5" /></>,
  ampliar: <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />,
  reducir: <path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5" />,
};
const Icono = ({ nombre }) => <svg viewBox="0 0 24 24" aria-hidden="true">{ICONOS[nombre]}</svg>;

const reloj = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const OCULTAR = 2800; // ms sin moverse para esconder los controles

export default function Video({ src, poster, titulo, className = "" }) {
  const caja = useRef(null);
  const video = useRef(null);
  const espera = useRef(null);
  const conDedo = useRef(false);
  const [empezo, setEmpezo] = useState(false);     // antes del primer play solo se ve el botón grande
  const [sonando, setSonando] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(false);
  const [tiempo, setTiempo] = useState(0);
  const [duracion, setDuracion] = useState(0);
  const [cargado, setCargado] = useState(0);       // hasta qué segundo ya se descargó
  const [volumen, setVolumen] = useState(1);       // 0 = sin sonido
  const [completa, setCompleta] = useState(false); // pantalla completa
  const [quieto, setQuieto] = useState(false);     // nadie toca nada: se esconden los controles

  useEffect(() => {
    const alCambiar = () => setCompleta(document.fullscreenElement === caja.current);
    document.addEventListener("fullscreenchange", alCambiar);
    return () => {
      document.removeEventListener("fullscreenchange", alCambiar);
      clearTimeout(espera.current);
    };
  }, []);

  function mostrar() {
    setQuieto(false);
    clearTimeout(espera.current);
    espera.current = setTimeout(() => setQuieto(true), OCULTAR);
  }

  function alternar() {
    const v = video.current;
    mostrar();
    if (!v.paused) return v.pause();
    setError(false);
    setEmpezo(true);
    v.play().catch((e) => { if (e.name !== "AbortError") { setError(true); setCargando(false); } });
  }

  // Con el dedo, el primer toque muestra los controles; con el mouse, el clic pausa de una vez
  function tocarVideo() {
    if (conDedo.current && sonando && quieto) mostrar();
    else alternar();
  }

  function irA(segundo) {
    const s = Math.min(Math.max(segundo, 0), duracion);
    video.current.currentTime = s;
    setTiempo(s);
  }

  function ponerVolumen(valor) {
    video.current.volume = valor;
    video.current.muted = valor === 0;
  }
  function silenciar() {
    const v = video.current;
    if (volumen) { v.muted = true; return; }
    if (v.volume === 0) v.volume = 1; // se había bajado del todo con la barra
    v.muted = false;
  }

  function ampliar() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (caja.current.requestFullscreen) caja.current.requestFullscreen().catch(() => {});
    else video.current.webkitEnterFullscreen?.(); // iPhone: solo permite su propio reproductor
  }

  function alPresionar(e) {
    mostrar();
    if (e.target.type === "range" && e.target.name === "volumen") return;
    if (!empezo || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    irA(video.current.currentTime + (e.key === "ArrowRight" ? 5 : -5));
  }

  const termino = duracion > 0 && tiempo >= duracion - 0.05 && !sonando;
  const accion = sonando ? "Pausar" : termino ? "Ver otra vez" : "Reproducir";
  const icono = sonando ? "pausa" : termino ? "repetir" : "play";
  const parte = (n) => `${duracion ? (n / duracion) * 100 : 0}%`;

  return (
    <div
      ref={caja}
      className={`video ${className} ${sonando && quieto ? "video-quieto" : ""}`}
      role="group"
      aria-label={`Video: ${titulo}`}
      onPointerDown={(e) => { conDedo.current = e.pointerType !== "mouse"; }}
      onPointerMove={(e) => { if (e.pointerType === "mouse") mostrar(); }}
      onFocus={mostrar}
      onKeyDown={alPresionar}
    >
      <video
        ref={video}
        src={src}
        poster={poster}
        preload={poster ? "none" : "metadata"} // con portada, no se descarga hasta darle play
        playsInline
        width="1920"
        height="1080"
        onClick={tocarVideo}
        onPlay={() => setSonando(true)}
        onPause={() => setSonando(false)}
        onWaiting={() => setCargando(true)}
        onPlaying={() => setCargando(false)}
        onCanPlay={() => setCargando(false)}
        onError={() => { setError(true); setCargando(false); setSonando(false); }}
        onTimeUpdate={(e) => setTiempo(e.currentTarget.currentTime)}
        onDurationChange={(e) => setDuracion(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0)}
        onProgress={(e) => { const b = e.currentTarget.buffered; if (b.length) setCargado(b.end(b.length - 1)); }}
        onVolumeChange={(e) => setVolumen(e.currentTarget.muted ? 0 : e.currentTarget.volume)}
      >
        Tu navegador no puede reproducir este video.
      </video>

      {error ? (
        <div className="video-error" role="alert">
          <p>No se pudo cargar el video. Revisa tu internet.</p>
          <button type="button" className="boton" onClick={() => { video.current.load(); alternar(); }}>Reintentar</button>
        </div>
      ) : cargando ? <span className="video-cargando" role="status" aria-label="Cargando el video" />
        : !sonando && <button type="button" className="video-grande" aria-label={`${accion} el video: ${titulo}`} onClick={alternar}><Icono nombre={icono} /></button>}

      {empezo && !error && (
        <div className="video-controles">
          <input
            type="range" className="video-avance" aria-label="Avance del video" min="0" max={duracion || 1} step="0.1" value={tiempo}
            aria-valuetext={`${reloj(tiempo)} de ${reloj(duracion)}`}
            style={{ "--va": parte(tiempo), "--listo": parte(Math.max(cargado, tiempo)) }}
            onChange={(e) => { mostrar(); irA(Number(e.target.value)); }}
          />
          <div className="video-botones">
            <button type="button" aria-label={accion} onClick={alternar}><Icono nombre={icono} /></button>
            <button type="button" aria-label={volumen ? "Quitar el sonido" : "Poner el sonido"} onClick={silenciar}><Icono nombre={volumen ? "sonido" : "silencio"} /></button>
            <input
              type="range" name="volumen" className="video-volumen" aria-label="Volumen" min="0" max="1" step="0.05" value={volumen}
              aria-valuetext={`${Math.round(volumen * 100)} %`} style={{ "--va": `${volumen * 100}%`, "--listo": "0%" }}
              onChange={(e) => ponerVolumen(Number(e.target.value))}
            />
            <span className="video-tiempo">{reloj(tiempo)} / {reloj(duracion)}</span>
            <button type="button" className="video-ampliar" aria-label={completa ? "Salir de pantalla completa" : "Pantalla completa"} onClick={ampliar}><Icono nombre={completa ? "reducir" : "ampliar"} /></button>
          </div>
        </div>
      )}
    </div>
  );
}
