(() => {
  // Oito compassos em ré maior. Cada posição da melodia vale uma colcheia.
  const compasso = [
    // Baixo, acorde e melodia (0 indica pausa)
    [43, [59, 62, 66], [74, 0, 0, 69, 71, 0, 0, 0]],
    [45, [57, 61, 66], [0, 69, 73, 0, 0, 76, 0, 0]],
    [42, [57, 61, 64], [73, 0, 0, 69, 0, 0, 64, 0]],
    [47, [57, 62, 66], [0, 0, 66, 0, 0, 0, 0, 0]],
    [40, [59, 62, 67], [71, 0, 0, 74, 0, 76, 0, 0]],
    [42, [57, 62, 66], [0, 0, 69, 0, 66, 0, 0, 0]],
    [43, [59, 62, 66], [0, 67, 71, 0, 0, 69, 0, 0]],
    [45, [55, 61, 64], [64, 0, 0, 0, 0, 0, 0, 0]],
  ];
  const passo = 30 / 76;
  let audio, volume, filtro, timer, pausa;
  let ligado = false, proxima = 0, indice = 0, versao = 0;

  function criarRadio() {
    audio = new (window.AudioContext || window.webkitAudioContext)();
    volume = audio.createGain();
    volume.gain.value = 0;
    volume.connect(audio.destination);
    filtro = audio.createBiquadFilter();
    filtro.type = 'lowpass';
    filtro.frequency.value = 1350;
    filtro.connect(volume);
    const eco = audio.createDelay();
    const retorno = audio.createGain();
    eco.delayTime.value = passo * 1.5;
    retorno.gain.value = 0.19;
    filtro.connect(eco).connect(retorno).connect(volume);
  }

  function nota(n, inicio, duracao, ganho, onda = 'sine') {
    const fonte = audio.createOscillator();
    const env = audio.createGain();
    fonte.type = onda;
    fonte.frequency.value = 440 * 2 ** ((n - 69) / 12);
    env.gain.setValueAtTime(0, inicio);
    env.gain.linearRampToValueAtTime(ganho, inicio + Math.min(duracao * 0.14, 0.09));
    env.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);
    fonte.connect(env).connect(filtro);
    fonte.start(inicio);
    fonte.stop(inicio + duracao);
  }

  function tocar() {
    const agora = audio.currentTime;
    // Após uma pausa, retome do próximo pulso sem acumular notas atrasadas.
    if (proxima < agora) proxima = agora + 0.04;
    while (proxima < agora + 0.25) {
      const [baixo, acorde, melodia] = compasso[Math.floor(indice / 8)];
      const pulso = indice % 8;
      if (pulso === 0) nota(baixo, proxima, 3.1, 0.34);
      if (pulso % 2 === 0) nota(acorde[[0, 1, 2, 1][pulso / 2]], proxima, 1.8, 0.17, 'triangle');
      if (melodia[pulso]) nota(melodia[pulso], proxima, 1.15, 0.066, 'square');
      proxima += passo;
      indice = (indice + 1) % (compasso.length * 8);
    }
  }

  function avisar() {
    window.dispatchEvent(new CustomEvent('radiochange', { detail: ligado }));
    return ligado;
  }

  async function sincronizar() {
    const pedido = ++versao;
    clearInterval(timer);
    clearTimeout(pausa);
    if (!ligado || document.hidden) {
      if (audio) {
        volume.gain.setTargetAtTime(0, audio.currentTime, 0.022);
        pausa = setTimeout(() => audio.suspend().catch(() => {}), 160);
      }
    } else {
      try {
        if (!audio) criarRadio();
        await audio.resume();
        if (pedido !== versao) return ligado;
        volume.gain.setTargetAtTime(0.16, audio.currentTime, 0.055);
        tocar();
        timer = setInterval(tocar, 120);
      } catch {
        if (pedido !== versao) return ligado;
        ligado = false;
      }
    }
    return avisar();
  }

  window.radioOficina = {
    alternar() {
      ligado = !ligado;
      return sincronizar();
    },
    efeito(nome) {
      if (!ligado || document.hidden || audio?.state !== 'running') return;
      const sons = { gato: [78, 81, 78], abrir: [69, 74], clima: [81, 76, 74] };
      sons[nome]?.forEach((n, i) => nota(n, audio.currentTime + 0.09 * i, 0.3, 0.16, 'triangle'));
    },
  };
  document.addEventListener('visibilitychange', () => { if (ligado) sincronizar(); });
})();
