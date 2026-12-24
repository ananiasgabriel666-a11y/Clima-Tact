// Pegando os elementos da tela
const inputCidade = document.getElementById("cidade");
const btnBuscar = document.getElementById("btn-buscar");
const mensagem = document.getElementById("mensagem");
const cardClima = document.getElementById("clima-atual");
const nomeCidade = document.getElementById("nome-cidade");
const temperatura = document.getElementById("temperatura");
const sensacao = document.getElementById("sensacao");
const umidade = document.getElementById("umidade");
const vento = document.getElementById("vento");
const previsao = document.getElementById("previsao");
const descricaoAtual = document.getElementById("descricao-atual");
const maxMin = document.getElementById("max-min");
const porHora = document.getElementById("por-hora");
const cardsDetalhes = document.getElementById("cards-detalhes");

// Mapa que traduz o codigo dos emoji e testo
const descricaoTempo = {
  0: "☀️ Céu limpo",
  1: "🌤️ Poucas nuvens",
  2: "⛅ Parcialmente nublado",
  3: "☁️ Nublado",
  45: "🌫️ Neblina",
  48: "🌫️ Neblina",
  51: "🌦️ Garoa leve",
  53: "🌦️ Garoa",
  55: "🌦️ Garoa forte",
  61: "🌧️ Chuva leve",
  63: "🌧️ Chuva",
  65: "🌧️ Chuva forte",
  80: "🌦️ Pancadas de chuva",
  81: "🌧️ Pancadas de chuva",
  82: "⛈️ Pancadas fortes",
  95: "⛈️ Tempestade",
  96: "⛈️ Tempestade com granizo",
  99: "⛈️ Tempestade com granizo"
};

// Busca as coordenadas de uma cidade pelo nome
async function buscarCidade(nome) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(nome)}&count=1&language=pt&format=json`;

  const resposta = await fetch(url);
  if (!resposta.ok) {
    throw new Error("Falha ao consultar a API");
  }

  const dados = await resposta.json();

  // Se a cidade não existir, a API não devolve "results"
  if (!dados.results) {
    return null;
  }

  return dados.results[0];
}

// Busca o clima (atual, por hora e por dia) pelas coordenadas
async function buscarClima(latitude, longitude) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,wind_direction_10m,wind_gusts_10m,is_day&hourly=temperature_2m,weather_code,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,uv_index_max,precipitation_sum&forecast_days=7&timezone=auto`;
  const resposta = await fetch(url);
  if (!resposta.ok) {
    throw new Error("Falha ao consultar a API");
  }

  const dados = await resposta.json();
  return dados;
}

//mostra os dados na tela
function mostrarClima(cidade, clima, daily) {
  nomeCidade.textContent = `${cidade.name}, ${cidade.admin1 ?? cidade.country}`;
  temperatura.textContent = `${Math.round(clima.temperature_2m)}°C`;
  descricaoAtual.textContent = descricaoTempo[clima.weather_code] ?? "";
  maxMin.textContent = `Máx: ${Math.round(daily.temperature_2m_max[0])}°  Mín: ${Math.round(daily.temperature_2m_min[0])}°`;
  sensacao.textContent = `${Math.round(clima.apparent_temperature)}°C`;
  umidade.textContent = `${clima.relative_humidity_2m}%`;
  vento.textContent = `${clima.wind_speed_10m} km/h`;

  cardClima.classList.remove("oculto");
}


function mostrarPorHora(hourly, horaAtual) {
  porHora.innerHTML = "";

  // acha a posição da hora atual na lista (ex: "2026-12-22T19")
  const prefixo = horaAtual.slice(0, 13);
  let inicio = hourly.time.findIndex((t) => t.startsWith(prefixo));
  if (inicio === -1) inicio = 0;

  for (let i = inicio; i < inicio + 24 && i < hourly.time.length; i++) {
    const hora = i === inicio ? "Agora" : hourly.time[i].slice(11, 13) + "h";
    const emoji = (descricaoTempo[hourly.weather_code[i]] ?? "🌡️").split(" ")[0];

    const div = document.createElement("div");
    div.className = "hora";
    div.innerHTML = `
      <span class="hora-h">${hora}</span>
      <span class="hora-icone">${emoji}</span>
      <span class="hora-chuva">${hourly.precipitation_probability[i]}%</span>
      <span class="hora-temp">${Math.round(hourly.temperature_2m[i])}°</span>
    `;

    porHora.appendChild(div);
  }
}

// Classifica o indice UV
function nivelUV(uv) {
    if (uv < 3) return "Baixo";
    if (uv < 6) return "Moderado";
    if (uv < 8) return "Alto";
    if (uv < 11) return "Muito alto";
    return "Extremo";
}

//Converte graus em direção (ex: 180 vira sul)
function direcaoVento(graus) {
    const pontos = ["Norte", "Nordeste", "Leste", "Sudeste", "Sul", "Sudoeste", "Oeste", "Noroeste"];
    return pontos[Math.round(graus / 45) % 8];
}

