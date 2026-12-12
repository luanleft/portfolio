// A oficina inteira usa uma grade de 352 × 224. As camadas fixas são
// desenhadas uma vez, separadas do céu, dos reflexos e dos personagens.
(() => {
  const canvas = document.querySelector('.workshop-canvas');
  const backdrop = document.querySelector('.rio');
  const W = 352, H = 224;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const makeLayer = () => {
    const layer = document.createElement('canvas');
    layer.width = W; layer.height = H;
    return layer.getContext('2d');
  };
  const room = makeLayer(), skyline = makeLayer(), sky = makeLayer(), foreground = makeLayer();
  let g = ctx, seed = 12, weather = 0, frame = 0, rest = false, petStart = -100, focus = -1;
  const random = n => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor(seed * n / 4294967296);
  };
  const ink = '#110e24', plum = '#221733', honey = '#ffba65', cream = '#fff4c1';
  function r(x, y, w, h, color) {
    g.fillStyle = color;
    g.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function line(x, y, x2, y2, color, weight = 1) {
    const n = Math.max(Math.abs(x2 - x), Math.abs(y2 - y), 1);
    for (let i = 0; i <= n; i++) r(x + (x2 - x) * i / n, y + (y2 - y) * i / n, weight, weight, color);
  }
  function poly(color, ...p) {
    const h = p.filter((v, i) => i % 2);
    for (let y = Math.min(...h); y < Math.max(...h); y++) {
      const xs = [];
      for (let a = p.length - 2, b = 0; b < p.length; a = b, b += 2) {
        const ya = p[a + 1], yb = p[b + 1];
        if ((ya > y + .5) !== (yb > y + .5))
          xs.push(Math.round(p[a] + (p[b] - p[a]) * (y + .5 - ya) / (yb - ya)));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i < xs.length; i += 2) r(xs[i], y, xs[i + 1] - xs[i], 1, color);
    }
  }
  function oval(x, y, w, h, c) {
    for (let t = -h; t <= h; t++) {
      const dx = Math.round(w * Math.sqrt(1 - (t * t) / ((h + .25) ** 2)));
      r(x - dx, y + t, 2 * dx + 1, 1, c);
    }
  }
  function glow(x, y, radius, color) {
    const gradient = g.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, color); gradient.addColorStop(1, color.slice(0, 7) + '00');
    r(x - radius, y - radius, radius * 2, radius * 2, gradient);
  }
  function star(x, y, s, color) {
    r(x - s, y, s * 2 + 1, 1, color);
    r(x, y - s, 1, s * 2 + 1, color);
    if (s > 2) r(x - 1, y - 1, 3, 3, color);
  }
  const themes = [
    { sky:['#504297','#8550b2','#bd5d9f','#fa7986','#ffab70','#ffe69a'], mist:'#ffe38a', clouds:['#ac4c8c','#ff9476','#ffcf83'], far:'#cf627c', mid:'#934477', near:'#593062', rock:'#502d64', edge:'#ac5077', sea:['#f39484','#dc7487','#b15e90'], shine:'#ffdc88' },
    { sky:['#0d1142','#1b2062','#2e3587','#574598','#ac5da8','#ed829a'], mist:'#f3b8ee', clouds:['#302969','#543b92','#9a62b5'], far:'#734592', mid:'#4c3679', near:'#302359', rock:'#291f50', edge:'#694997', sea:['#6f5fa1','#564b9c','#383570'], shine:'#ffd2c6' },
    { sky:['#1b214a','#323769','#455084','#6c76a4','#a597b9','#f0bac2'], mist:'#d6ccef', clouds:['#333766','#4a4a79','#8887ac'], far:'#77688f', mid:'#4c4d7d', near:'#38335a', rock:'#292847', edge:'#565786', sea:['#827e9d','#535a8b','#3e426f'], shine:'#bcc5e1' }
  ];
  function paintSky() {
    g = sky; seed = 45;
    const t = themes[weather];
    for (let i = 0; i < 5; i++) {
      const grad = g.createLinearGradient(0, 16 * i, 0, 16 * (i + 1));
      grad.addColorStop(0, t.sky[i]); grad.addColorStop(1, t.sky[i + 1]);
      r(0, 16 * i, W, 16, grad);
    }
    r(0, 80, W, 45, t.sky[5]);
    glow(213, 63, 80, t.mist + '6a');
    for (let i = 0; i < (weather === 1 ? 140 : 30); i++) {
      r(130 + random(200), random(51), 1, 1, i % 3 ? '#ffffff99' : '#fff6d9');
    }
    if (weather !== 2) {
      const x = 213, y = weather ? 42 : 59;
      glow(x, y, 34, weather ? '#adc5ffa0' : '#ffba40ee');
      glow(x, y, 23, weather ? '#91c1ffaa' : '#fffc8add');
      oval(x, y, weather ? 11 : 15, weather ? 11 : 15, weather ? '#fff5dc' : '#fffcca');
      if (weather === 1) {
        oval(210, 38, 2, 2, '#e8d8e0'); r(214, 45, 4, 2, '#eadcde'); r(210, 44, 2, 1, '#e8d8e0');
        star(249, 24, 2, cream); star(184, 48, 2, cream);
      } else {
        r(190, 64, 33, 1, '#ffe494'); r(202, 67, 34, 2, '#ffd281');
        r(187, 69, 25, 1, '#ffa56a');
      }
    }
    for (let i = 0; i < 65; i++) r(134 + random(186), 30 + random(51), 1 + random(16), 1, '#ffc4bb2b');
  }
  function cloud(x, y, size) {
    const c = themes[weather].clouds;
    for (let i = 0; i < size; i += 3) {
      const h = Math.round((Math.sin(i * .23) + 1.5) * Math.sin(i * 3.14 / size) * 3);
      r(x + i, y - h, 5, h + 2, c[0]);
      r(x + i, y + 1, 5, 1, c[1]);
    }
    r(x - 4, y + 2, size + 11, 1, c[2]);
    r(x + 10, y + 4, size >> 1, 1, c[1]);
  }
  function paintCity() {
    g = skyline; seed = 926;
    g.clearRect(0, 0, W, H);
    const t = themes[weather];
    // A baía, o Pão de Açúcar e o Morro da Urca.
    for (let i = 0; i < 2; i++) {
      let height = 0;
      for (let x = 128; x < 330; x++) {
        height += random(3) - 1;
        height = Math.max(-4, Math.min(4, height));
        r(x, Math.round(77 + i * 5 + height + Math.sin(x / 9) * 3), 1, 24, i ? t.mid : t.far);
      }
    }
    t.sea.forEach((color, i) => r(130, 88 + i * 10, 200, 10, color));
    for (let i = 0; i < 95; i++) {
      const y = 88 + random(25);
      r(131 + random(187), y, 1 + random(10), 1, i % 3 ? '#fffceb38' : '#4d236227');
    }
    for (let y = 88; y < 118; y += 2) {
      const width = random(11) + ((y - 78) >> 2);
      r(209 + random(7) - (width >> 1), y, width, 1, t.shine);
    }
    poly(t.rock, 218,89, 229,84, 235,80, 242,71, 247,55, 254,46, 257,44, 265,44, 270,47, 274,56, 278,73, 284,79, 294,82, 306,86, 309,89);
    poly(t.edge, 218,89, 235,80, 242,71, 247,55, 254,46, 257,44, 266,44, 256,47, 252,51, 252,58, 249,61, 248,65, 245,66, 242,76, 235,82);
    line(257, 47, 253, 60, t.mid); line(256, 55, 251, 71, t.mid); line(263, 47, 262, 51, t.mid);
    for (let i = 0; i < 48; i++) r(248 + random(22), 58 + random(27), 1, 1 + random(3), '#2f194447');
    poly(t.near, 272,91, 282,84, 289,77, 292,73, 300,68, 311,67, 318,71, 324,82, 331,89, 331,96);
    poly(t.near, 129,98, 129,55, 148,66, 158,74, 173,77, 183,87, 201,92, 201,94, 183,94, 175,98);
    // Bondinho e cabos.
    r(255, 42, 10, 3, t.rock); r(258, 37, 1, 6, t.rock); r(258, 37, 1, 1, honey);
    r(302, 65, 8, 2, t.near);
    line(262, 42, 307, 65, t.near);
    // Prédios próximos, com janelas acesas em ritmos diferentes.
    for (let j = 0; j < 2; j++) {
      for (let x = 126; x < 328;) {
        const w = 5 + random(11), roof = Math.floor(100 + j * 8 + random(11) - Math.abs(217 - x) * .17);
        const base = j ? '#241b43' : t.near;
        r(x, roof, w, 133 - roof, base); r(x + 2, roof - 2, w - 4, 3, base);
        if (random(3) === 1) r(x + 3, roof - 5, 1, 5, base);
        r(x, roof, 1, 23, '#f18b9266'); r(x, roof, w, 1, '#ffab855e');
        for (let xx = x + 2; xx < x + w - 1; xx += 3)
          for (let yy = roof + 3; yy < 124; yy += 4)
            if (random(10) < (weather ? 6 : 4)) r(xx, yy, 1 + random(2), 2, [honey, '#ff9f77', '#b35d89', '#ffda94', '#9881bc'][random(5)]);
        x += w + random(3);
      }
    }
  }

  function plant(x, y, n, length) {
    // Folhas agrupadas em torno dos ramos.
    for (let i = 0; i < n; i++) {
      const a = i * 2.4, dx = Math.round(Math.sin(a) * (length / 2 + random(length) / 2));
      const dy = Math.round(Math.cos(a) * length / 2) - random(length) - 4;
      const dark = ['#153244','#20324b','#17263a'][random(3)], light = ['#34736d','#2c535e','#579374','#337a70'][random(4)];
      line(x, y, x + dx, y + dy, dark, 2);
      oval(x + dx, y + dy, 3 + random(3), 3 + random(3), dark);
      oval(x + dx + 1, y + dy - 2, 3, 2, light);
      r(x + dx + 2, y + dy - 4, 2, 1, i % 3 ? '#80ac78' : '#ffaf77');
    }
  }
  function vine(x, y, length) {
    for (let i = 0; i < length; i += 4) {
      const dx = x + Math.floor(Math.sin(i / 6) * 2), dir = (i % 8 ? 1 : -1);
      r(dx, y + i, 1, 6, '#183343');
      poly('#14243a', dx,y+i, dx+6*dir,y+i-2, dx+5*dir,y+i+3, dx+dir,y+i+6);
      r(dx + (dir > 0 ? 2 : -5), y + i, 4, 2, i % 12 ? '#325b59' : '#488070');
      r(dx + dir * 4, y + i - 1, 2, 1, '#7aa370');
    }
  }
  function bookRow(x, y, n) {
    for (let i = 0; i < n; i++) {
      const w = 4 + random(5), h = 17 + random(14);
      const c = ['#9c4b61','#605583','#468093','#af685c','#483d63','#4a5d73'][random(6)];
      r(x, y-h, w, h, ink); r(x+1, y-h, w-1, h-1, c); r(x+1, y-h, 1, h-1, '#ffd19e32');
      r(x+1, y-h+3, w-1, 1, '#ffce98a8'); r(x+1, y-4, w-1, 1, '#ef927688');
      if (w > 5) r(x+3, y-h+6, 2, 6, '#291e47aa');
      x += w;
    }
  }

  const bulbs = [];
  function paintRoom() {
    g = room; seed = 80;
    r(0,0,W,H,'#352347');
    for (let i=0; i<6; i++) {
      r(i*24,0,1,157,'#251b39');
      r(i*24+1,0,2,156,'#40284e');
    }
    glow(129,80,92,'#fa786556');
    r(121,0,214,148,ink); r(124,0,207,135,'#6e3754');
    r(128,0,201,131,'#b25662'); r(131,0,195,128,'#301e3a');
    g.clearRect(134,0,189,125);
    r(134,122,190,3,'#ffad72'); r(132,125,196,2,'#bc5a69');
    r(124,129,211,4,'#e7796a'); r(121,133,215,5,'#5e3047'); r(128,138,201,4,ink);
    r(136,142,184,14,'#68334f');
    r(169,0,5,122,'#422541'); r(173,0,1,122,'#d36c69');
    r(134,21,189,3,'#382041'); r(134,24,189,1,'#e0777275');
    poly('#ffde961a', 176,25, 199,25, 176,96);
    poly('#ffde961f', 278,25, 288,25, 250,122, 240,122);
    poly('#ffde960e', 294,25, 319,25, 280,122, 255,122);
    // Prateleira de livros, caixas de som, postais e fotos presas à parede.
    r(0,0,120,6,plum); r(0,42,117,7,ink);
    r(0,40,115,3,'#94505b'); r(0,40,115,1,'#ef8469');
    r(12,49,4,12,ink); r(96,49,5,10,ink);
    line(88,49,98,59,ink,2);
    bookRow(4,40,7);
    r(79,21,29,19,ink); r(81,22,26,16,'#693854');
    r(81,22,26,1,'#ca7775'); r(81,24,26,3,'#3c2647');
    r(87,29,13,5,'#d39477'); r(90,30,7,2,'#603950');
    poly('#281b34', 2,63, 25,59, 29,90, 6,94);
    poly('#dfaf92', 1,61, 24,58, 28,88, 5,91);
    poly('#4d477f', 4,64, 22,61, 25,81, 7,84);
    oval(16,71,4,4,'#e79379'); poly('#251b3a',6,78,12,75,17,78,24,73,25,81,7,84);
    r(8,58,9,4,'#b87273');
    poly('#cb6b76', 45,54, 61,55, 60,68, 44,67);
    r(48,58,9,1,'#743f5b'); r(48,61,6,1,'#743f5b');
    r(106,60,13,15,'#ffbd71'); r(110,59,5,3,'#b9526b');
    r(109,65,7,1,'#a75862'); r(109,68,4,1,'#a75862');
    // A luminária.
    r(149,0,2,42,ink); r(146,39,8,7,plum);
    poly(ink, 144,43,156,43,164,56,164,61,136,61,136,56);
    poly('#aa4851', 144,45,156,45,162,56,138,56);
    poly('#eb785a', 149,45,156,45,162,56,152,56);
    r(138,58,24,2,honey); oval(150,61,5,3,cream);
    poly('#ffe08422',139,61,161,61,227,169,84,169);
    glow(150,63,35,'#ff9947ad'); glow(150,61,13,'#ffde80cc');
    r(139,59,22,2,'#fff2aa');
    // Varal de luzes.
    for (const [from,to,y,drop] of [[0,121,0,15],[121,229,1,17],[229,353,0,14]]) {
      for (let x=from; x<to; x++) {
        const h = Math.floor(y + Math.sin((x-from)/(to-from)*Math.PI)*drop);
        r(x,h,1,2,ink);
        if ((x-from)%21 === 9) {
          r(x-1,h+1,3,3,ink); oval(x,h+5,2,2,honey); r(x-1,h+4,3,2,cream);
          glow(x,h+5,10,'#ff934894'); bulbs.push([x,h+5]);
        }
      }
    }
    plant(65,30,11,11); vine(57,34,32);
    r(56,31,18,9,'#4f3657'); r(55,30,20,3,'#b16367'); r(71,33,3,7,'#904d5a');
    plant(330,4,23,24); vine(318,14,42); vine(341,20,57); vine(305,9,23);
    vine(5,-2,36); plant(8,2,9,10);
    // Vasinho de cacto na janela.
    r(186,109,16,20,ink); r(188,110,12,17,'#a45457'); r(186,110,16,4,'#f38c69');
    r(193,91,5,19,'#1e4948'); oval(195,92,2,2,'#418866'); r(196,93,2,16,'#629965');
    r(187,96,4,8,'#255557'); r(189,101,6,4,'#255557'); r(198,98,6,4,'#285157'); r(201,93,4,8,'#347664');
    r(193,88,4,3,'#ec5970'); r(195,87,1,2,'#ffda85');
    // Livros empilhados e porta-lápis.
    for (let i=0;i<3;i++) {
      const x = 215 + (i === 1 ? -5 : i*2);
      r(x,150-i*7,42,7,ink); r(x,150-i*7,41,5,['#be5863','#40727c','#965774'][i]);
      r(x+2,151-i*7,36,3,'#d29a82'); r(x+2,153-i*7,16,1,'#9b605c'); r(x,150-i*7,40,1,'#ffb17a');
    }
    line(188,142,181,114,'#f7a860',2); line(193,142,197,118,'#f57267',3);
    line(192,142,190,115,'#edc583',2); line(194,141,202,120,'#9d6d95',2);
    r(182,132,21,24,ink); r(184,133,17,22,'#60435e'); r(184,133,17,2,'#ffc170'); r(187,135,4,19,'#b3636a');
  }

  function paintDesk(){
    g = foreground; seed = 385;
    r(0,155,352,69,ink);
    for (let i=0; i<4; i++) {
      r(0,156+i*14,352,13,['#8c4651','#9d5054','#8c454e','#793a4b'][i]);
      r(0,156+i*14,352,1,'#f17e5e');
      for (let j=0;j<58;j++) r(random(350),157+i*14+random(11),random(30),1, j%3 ? '#441f401f' : '#ff925d49');
    }
    poly('#ff964766', 138,156, 211,156, 170,210, 65,210);
    poly('#ffb45355', 216,156, 309,156, 287,209, 176,209);
    r(0,208,352,3,'#ce6658'); r(0,211,352,9,'#422039'); r(0,219,352,5,plum);
    r(0,218,352,2,ink); r(167,208,105,2,'#ec8562'); r(42,211,1,6,ink); r(257,211,2,6,ink);
    glow(143,153,78,'#ffab5655');
    // CRT, gabinete e teclado.
    poly('#421f39', 34,154,121,154,132,167,4,175);
    poly(ink, 27,81,35,74,109,74,136,85,136,139,125,149,32,149,26,142);
    poly('#a05861', 110,76,134,86,134,138,116,146);
    poly('#ffc17a', 107,76,115,76,134,85,134,89,112,81);
    for(let i=0;i<6;i++) r(122+2*i,109+i,1,14,'#54324d');
    r(31,78,84,66,'#df946f'); r(28,81,89,60,'#d88c71');
    r(31,77,81,3,'#ffcf8c'); r(29,81,84,49,'#f3b483');
    r(28,83,3,53,'#ffc78b'); r(112,80,3,58,'#ffc586');
    r(32,132,79,10,'#d88b72'); r(39,128,65,3,'#ffca8d');
    r(35,83,73,45,'#7a4254'); r(38,82,66,48,'#7a4254');
    r(37,85,69,41,ink); r(40,84,63,44,ink);
    r(39,88,65,35,'#123142'); r(42,86,59,39,'#123142');
    glow(72,105,35,'#38d69e4f'); r(43,88,42,1,'#426266');
    poly('#89edca13',41,91,44,87,68,87,43,124,40,121);
    for(let y=89;y<=122;y+=3) r(40,y,63,1,'#070f2129');
    r(34,134,13,4,'#935263'); r(35,134,12,2,'#e4a482');
    for(let x=84;x<=97;x+=3)r(x,133,1,5,'#854556');
    r(103,134,6,3,plum); r(104,134,4,2,'#88ffc0'); glow(105,135,6,'#6ff4a970');
    r(32,144,90,4,ink); r(35,145,77,2,'#865065');
    r(23,148,108,19,ink); r(25,149,104,15,'#ad6064'); r(25,149,94,14,'#edab81');
    r(25,149,94,2,'#ffda90'); r(25,162,94,2,'#c5766e');
    r(30,153,10,6,'#5c374e'); r(31,153,8,4,'#ca7e6c');
    r(43,155,3,2,'#a0424a');
    for(let x=49;x<68;x+=3)r(x,153,1,7,'#a36360');
    r(75,152,36,8,'#8f505b'); r(79,154,28,2,plum); r(103,157,6,1,'#f9b574');
    poly(ink,34,174,118,174,132,192,132,197,18,197,18,191);
    poly('#b76b6a',35,175,117,175,130,192,130,195,20,195,20,192);
    poly('#efae8a',35,175,117,175,130,191,20,191);
    for(let j=0;j<4;j++) {
      const dx=35-j*3, w=5+j*.5;
      for(let i=0; i<16; i++){
        if(j===3 && i>3 && i<11)continue;
        r(dx+w*i,177+j*4,j===3&&i===3?51:Math.floor(w)-1,3,'#613955');
        r(dx+w*i,177+j*4,j===3&&i===3?51:Math.floor(w)-1,2,(i===15||i===0)&&j===1?'#ed6c64':'#cb8e85');
      }
    }
    line(135,166,141,172,plum,2); line(141,172,141,181,plum,2);
    oval(144,186,8,8,'#4b263a'); oval(144,184,6,7,'#dd957b'); r(143,177,1,5,'#7b4254');
    // Café.
    oval(153,167,18,4,'#593144'); oval(147,155,10,9,ink); oval(147,155,7,6,'#df7756'); oval(147,155,4,4,'#50253e');
    r(145,143,24,23,ink); r(147,145,20,20,'#b5384b'); r(149,145,10,20,'#f76c4f'); r(163,146,3,17,'#da4b4a');
    oval(157,144,11,4,'#ffb26b'); oval(157,144,9,2,'#562637');
    r(154,153,3,4,cream);r(158,153,3,4,cream);r(155,155,5,3,cream);r(156,158,3,1,cream);r(157,159,1,1,cream);
    // Manual aberto.
    poly('#4c2033',169,174,240,172,263,199,213,205,151,199);
    poly('#25304a',172,170,203,174,237,170,258,197,207,203,156,196);
    poly('#d68262',172,168,204,171,237,168,256,195,207,201,158,195);
    poly('#ffe3a0',172,167,195,167,204,171,207,198,198,194,160,192);
    poly('#fff4bf',204,171,211,167,237,167,254,192,214,194,207,198);
    line(204,171,207,198,'#ce805d',1);
    for(let i=0;i<6;i++) {
      const y = 171+i*3;
      line(176-i,y,193+random(7),y+1,i===0?'#cb6761':'#d7a36f');
      line(213+i,y+1,229+random(5)+2*i,y,i===0?'#468776':'#cd9376');
    }
    line(225,178,261,192,'#854057',3); line(224,176,260,190,'#ff8b3e',3);line(225,176,260,190,'#ffd664');
    line(221,176,225,177,ink,2); line(208,198,213,207,'#ac344c',3);
    // Caixa de arquivos.
    poly('#502537', 264,160,336,168,345,200,261,202,248,194);
    poly(ink,260,155,274,142,322,142,335,152,333,192,318,199,264,196);
    for(let i=0; i<3; i++) {
      const x=269-i*3, y=134+i*7, c=['#e66b69','#efad56','#59ab98'][i];
      r(x+4,y,19,7,ink);r(x+5,y+1,17,6,c);r(x,y+4,52+i*4,20,ink);
      r(x+1,y+5,50+i*4,19,c);r(x+2,y+5,47+i*4,1,'#ffdd8f');r(x+9,y+2,10,1,'#fff0af');
    }
    poly('#b56345',262,157,318,160,333,155,331,190,317,197,266,194);
    poly('#72384a',318,160,333,155,331,190,317,197);
    poly('#ed9857',260,155,318,158,334,153,334,160,318,165,260,162);
    line(261,155,317,158,'#ffcc78',2); line(318,158,333,153,'#ffad77',2);
    r(277,170,25,13,'#854147'); r(278,170,23,11,'#df8961'); r(280,172,19,7,'#ffe3a0');
    r(284,175,11,1,'#9d615d');r(266,190,50,2,'#a55043');
    // Folhagem nas bordas.
    plant(9,148,14,17); r(0,151,23,26,ink);r(0,153,21,21,'#81435a');r(15,154,5,19,'#bd6465');
    r(0,150,24,6,'#bd5d62'); r(0,151,24,2,'#ee916b'); vine(3,147,20);
    plant(350,131,16,17); r(336,134,17,26,'#4f3454'); r(335,133,17,4,'#b96d72');
    plant(353,195,15,21); plant(6,224,10,19);
  }

  function cat() {
    const time = frame - petStart;
    const happy = time < 26;
    const y = happy || focus === 3 ? 0 : 2 + Math.round(Math.sin(frame / 8));
    const fur='#1b162d', rim='#ff9969', shade='#34243d';
    // Rabo, costas e patas na janela.
    for(let i=0;i<34;i++){
      const dx = 302 + Math.round(Math.sin(i/10)*9 + i*.16 + Math.sin(frame/9)*i*.2);
      r(dx,119+i,6,2,i>28?'#f8b789':fur);
    }
    oval(287,127,26,2,ink); oval(291,112,17,15,fur);
    oval(292,111,13,11,shade); oval(292,116,13,10,fur);
    line(286,97,297,97,rim); line(297,98,302,101,'#a75656');
    oval(274,115,11,12,fur); oval(273,117,5,9,'#d59783');
    oval(266,126,5,2,'#ffc18a'); oval(279,126,5,2,'#ffc18a');
    poly(fur,258,95+y,260,79+y,271,87+y,277,87+y,289,79+y,288,100+y);
    line(260,80+y,258,97+y,rim); line(261,80+y,269,86+y,rim);
    line(279,86+y,287,80+y,'#f88b69');
    poly('#a75663',261,84+y,267,90+y,261,93+y);
    poly('#a75663',286,84+y,281,90+y,286,92+y);
    oval(273,98+y,15,11,fur);
    for (const x of [265,277]){
      if (happy || frame % 57 > 54) {
        r(x,98+y,6,1,honey); r(x+1,97+y,4,1,honey);
      } else {
        r(x,96+y,5,5,'#ffd873'); r(x+1,96+y,2,4,ink); r(x+3,96+y,1,1,cream);
      }
    }
    r(271,102+y,3,1,'#ffa686'); r(272,103+y,1,1,'#e48377');
    r(253,101+y,9,1,'#c77d71'); r(284,101+y,8,1,'#a06b71');
    r(256,104+y,6,1,'#c77d71'); r(284,104+y,7,1,'#a06b71');
    r(271,109+y,8,2,'#c74756');r(272,111+y,3,3,honey);
    if (happy) {
      const top = rest ? 68 : 73 - Math.floor(time / 2);
      glow(274,top+4,16,'#ff497473');
      ['01100110','11111111','11111111','01111110','00111100','00011000'].forEach((row,i)=>{
        [...row].forEach((p,j)=>{ if(p === '1') r(266+j*2,top+i*2,2,2,i<3?'#ff9082':'#fd5275'); });
      });
    }
  }
  function animateSky() {
    g.drawImage(sky.canvas,0,0);
    const move = Math.floor(frame / 9);
    for (let i=0; i<6; i++) {
      const x = 67 + (46*i + move) % 270;
      cloud(x, [41,61,34,28,51,68][i], [39,36,28,48,35,22][i]);
      if(weather === 2) cloud(x-10, [15,34,57,42,26,60][i], 60);
    }
    if (weather !== 2) {
      const x = 329 - (Math.floor(frame / 2) % 246);
      for(let j=0;j<3;j++) {
        const u=x+j*7, v=38+Math.floor(Math.sin(x/15)*2)+[0,3,-2][j];
        const k=frame%7<4?-1:0;
        r(u,v,2,1,plum); r(u-2,v+k,2,1,plum); r(u+2,v+k,2,1,plum);
      }
    }
    g.drawImage(skyline.canvas,0,0);
    const trip = Math.abs(190 - (frame + 84) % 380) / 190;
    const cx=263+Math.round(trip*43), cy=43+Math.round(trip*22);
    r(cx,cy,1,4,ink);r(cx-3,cy+3,7,5,ink);r(cx-2,cy+4,5,1,'#ffc37d');r(cx-3,cy+6,7,2,'#c54862');
    for(let i=0;i<9;i++){
      r(195+(i*19+(frame>>2))%35,89+i%7*2,2+i%4,1, i%2?'#ffeec591':'#9a4c845a');
    }
    if(weather===2){
      for(let i=0;i<108;i++){
        const x=136+(i*13-Math.floor(frame*1.5)%190+190)%190, y=(i*43+frame*(4+i%3))%135;
        line(x,y,x-2,y+6,i%3?'#d5e9ff75':'#d5e9ff4f');
      }
    }
  }
  function draw() {
    g = ctx;
    animateSky();
    ctx.drawImage(room.canvas,0,0);
    if (weather) r(0,0,W,160,weather===1?'#28155942':'#16265b3b');
    cat();
    ctx.drawImage(foreground.canvas,0,0);
    if(weather) r(0,154,W,70,'#27195240');
    // Luz do terminal, pisca-pisca e vapor em dois planos.
    const mint = '#92ffcc';
    glow(74,106,43,focus === 0 ? '#47ffb84f' : '#47ffb820');
    if(focus===0) {
      r(60,98,4,9,mint);r(80,98,4,9,mint);r(66,112,12,3,mint);r(63,109,3,3,mint);r(78,109,3,3,mint);
    } else {
      line(59,98,66,105,mint,3);line(59,112,66,105,mint,3);
      if(frame%14<10)r(73,112,13,3,mint);
    }
    if(focus >= 1 && focus <= 2) {
      const x = focus===1 ? 202 : 288, y = focus===1 ? 180 : 163;
      glow(x,y,50,'#ffe08255'); star(x+23,y-9,3,cream); star(x-21,y,2,cream);
    }
    bulbs.forEach(([x,y],i)=>{
      if(Math.sin(frame/11+i)>0)glow(x,y,14,'#ffa64f62');
    });
    for(let j=0;j<2;j++){
      for(let i=0;i<18;i++){
        const x=153+j*7+Math.round(Math.sin(frame/4+i/3+j)*2);
        if((frame+i+j*3)%20<15)r(x,138-i,2,1,i>10?'#ffebc558':'#ffebc5a5');
      }
    }
    for(let i=0;i<18;i++){
      const x=12+(i*71+Math.round(Math.sin(frame/18+i)*5))%320, y=153-((i*23+(frame>>1))%124);
      if(i%7===0)star(x,y,1,'#ffdb91b3');else r(x,y,1,1,'#ffde9fc2');
    }
  }

  // A paisagem de fundo acompanha o clima da oficina.
  function panorama(){
    if(!backdrop) return;
    g = backdrop.getContext('2d'); seed = 32;
    const width = backdrop.width, height = backdrop.height;
    g.clearRect(0,0,width,height);
    const colors = [['#573258','#38274e','#241d3b','#171429'],['#373463','#292956','#1f1c3c','#121126'],['#3b3d60','#292a4a','#191c34','#121326']][weather];
    for (let i=0;i<3;i++){
      let wobble = 0;
      for(let x=0;x<width;x+=2){
        wobble=Math.max(-6,Math.min(6,wobble+random(3)-1));
        const y=height-9-(.28+Math.abs(x/width-.5)*1.5)*(21-i*4+11*Math.sin(i*2+x/24)+12*Math.cos(x/79+i)+wobble);
        r(x,y,2,70,colors[i]);
      }
    }
    for(let x=0;x<width;){
      const w=5+random(10), y=height-3-Math.floor(random(10)+Math.abs(x/width-.5)*random(33));
      r(x,y,w,35,colors[3]);
      if(random(3)===0)r(x+1,y-3,1,3,colors[3]);
      for(let i=x+1;i<x+w-1;i+=3)for(let yy=y+2; yy<height; yy+=4){
        if(random(10)<3)r(i,yy,1+random(2),1,random(3)?'#a56671':'#e59870');
      }
      x+=w;
    }
    g=ctx;
  }
  let visible = true, interval, petTimer;
  function sync(){
    clearInterval(interval);
    draw();
    if(!document.hidden && visible && !rest)
      interval=setInterval(()=>{ frame++; draw(); },100);
  }
  paintRoom(); paintDesk(); paintCity(); paintSky(); panorama();
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    sync();
  }).observe(canvas);
  document.addEventListener('visibilitychange',sync);
  window.oficina = {
    clima(i){ weather = i; paintSky(); paintCity(); panorama(); draw(); },
    pausa(value){ rest = value; sync(); },
    destaque(i){ focus=i; draw(); },
    carinho(){
      clearTimeout(petTimer);
      petStart = frame; draw();
      petTimer=setTimeout(()=>{petStart=-100; draw();},2600);
    }
  };
  sync();
})();