//Monta os 4 cards de detalhes
function mostrarCards(current, daily, ar) {
    const uv = daily.uv_index_max[0];
    const larguraUV = Math.min((uv / 11) * 100, 100);
    const nascer = daily.sunrise[0].slice(11, 16);
    const poente = daily.sunset[0].slice(11, 16);

    let cardAr = "";
    if (ar && ar.us_aqi !== null && ar.us_aqi !== undefined) {
    const posicao = Math.min((ar.us_aqi / 300) * 100, 100);
    cardAr = `
      <div class="mini mini-largo">
        <span class="mini-titulo">🌫️ Qualidade do ar</span>
        <span class="mini-valor">${Math.round(ar.us_aqi)} · ${nivelAr(ar.us_aqi)}</span>
        <div class="barra barra-ar"><span class="marcador" style="left: ${posicao}%"></span></div>
        <span class="mini-sub">PM2.5: ${ar.pm2_5} µg/m³ · PM10: ${ar.pm10} µg/m³</span>
      </div>
    `;
  }
   
   cardsDetalhes.innerHTML = `
    ${cardAr}

    <div class="mini">
      <span class="mini-titulo">☀️ Índice UV</span>
      <span class="mini-valor">${Math.round(uv)}</span>
      <div class="barra"><div class="barra-preenchida" style="width: ${larguraUV}%"></div></div>
      <span class="mini-sub">${nivelUV(uv)}</span>
    </div>

    <div class="mini">
      <span class="mini-titulo">🌅 Sol</span>
      <span class="mini-valor">${nascer}</span>
      <span class="mini-sub">Pôr do sol: ${poente}</span>
    </div>

    <div class="mini">
      <span class="mini-titulo">💨 Vento</span>
      <span class="mini-valor">${direcaoVento(current.wind_direction_10m)}</span>
      <span class="mini-sub">Rajadas: ${Math.round(current.wind_gusts_10m)} km/h</span>
    </div>

    <div class="mini">
      <span class="mini-titulo">🌧️ Chuva hoje</span>
      <span class="mini-valor">${daily.precipitation_sum[0]} mm</span>
      <span class="mini-sub">Acumulado previsto</span>
    </div>
  `;
}

//Busca a qualidade do ar (se falhar devolve null e resto do app segue)
async function buscaQualidadeAr(latitude, longitude) {
    try {
        const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=us_aqi,pm2_5,pm10&timezone=auto`;
        const resposta = await fetch(url);
        if (!resposta.ok) return null;

        const dados = await resposta.json();
        return dados.current ?? null;
    } catch (erro) {
        console.error("Qualidade do ar indisponível:", erro);
        return null;
    }
}

//Classifica o indice de qualidade do ar
function nivelAr(aqi) {
    if (aqi <= 50) return "Boa";
    if (aqi <= 100) return "Moderada";
    if (aqi <= 150) return "Ruim para grupos sensíveis";
    if (aqi <= 200) return "Ruim";
    if (aqi <= 300) return "Muito ruim";
    return "Perigosa";
}

// escolhe o tema de cores conforme o tempo
function definirFundo(codigo, ehDia) {
    let tema = "nublado";

    if (codigo <= 1) tema = ehDia ? "limpo" : "noite";
    else if (codigo >= 95) tema = "tempestade";
    else if ( codigo >= 51) tema = "chuva";
    
    document.body.dataset.tema = tema;
}
// Função chamada quando o usuário clica em Buscar
async function pesquisar() {
  const nome = inputCidade.value.trim();

  if (nome === "") {
    mensagem.textContent = "Digite o nome de uma cidade.";
    return;
  }

  mensagem.textContent = "Buscando...";
  btnBuscar.disabled = true;

  try {
    const cidade = await buscarCidade(nome);

    if (cidade === null) {
      mensagem.textContent = "Cidade não encontrada.";
      cardClima.classList.add("oculto");
      previsao.innerHTML = "";
      porHora.innerHTML = "";
      cardsDetalhes.innerHTML = "";
      return;
    }

    const dados = await buscarClima(cidade.latitude, cidade.longitude);
    const ar = await buscaQualidadeAr(cidade.latitude, cidade.longitude);

    mensagem.textContent = "";
    mostrarClima(cidade, dados.current, dados.daily);
    definirFundo(dados.current.weather_code, dados.current.is_day === 1);
    mostrarPorHora(dados.hourly, dados.current.time);
    mostrarCards(dados.current, dados.daily, ar);
    mostrarPrevisao(dados.daily);
  } catch (erro) {
    console.error("ERRO:", erro);
    mensagem.textContent = "Erro: " + erro.message;
  } finally {
    btnBuscar.disabled = false;
  }
}

//Função de previsão
function mostrarPrevisao(daily) {
    previsao.innerHTML = "";

    for (let i = 0; i < daily.time.length; i++) {
        const data = new Date(daily.time[i] + "T00:00:00");
        const diaSemana = data.toLocaleDateString("pt-BR", {
            weekday: "short",
            day: "2-digit",
            month: "2-digit"
        });

    const descricao = descricaoTempo[daily.weather_code[i]] ?? "🌡️ --";

    const div = document.createElement("div");
        div.className = "dia";
        div.innerHTML = `
            <span class="dia-data">${diaSemana}</span>
            <span class="dia-desc">${descricao}</span>
            <span class="dia-temp">${Math.round(daily.temperature_2m_min[i])}° / ${Math.round(daily.temperature_2m_max[i])}°</span>
            <span class="dia-chuva">💧 ${daily.precipitation_probability_max[i]}%</span>
        `;

        previsao.appendChild(div);
    }
}

// Eventos
btnBuscar.addEventListener("click", pesquisar);
inputCidade.addEventListener("keydown", (e) => {
  if (e.key === "Enter") pesquisar();
});