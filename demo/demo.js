"use strict";

/* Shared renderer for /demo/<slug>/. Prospect copy lives in prospect.json.
   Keep this copy free of prices, stats, guarantees, and any review wording
   other than the quote loaded from that file. */

var BOOKING_URL = "https://calendar.app.google/oLzxdZLnhbWLQSXK8";
var EMAIL = "david@dkai.io";
var NICHES = {
  cleaners: "Cleaning demo",
  hvac: "HVAC demo",
  plumbers: "Plumbing demo"
};
var currentLang = "en";
var STRINGS = {
  en: {
    htmlLang: "en",
    skip: "Skip to content",
    logoLabel: "DKAI home",
    navLabel: "Main",
    navServices: "What I set up",
    navHow: "How it works",
    navFaq: "Questions",
    navBook: "Book a free chat",
    loading: "Loading this page.",
    noscript: "This page needs JavaScript to fill in the business details from prospect.json.",
    footerBlurb: "AI tools set up and looked after for small local businesses.",
    footerNav: "Footer",
    privacy: "Privacy Policy",
    terms: "Terms of Service",
    backTop: "Back to top",
    and: " and ",
    listSep: ", ",
    listLast: " and ",
    chatGreeting: "Aloha. This is a 24/7 website chat demo for {name}. Ask about {services}, or tap a question below.",
    chatFallback: "I can answer from the services and FAQs on this page. For anything else, call {phone}. This demo does not quote prices or book a real appointment.",
    chatPlaceholder: "Ask about services, area, or hours",
    chatAsk: "Ask the demo chatbot",
    chatSend: "Send",
    chatNote: "Interactive preview. Answers use only the verified services and FAQs on this page.",
    missedStatus: "Missed call preview",
    missedIdle: "Tap Preview missed-call text to see the text-back a caller would get.",
    missedReplyLabel: "Reply with what you need",
    missedReplyFallback: "What you need",
    missedReplySend: "Send preview reply",
    missedStart: "Preview missed-call text",
    missedNote: "Preview only. This page does not place a call or send a real text.",
    missedWrote: " You wrote: ",
    intakeName: "Name",
    intakePhone: "Phone",
    intakeDetails: "Details",
    intakeSubmit: "Preview this request",
    intakeNeedContact: "Add a name and phone number to preview the intake. Nothing is sent from this page.",
    intakePreviewDetails: " Preview details: ",
    errorTitle: "This demo page needs a small fix",
    errorLede: "Edit prospect.json in this folder, then reload.",
    fileProtocol: "Open this page from a local web server. From the repo root, run python3 -m http.server 8000 and visit /demo/<slug>/.",
    loadFail: "Could not load prospect.json ({status}). Check the file in this folder.",
    badJson: "prospect.json is not valid JSON.",
    loadGeneric: "Could not load this page."
  },
  es: {
    htmlLang: "es",
    skip: "Saltar al contenido",
    logoLabel: "Inicio de DKAI",
    navLabel: "Principal",
    navServices: "Qué preparo",
    navHow: "Cómo funciona",
    navFaq: "Preguntas",
    navBook: "Reservar una llamada",
    loading: "Cargando esta página.",
    noscript: "Esta página necesita JavaScript para mostrar los datos del negocio desde prospect.json.",
    footerBlurb: "Herramientas digitales preparadas y cuidadas para pequeños negocios locales.",
    footerNav: "Pie de página",
    privacy: "Política de privacidad",
    terms: "Términos del servicio",
    backTop: "Volver arriba",
    and: " y ",
    listSep: ", ",
    listLast: " y ",
    chatGreeting: "Hola. Esta es una demostración de chat web, disponible a cualquier hora, para {name}. Pregunte por {services}, o pulse una pregunta.",
    chatFallback: "Puedo responder con los servicios y las preguntas frecuentes de esta página. Para cualquier otra consulta, llame al {phone}. Esta demostración no da precios ni reserva una cita real.",
    chatPlaceholder: "Pregunte por servicios, zona u horario",
    chatAsk: "Preguntar al chat de demostración",
    chatSend: "Enviar",
    chatNote: "Vista previa interactiva. Las respuestas usan solo los servicios y las preguntas verificadas de esta página.",
    missedStatus: "Vista previa de llamada perdida",
    missedIdle: "Pulse Ver el SMS de llamada perdida para ver el mensaje que recibiría quien llama.",
    missedReplyLabel: "Responda con lo que necesita",
    missedReplyFallback: "Lo que necesita",
    missedReplySend: "Enviar respuesta de prueba",
    missedStart: "Ver el SMS de llamada perdida",
    missedNote: "Solo es una vista previa. Esta página no realiza llamadas ni envía un SMS real.",
    missedWrote: " Ha escrito: ",
    intakeName: "Nombre",
    intakePhone: "Teléfono",
    intakeDetails: "Detalles",
    intakeSubmit: "Ver esta solicitud",
    intakeNeedContact: "Indique un nombre y un teléfono para ver la solicitud. Desde esta página no se envía nada.",
    intakePreviewDetails: " Datos de la vista previa: ",
    errorTitle: "Esta página de demostración necesita un pequeño ajuste",
    errorLede: "Edite prospect.json en esta carpeta y vuelva a cargar.",
    fileProtocol: "Abra esta página desde un servidor web local. Desde la raíz del repositorio, ejecute python3 -m http.server 8000 y visite /demo/<slug>/.",
    loadFail: "No se pudo cargar prospect.json ({status}). Revise el archivo de esta carpeta.",
    badJson: "prospect.json no es un JSON válido.",
    loadGeneric: "No se pudo cargar esta página.",
    phoneLabel: "Teléfono",
    websiteLabel: "Web",
    emailLabel: "Correo",
    callNow: "Llamar ahora",
    requestQuote: "Pedir presupuesto",
    seeChat: "Probar el chat",
    disclosure: "Página preparada por David Karle (DKAI). No es la web propia del negocio.",
    servicesTitle: "Servicios",
    factsEyebrow: "Datos verificados",
    factsTitle: "En qué se basa esta página",
    factsIntro: "Solo datos del negocio preparados para esta demostración. Sin valoraciones, recuentos de reseñas ni testimonios.",
    gapEyebrow: "Hueco en la web actual",
    gapTitle: "El punto de partida de esta demostración",
    gapIntro: "Tomado de la web pública. Esta página no inventa reseñas ni valoraciones.",
    setupEyebrow: "Qué prepararía",
    setupTitle: "Una web pensada para que le contacten",
    setupIntro: "Chat a cualquier hora, solicitud de presupuesto o cita, llamada directa y petición de reseñas en Google.",
    painTitle: "La situación actual",
    painNote: "Lectura en lenguaje llano del hueco de la web. No es una reseña.",
    cardChatTitle: "Chat en la web, a cualquier hora",
    cardChatDoes: "Qué hace. ",
    cardChatDoesText: "Un chat en la web responde preguntas sobre {services} cuando el negocio no puede atender el teléfono.",
    cardChatPain: "Para esta situación. ",
    cardChatPainText: "Quien visita la web puede preguntar sin esperar a que alguien descuelgue. El chat usa solo lo que el negocio facilita. No da precios ni promete plazos.",
    cardFormTitle: "Solicitud de presupuesto o cita",
    cardFormDoes: "Qué hace. ",
    cardFormDoesText: "Un formulario recoge el trabajo, el teléfono y los detalles, también fuera de horario, y se lo pasa a {name}.",
    cardFormPain: "Para esta situación. ",
    cardFormPainText: "El visitante puede dejar lo que necesita sin depender solo de una llamada.",
    cardCallTitle: "Llamada con un toque",
    cardCallDoes: "Qué hace. ",
    cardCallDoesText: "El teléfono {phone} queda visible y se puede marcar desde el móvil.",
    cardCallPain: "Para esta situación. ",
    cardCallPainText: "Si la persona prefiere hablar, llama en un toque. El chat y el formulario cubren el resto de visitas.",
    cardReviewsTitle: "Petición de reseñas en Google",
    cardReviewsDoes: "Qué hace. ",
    cardReviewsDoesText: "Cuando termina un trabajo, se pide al cliente que deje su propia opinión en Google.",
    cardReviewsPain: "Para esta situación. ",
    cardReviewsPainText: "Esta página no muestra reseñas inventadas. El objetivo es pedir opiniones reales después de cada trabajo.",
    chatEyebrow: "Chat en la web",
    chatTitle: "Pruebe el chat de demostración",
    chatIntro: "Pregunte por los servicios y las preguntas frecuentes de {name} a cualquier hora.",
    intakeEyebrow: "Presupuesto o cita",
    reviewsEyebrow: "Reseñas en Google",
    reviewsTitle: "Pedir opiniones reales, sin textos inventados",
    reviewsBody: "Esta demostración no incluye reseñas, valoraciones ni testimonios. En una web real, después de terminar un trabajo se puede enviar al cliente un enlace para que deje su propia opinión en Google.",
    reviewsLink: "Ver la ficha de Google",
    callEyebrow: "Llamada directa",
    callTitle: "Llame a {name}",
    callIntro: "Si prefiere hablar, use el teléfono publicado del negocio.",
    bookTitle: "Reserve una llamada de 15 minutos con David.",
    bookBody: "Le explicaré el hueco de la web y lo que prepararía para {name}.",
    bookCardTitle: "Reserve una llamada de 15 minutos",
    bookCardBody: "Elija la hora que le venga bien y queda anotada en mi calendario. Sin coste y sin compromiso.",
    bookButton: "Reserve una llamada de 15 minutos",
    bookEmail: "¿Prefiere escribir? ",
    mailSubject: "Llamada de 15 minutos sobre {name}",
    sampleBanner: "Página de muestra. El negocio, el teléfono y los textos de esta página son de ejemplo.",
    metaDescription: "Lo que DKAI prepararía para {name} en {place}: chat en la web a cualquier hora, solicitud de presupuesto o cita, llamada directa y petición de reseñas en Google.",
    metaSample: "Página de muestra. ",
    titleSuffix: " | DKAI",
    titleSample: "Muestra: "
  }
};

function t(key) {
  var pack = STRINGS[currentLang] || STRINGS.en;
  if (pack[key] != null) return pack[key];
  return STRINGS.en[key] || "";
}

function fill(template, values) {
  return String(template || "").replace(/\{(\w+)\}/g, function (_, name) {
    return values[name] == null ? "" : String(values[name]);
  });
}

function applyChrome() {
  document.documentElement.lang = t("htmlLang");
  var skip = document.querySelector("a.skip");
  if (skip) skip.textContent = t("skip");
  var logo = document.querySelector("a.logo");
  if (logo) logo.setAttribute("aria-label", t("logoLabel"));
  var nav = document.querySelector("nav.nav-links");
  if (nav) {
    nav.setAttribute("aria-label", t("navLabel"));
    var links = nav.querySelectorAll("a");
    if (links[0]) links[0].textContent = t("navServices");
    if (links[1]) links[1].textContent = t("navHow");
    if (links[2]) links[2].textContent = t("navFaq");
    if (links[3]) links[3].textContent = t("navBook");
  }
  var loading = document.getElementById("demo-status");
  if (loading) loading.textContent = t("loading");
  var noscript = document.querySelector("p.noscript");
  if (noscript) noscript.textContent = t("noscript");
  var foot = document.querySelector("footer .foot > span");
  if (foot) foot.innerHTML = "&copy; 2026 DKAI. " + t("footerBlurb");
  var footNav = document.querySelector("nav.foot-links");
  if (footNav) {
    footNav.setAttribute("aria-label", t("footerNav"));
    var footLinks = footNav.querySelectorAll("a");
    if (footLinks[0]) footLinks[0].textContent = t("privacy");
    if (footLinks[1]) footLinks[1].textContent = t("terms");
    if (footLinks[2]) footLinks[2].textContent = t("backTop");
  }
}

function el(tag, attrs, children) {
  var node = document.createElement(tag);
  if (attrs) {
    Object.keys(attrs).forEach(function (key) {
      var value = attrs[key];
      if (value == null || value === false) return;
      if (key === "text") {
        node.textContent = String(value);
        return;
      }
      if (key === "class") {
        node.className = value;
        return;
      }
      node.setAttribute(key, value === true ? "" : String(value));
    });
  }
  (children || []).forEach(function (child) {
    if (child == null || child === false) return;
    node.append(child);
  });
  return node;
}

function labeled(label, text) {
  var node = el("p", { class: "point" });
  node.append(el("strong", { text: label }));
  node.append(document.createTextNode(text));
  return node;
}

function icon(paths) {
  var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  paths.forEach(function (d) {
    var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    svg.append(path);
  });
  return el("div", { class: "icon" }, [svg]);
}

function joinList(items) {
  if (items.length <= 1) return items[0] || "";
  if (items.length === 2) return items[0] + t("and") + items[1];
  return items.slice(0, -1).join(t("listSep")) + t("listLast") + items[items.length - 1];
}

function endSentence(text) {
  return /[.!?]$/.test(text) ? text : text + ".";
}

function safeHttpUrl(value) {
  try {
    var url = new URL(value);
    if (url.username || url.password) return "";
    if (url.protocol !== "https:" && url.protocol !== "http:") return "";
    return url.href;
  } catch (err) {
    return "";
  }
}

function telHref(phone) {
  var hasPlus = phone.trim().charAt(0) === "+";
  var digits = phone.replace(/\D/g, "");
  if (digits.length < 7) return "";
  if (hasPlus) return "tel:+" + digits;
  if (digits.length === 10) return "tel:+1" + digits;
  if (digits.length === 11 && digits.charAt(0) === "1") return "tel:+" + digits;
  if (digits.length === 9) return "tel:+34" + digits;
  if (digits.length === 11 && digits.indexOf("34") === 0) return "tel:+" + digits;
  return "tel:" + digits;
}

function prospectUrl() {
  var path = window.location.pathname;
  if (path.endsWith("/index.html")) path = path.slice(0, -"index.html".length);
  else if (!path.endsWith("/")) path += "/";
  return new URL(path + "prospect.json", window.location.origin);
}

function currentSlug() {
  var path = window.location.pathname;
  if (path.endsWith("/index.html")) path = path.slice(0, -"index.html".length);
  var parts = path.split("/").filter(Boolean);
  var slug = parts[parts.length - 1] || "";
  try {
    return decodeURIComponent(slug);
  } catch (err) {
    return slug;
  }
}

function reqExact(value, label, errors) {
  if (typeof value !== "string" || value.trim().length === 0) {
    errors.push(label);
    return "";
  }
  return value;
}

function validateProspect(data) {
  var errors = [];
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return { errors: ["prospect.json must be an object."] };
  }

  var lang = "en";
  if (data.lang == null || data.lang === "") {
    lang = "en";
  } else if (data.lang === "en" || data.lang === "es") {
    lang = data.lang;
  } else {
    errors.push("lang must be en, es, or omitted.");
  }

  var businessName = reqExact(data.businessName, "businessName is empty.", errors);
  var town = reqExact(data.town, "town is empty.", errors);
  var island = reqExact(data.island, "island is empty.", errors);
  var phone = reqExact(data.phone, "phone is empty.", errors);
  var pain = reqExact(data.pain, "pain is empty. Add one plain sentence about the gap this page is built around.", errors);

  var services = [];
  if (!Array.isArray(data.services) || data.services.length === 0) {
    errors.push("services must list at least one service.");
  } else {
    data.services.forEach(function (item, index) {
      if (typeof item !== "string" || item.trim().length === 0) {
        errors.push("Service " + (index + 1) + " is empty.");
      } else {
        services.push(item);
      }
    });
  }

  var proof = data.painProof;
  var quote = "";
  var attribution = "";
  var date = "";
  var sourceUrl = "";
  var sourceLabel = "";
  var liveGap = null;
  if (data.liveGap && typeof data.liveGap === "object" && !Array.isArray(data.liveGap)) {
    var gapSummary = reqExact(data.liveGap.summary, "liveGap.summary is empty.", errors);
    var gapLabel = reqExact(data.liveGap.sourceLabel, "liveGap.sourceLabel is empty.", errors);
    var gapUrl = "";
    if (typeof data.liveGap.sourceUrl !== "string" || !safeHttpUrl(data.liveGap.sourceUrl.trim())) {
      errors.push("liveGap.sourceUrl must be an http or https link to the public page.");
    } else {
      gapUrl = safeHttpUrl(data.liveGap.sourceUrl.trim());
    }
    liveGap = { summary: gapSummary, sourceUrl: gapUrl, sourceLabel: gapLabel };
  }

  if (proof && typeof proof === "object" && !Array.isArray(proof)) {
    quote = reqExact(proof.quote, "painProof.quote is empty. Paste the review exactly as it appears at the source.", errors);
    attribution = reqExact(proof.attribution, "painProof.attribution is empty. Use a first name or an initial only.", errors);
    date = reqExact(proof.date, "painProof.date is empty.", errors);
    sourceLabel = reqExact(proof.sourceLabel, "painProof.sourceLabel is empty.", errors);
    if (typeof proof.sourceUrl !== "string" || !safeHttpUrl(proof.sourceUrl.trim())) {
      errors.push("painProof.sourceUrl must be an http or https link to the public review.");
    } else {
      sourceUrl = safeHttpUrl(proof.sourceUrl.trim());
    }
  } else if (!liveGap) {
    errors.push("Add painProof with a public review, or liveGap with the website gap this page is built around.");
  }

  function optionalText(value) {
    return typeof value === "string" ? value.trim() : "";
  }

  function stringList(value, label) {
    var items = [];
    if (value == null) return items;
    if (!Array.isArray(value)) {
      errors.push(label + " must be a list of sentences.");
      return items;
    }
    value.forEach(function (item, index) {
      if (typeof item !== "string" || item.trim().length === 0) {
        errors.push(label + " item " + (index + 1) + " is empty.");
      } else {
        items.push(item);
      }
    });
    return items;
  }

  var website = "";
  if (data.website == null || data.website === "") {
    website = "";
  } else if (typeof data.website !== "string" || !safeHttpUrl(data.website.trim())) {
    errors.push("website must be an http or https link, or an empty string.");
  } else {
    website = safeHttpUrl(data.website.trim());
  }

  var faqs = [];
  if (data.faqs != null) {
    if (!Array.isArray(data.faqs) || data.faqs.length === 0) {
      errors.push("faqs must list at least one question and answer.");
    } else {
      data.faqs.forEach(function (item, index) {
        if (!item || typeof item !== "object" || Array.isArray(item)) {
          errors.push("FAQ " + (index + 1) + " must include question and answer.");
          return;
        }
        var question = reqExact(item.question, "FAQ " + (index + 1) + " question is empty.", errors);
        var answer = reqExact(item.answer, "FAQ " + (index + 1) + " answer is empty.", errors);
        var keywords = [];
        if (item.keywords != null) {
          if (!Array.isArray(item.keywords)) {
            errors.push("FAQ " + (index + 1) + " keywords must be a list.");
          } else {
            item.keywords.forEach(function (word) {
              if (typeof word === "string" && word.trim()) keywords.push(word.trim().toLowerCase());
            });
          }
        }
        faqs.push({ question: question, answer: answer, keywords: keywords });
      });
    }
  }

  var intake = null;
  if (data.intake && typeof data.intake === "object" && !Array.isArray(data.intake)) {
    var needOptions = stringList(data.intake.needOptions, "intake.needOptions");
    if (needOptions.length === 0) errors.push("intake.needOptions must list at least one choice.");
    intake = {
      heading: reqExact(data.intake.heading, "intake.heading is empty.", errors),
      intro: reqExact(data.intake.intro, "intake.intro is empty.", errors),
      needLabel: reqExact(data.intake.needLabel, "intake.needLabel is empty.", errors),
      needOptions: needOptions,
      success: reqExact(data.intake.success, "intake.success is empty.", errors)
    };
  }

  var missedCall = null;
  if (data.missedCall && typeof data.missedCall === "object" && !Array.isArray(data.missedCall)) {
    missedCall = {
      textBack: reqExact(data.missedCall.textBack, "missedCall.textBack is empty.", errors),
      followUp: reqExact(data.missedCall.followUp, "missedCall.followUp is empty.", errors)
    };
  }

  var sample = false;
  if ("sample" in data && data.sample !== undefined) {
    if (typeof data.sample !== "boolean") errors.push("sample must be true or false.");
    else sample = data.sample;
  }

  var extraPhones = stringList(data.extraPhones, "extraPhones");
  var email = optionalText(data.email);
  var googleProfile = "";
  if (data.googleProfile == null || data.googleProfile === "") {
    googleProfile = "";
  } else if (typeof data.googleProfile !== "string" || !safeHttpUrl(data.googleProfile.trim())) {
    errors.push("googleProfile must be an http or https link, or an empty string.");
  } else {
    googleProfile = safeHttpUrl(data.googleProfile.trim());
  }

  var accent = "";
  if (data.accent == null || data.accent === "") {
    accent = "";
  } else if (typeof data.accent !== "string" || !/^#[0-9A-Fa-f]{6}$/.test(data.accent.trim())) {
    errors.push("accent must be a 6-digit hex color such as #2456e6, or an empty string.");
  } else {
    accent = data.accent.trim();
  }

  var reviews = null;
  if (data.reviews && typeof data.reviews === "object" && !Array.isArray(data.reviews)) {
    reviews = {
      heading: optionalText(data.reviews.heading),
      body: optionalText(data.reviews.body)
    };
  }

  var videoUrl = "";
  if (data.videoUrl == null || data.videoUrl === "") {
    videoUrl = "";
  } else if (typeof data.videoUrl !== "string" || !safeHttpUrl(data.videoUrl.trim())) {
    errors.push("videoUrl must be an http or https link, or an empty string.");
  } else {
    videoUrl = safeHttpUrl(data.videoUrl.trim());
  }

  var niche = "";
  if (data.videoNiche == null || data.videoNiche === "") {
    niche = "";
  } else if (typeof data.videoNiche !== "string" || !Object.prototype.hasOwnProperty.call(NICHES, data.videoNiche.trim())) {
    errors.push("videoNiche must be cleaners, hvac, plumbers, or an empty string.");
  } else {
    niche = data.videoNiche.trim();
  }

  return {
    errors: errors,
    value: {
      lang: lang,
      businessName: businessName,
      town: town,
      island: island,
      phone: phone,
      extraPhones: extraPhones,
      email: email,
      googleProfile: googleProfile,
      accent: accent,
      reviews: reviews,
      services: services,
      pain: pain,
      quote: quote,
      attribution: attribution,
      date: date,
      sourceUrl: sourceUrl,
      sourceLabel: sourceLabel,
      liveGap: liveGap,
      website: website,
      owner: optionalText(data.owner),
      hours: optionalText(data.hours),
      serviceArea: optionalText(data.serviceArea),
      locations: stringList(data.locations, "locations"),
      details: stringList(data.details, "details"),
      faqs: faqs,
      intake: intake,
      missedCall: missedCall,
      sample: sample,
      videoUrl: videoUrl,
      videoNiche: niche
    }
  };
}

function videoEmbed(url) {
  var parsed = new URL(url);
  var host = parsed.hostname.replace(/^www\./, "");
  var id = "";

  if (host === "youtu.be") {
    id = parsed.pathname.split("/").filter(Boolean)[0] || "";
    if (/^[\w-]{6,}$/.test(id)) {
      return { kind: "iframe", src: "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) + youtubeStart(parsed) };
    }
  }

  if (host === "youtube.com" || host === "youtube-nocookie.com" || host === "m.youtube.com") {
    id = parsed.searchParams.get("v") || "";
    if (!id && parsed.pathname.indexOf("/embed/") === 0) id = parsed.pathname.split("/")[2] || "";
    if (!id && parsed.pathname.indexOf("/shorts/") === 0) id = parsed.pathname.split("/")[2] || "";
    if (/^[\w-]{6,}$/.test(id)) {
      return { kind: "iframe", src: "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) + youtubeStart(parsed) };
    }
  }

  if (host === "vimeo.com" || host === "player.vimeo.com") {
    var bits = parsed.pathname.split("/").filter(Boolean);
    id = bits[0] === "video" ? (bits[1] || "") : (bits[0] || "");
    if (/^\d+$/.test(id)) {
      return { kind: "iframe", src: "https://player.vimeo.com/video/" + id };
    }
  }

  if (/\.(mp4|webm|ogg)$/i.test(parsed.pathname)) {
    return { kind: "file", src: parsed.href };
  }

  return { kind: "link", src: parsed.href };
}

function youtubeStart(parsed) {
  var raw = parsed.searchParams.get("t") || parsed.searchParams.get("start") || "";
  var seconds = parseInt(raw, 10);
  if (!raw || !isFinite(seconds) || seconds < 0) return "";
  return "?start=" + seconds;
}

function setMeta(attr, key, content) {
  var node = document.head.querySelector("meta[" + attr + "='" + key + "']");
  if (!node) {
    node = document.createElement("meta");
    node.setAttribute(attr, key);
    document.head.append(node);
  }
  node.setAttribute("content", content);
}

function setCanonical(href) {
  var link = document.querySelector("link[rel='canonical']");
  if (!link) {
    link = document.createElement("link");
    link.rel = "canonical";
    document.head.append(link);
  }
  link.href = href;
}

function phoneNode(phone) {
  var href = telHref(phone);
  if (!href) return el("span", { id: "phone", text: phone });
  return el("a", { id: "phone", href: href, text: phone });
}

function matchFaq(faqs, text) {
  var haystack = String(text || "").toLowerCase();
  if (!haystack.trim()) return null;
  var best = null;
  var bestScore = 0;
  faqs.forEach(function (faq) {
    var score = 0;
    faq.keywords.forEach(function (word) {
      if (word && haystack.indexOf(word) !== -1) score += word.length > 4 ? 2 : 1;
    });
    if (haystack.indexOf(faq.question.toLowerCase()) !== -1) score += 4;
    if (score > bestScore) {
      bestScore = score;
      best = faq;
    }
  });
  return bestScore > 0 ? best : null;
}

function chatBubble(kind, text) {
  return el("p", { class: "chat-bubble chat-" + kind, text: text });
}

function buildChatDemo(prospect) {
  var log = el("div", { class: "chat-log", id: "chat-log", role: "log", "aria-live": "polite" });
  var greeting = fill(t("chatGreeting"), { name: prospect.businessName, services: joinList(prospect.services) });
  log.append(chatBubble("bot", greeting));

  function reply(text) {
    log.append(chatBubble("user", text));
    var faq = matchFaq(prospect.faqs, text);
    var answer = faq
      ? faq.answer
      : fill(t("chatFallback"), { phone: prospect.phone });
    log.append(chatBubble("bot", answer));
    log.scrollTop = log.scrollHeight;
  }

  var chips = el("div", { class: "chat-chips" });
  prospect.faqs.slice(0, 6).forEach(function (faq) {
    var chip = el("button", { class: "chip", type: "button", text: faq.question });
    chip.addEventListener("click", function () { reply(faq.question); });
    chips.append(chip);
  });

  var input = el("input", {
    id: "chat-input",
    type: "text",
    maxlength: "240",
    autocomplete: "off",
    placeholder: t("chatPlaceholder")
  });
  var form = el("form", { class: "chat-form" }, [
    el("label", { class: "sr-only", for: "chat-input", text: t("chatAsk") }),
    input,
    el("button", { class: "btn btn-primary btn-small", type: "submit", text: t("chatSend") })
  ]);
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var text = input.value.trim();
    if (!text) return;
    reply(text);
    input.value = "";
    input.focus();
  });

  return el("div", { class: "chat-demo" }, [
    el("p", { class: "demo-note", text: t("chatNote") }),
    chips,
    log,
    form
  ]);
}

function buildMissedCallDemo(prospect) {
  var phone = el("div", { class: "phone-preview" }, [
    el("p", { class: "phone-status", text: t("missedStatus") }),
    el("p", { class: "phone-from", text: prospect.businessName }),
    el("p", { class: "phone-number", text: prospect.phone }),
    el("p", { class: "sms-bubble", id: "sms-preview", text: t("missedIdle") })
  ]);
  var replyBox = el("div", { class: "sms-reply", hidden: true }, [
    el("label", { for: "sms-reply-input", text: t("missedReplyLabel") }),
    el("input", { id: "sms-reply-input", type: "text", maxlength: "180", placeholder: prospect.services[0] || t("missedReplyFallback") }),
    el("button", { class: "btn btn-soft btn-small", type: "button", id: "sms-reply-send", text: t("missedReplySend") })
  ]);
  var start = el("button", { class: "btn btn-primary", type: "button", text: t("missedStart") });
  start.addEventListener("click", function () {
    document.getElementById("sms-preview").textContent = prospect.missedCall.textBack;
    replyBox.hidden = false;
  });
  replyBox.querySelector("#sms-reply-send").addEventListener("click", function () {
    var typed = document.getElementById("sms-reply-input").value.trim();
    document.getElementById("sms-preview").textContent = typed
      ? prospect.missedCall.followUp + t("missedWrote") + typed
      : prospect.missedCall.followUp;
  });
  return el("div", { class: "missed-demo" }, [
    el("p", { class: "demo-note", text: t("missedNote") }),
    phone,
    start,
    replyBox
  ]);
}

function field(label, id, input) {
  return el("label", { class: "intake-field", for: id }, [
    el("span", { text: label }),
    input
  ]);
}

function buildIntakeDemo(prospect) {
  var name = el("input", { id: "intake-name", type: "text", maxlength: "80", autocomplete: "name" });
  var phone = el("input", { id: "intake-phone", type: "tel", maxlength: "30", autocomplete: "tel" });
  var need = el("select", { id: "intake-need" });
  prospect.intake.needOptions.forEach(function (option) {
    need.append(el("option", { value: option, text: option }));
  });
  var notes = el("textarea", { id: "intake-notes", rows: "3", maxlength: "400" });
  var result = el("p", { class: "intake-result", id: "intake-result", hidden: true });
  var form = el("form", { class: "intake-form" }, [
    field(t("intakeName"), "intake-name", name),
    field(t("intakePhone"), "intake-phone", phone),
    field(prospect.intake.needLabel, "intake-need", need),
    field(t("intakeDetails"), "intake-notes", notes),
    el("button", { class: "btn btn-primary", type: "submit", text: t("intakeSubmit") }),
    result
  ]);
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!name.value.trim() || !phone.value.trim()) {
      result.hidden = false;
      result.textContent = t("intakeNeedContact");
      return;
    }
    result.hidden = false;
    result.textContent = prospect.intake.success + t("intakePreviewDetails") + name.value.trim() + ", " + phone.value.trim() + ", " + need.value + (notes.value.trim() ? ", " + notes.value.trim() : "") + ".";
  });
  return form;
}

function showError(messages) {
  var main = document.getElementById("main");
  var list = el("ul", { class: "errors" });
  messages.forEach(function (message) {
    list.append(el("li", { text: message }));
  });
  main.replaceChildren(
    el("div", { class: "wrap error-hero" }, [
      el("h1", { text: t("errorTitle") }),
      el("p", { class: "lede", text: t("errorLede") }),
      list
    ])
  );
}

function applyAccent(accent) {
  if (!accent) return;
  document.documentElement.style.setProperty("--clay", accent);
  document.documentElement.style.setProperty("--clay-dark", accent);
}

function phoneNodes(prospect) {
  var nodes = [phoneNode(prospect.phone)];
  (prospect.extraPhones || []).forEach(function (phone, index) {
    nodes.push(document.createTextNode(" · "));
    var href = telHref(phone);
    if (href) nodes.push(el("a", { href: href, text: phone }));
    else nodes.push(el("span", { text: phone }));
  });
  return nodes;
}

function renderSpanish(prospect) {
  var name = prospect.businessName;
  var services = prospect.services;
  var servicePhrase = joinList(services);
  var place = prospect.town + ", " + prospect.island;
  var slug = currentSlug();
  var pageUrl = "https://dkai.io/demo/" + encodeURIComponent(slug) + "/";
  var description = fill(t("metaDescription"), { name: name, place: place });
  if (prospect.sample) description = t("metaSample") + description;
  var callHref = telHref(prospect.phone);

  document.title = (prospect.sample ? t("titleSample") : "") + name + t("titleSuffix");
  setMeta("name", "description", description);
  setMeta("property", "og:title", document.title);
  setMeta("property", "og:description", description);
  setMeta("property", "og:url", pageUrl);
  setCanonical(pageUrl);
  applyAccent(prospect.accent);

  var serviceItems = services.map(function (service) {
    return el("li", {}, [el("span", { class: "tick", "aria-hidden": "true" }), document.createTextNode(service)]);
  });

  var heroCtas = [];
  if (callHref) {
    heroCtas.push(el("a", { class: "btn btn-primary", id: "call-hero", href: callHref, text: t("callNow") + " · " + prospect.phone }));
  }
  if (prospect.intake) {
    heroCtas.push(el("a", { class: "btn btn-soft", href: "#intake", text: t("requestQuote") }));
  }
  if (prospect.faqs.length) {
    heroCtas.push(el("a", { class: "btn btn-soft", href: "#chat", text: t("seeChat") }));
  }

  var hero = el("div", { class: "hero" }, [
    el("div", { class: "wrap" }, [
      el("span", { class: "eyebrow", id: "place", text: place }),
      el("h1", { id: "business-name", text: name }),
      el("div", { class: "hero-grid" }, [
        el("div", {}, [
          el("p", { class: "lede", text: prospect.pain }),
          el("p", { class: "phone-line" }, [document.createTextNode(t("phoneLabel") + " ")].concat(phoneNodes(prospect))),
          prospect.website
            ? el("p", { class: "site-line" }, [
                document.createTextNode(t("websiteLabel") + " "),
                el("a", { href: prospect.website, target: "_blank", rel: "noopener noreferrer", text: prospect.website.replace(/^https?:\/\//, "").replace(/\/$/, "") })
              ])
            : null,
          prospect.email
            ? el("p", { class: "site-line" }, [
                document.createTextNode(t("emailLabel") + " "),
                el("a", { href: "mailto:" + prospect.email, text: prospect.email })
              ])
            : null,
          prospect.owner ? el("p", { class: "fact-line", text: prospect.owner }) : null,
          prospect.serviceArea ? el("p", { class: "fact-line", text: prospect.serviceArea }) : null,
          prospect.hours ? el("p", { class: "fact-line", text: prospect.hours }) : null,
          prospect.locations.length ? el("p", { class: "fact-line", text: prospect.locations.join(" · ") }) : null,
          el("p", { class: "disclosure", text: t("disclosure") }),
          el("div", { class: "cta-row" }, heroCtas)
        ]),
        el("div", { class: "day" }, [
          el("p", { class: "day-title", id: "services-title", text: t("servicesTitle") }),
          el("ul", { id: "services", "aria-labelledby": "services-title" }, serviceItems)
        ])
      ])
    ])
  ]);

  var factItems = [];
  prospect.locations.forEach(function (location) { factItems.push(location); });
  prospect.details.forEach(function (detail) { factItems.push(detail); });
  var factsBlock = factItems.length ? el("div", { class: "block", id: "facts" }, [
    el("div", { class: "section-head" }, [
      el("span", { class: "eyebrow", text: t("factsEyebrow") }),
      el("h2", { text: t("factsTitle") }),
      el("p", { text: t("factsIntro") })
    ]),
    el("ul", { class: "fact-list" }, factItems.map(function (item) {
      return el("li", { text: item });
    }))
  ]) : null;

  var gapCard = prospect.liveGap ? el("figure", { class: "quote-card gap-card" }, [
    el("blockquote", {}, [
      el("p", { class: "quote", id: "gap-text", text: prospect.liveGap.summary })
    ]),
    el("figcaption", {}, [
      el("p", { class: "source" }, [
        el("a", {
          id: "gap-link",
          href: prospect.liveGap.sourceUrl,
          target: "_blank",
          rel: "nofollow noopener noreferrer",
          text: prospect.liveGap.sourceLabel
        })
      ])
    ])
  ]) : null;

  var proofBlock = gapCard ? el("div", { class: "block", id: "gap" }, [
    el("div", { class: "section-head" }, [
      el("span", { class: "eyebrow", text: t("gapEyebrow") }),
      el("h2", { text: t("gapTitle") }),
      el("p", { text: t("gapIntro") })
    ]),
    gapCard
  ]) : null;

  var cards = el("div", { class: "cards cards-4" }, [
    el("article", { class: "card" }, [
      icon(["M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z", "M9 11h6M9 14h4"]),
      el("h3", { text: t("cardChatTitle") }),
      labeled(t("cardChatDoes"), fill(t("cardChatDoesText"), { services: servicePhrase })),
      labeled(t("cardChatPain"), t("cardChatPainText"))
    ]),
    el("article", { class: "card" }, [
      icon(["M4 6h16v12H4z", "M8 10h8M8 14h5"]),
      el("h3", { text: t("cardFormTitle") }),
      labeled(t("cardFormDoes"), fill(t("cardFormDoesText"), { name: name })),
      labeled(t("cardFormPain"), t("cardFormPainText"))
    ]),
    el("article", { class: "card" }, [
      icon(["M6.5 3.5h3l1.5 4-2 1.5a12 12 0 0 0 6 6l1.5-2 4 1.5v3A2 2 0 0 1 18.5 19 15 15 0 0 1 5 5.5a2 2 0 0 1 1.5-2z"]),
      el("h3", { text: t("cardCallTitle") }),
      labeled(t("cardCallDoes"), fill(t("cardCallDoesText"), { phone: prospect.phone })),
      labeled(t("cardCallPain"), t("cardCallPainText"))
    ]),
    el("article", { class: "card" }, [
      icon(["M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.5 9.7l5.9-.9z"]),
      el("h3", { text: t("cardReviewsTitle") }),
      labeled(t("cardReviewsDoes"), t("cardReviewsDoesText")),
      labeled(t("cardReviewsPain"), t("cardReviewsPainText"))
    ])
  ]);

  var demoBlocks = [];
  if (prospect.faqs.length) {
    demoBlocks.push(el("div", { class: "block", id: "chat" }, [
      el("div", { class: "section-head" }, [
        el("span", { class: "eyebrow", text: t("chatEyebrow") }),
        el("h2", { text: t("chatTitle") }),
        el("p", { text: fill(t("chatIntro"), { name: name }) })
      ]),
      buildChatDemo(prospect)
    ]));
  }
  if (prospect.intake) {
    demoBlocks.push(el("div", { class: "block", id: "intake" }, [
      el("div", { class: "section-head" }, [
        el("span", { class: "eyebrow", text: t("intakeEyebrow") }),
        el("h2", { text: prospect.intake.heading }),
        el("p", { text: prospect.intake.intro })
      ]),
      buildIntakeDemo(prospect)
    ]));
  }

  var reviewsHeading = (prospect.reviews && prospect.reviews.heading) || t("reviewsTitle");
  var reviewsBody = (prospect.reviews && prospect.reviews.body) || t("reviewsBody");
  var reviewsBlock = el("div", { class: "block", id: "reviews" }, [
    el("div", { class: "section-head" }, [
      el("span", { class: "eyebrow", text: t("reviewsEyebrow") }),
      el("h2", { text: reviewsHeading }),
      el("p", { text: reviewsBody })
    ]),
    prospect.googleProfile
      ? el("p", { class: "reviews-link" }, [
          el("a", {
            class: "btn btn-soft",
            href: prospect.googleProfile,
            target: "_blank",
            rel: "nofollow noopener noreferrer",
            text: t("reviewsLink")
          })
        ])
      : null
  ]);

  var callBlock = el("div", { class: "block", id: "call" }, [
    el("div", { class: "section-head" }, [
      el("span", { class: "eyebrow", text: t("callEyebrow") }),
      el("h2", { text: fill(t("callTitle"), { name: name }) }),
      el("p", { text: t("callIntro") })
    ]),
    el("div", { class: "cta-row" }, [
      callHref ? el("a", { class: "btn btn-primary", id: "call-main", href: callHref, text: t("callNow") + " · " + prospect.phone }) : el("p", { text: prospect.phone })
    ].concat((prospect.extraPhones || []).map(function (phone) {
      var href = telHref(phone);
      return href
        ? el("a", { class: "btn btn-soft", href: href, text: t("callNow") + " · " + phone })
        : el("span", { text: phone });
    })))
  ]);

  var sheetChildren = [factsBlock, proofBlock, el("div", { class: "block", id: "setup" }, [
    el("div", { class: "section-head" }, [
      el("span", { class: "eyebrow", text: t("setupEyebrow") }),
      el("h2", { text: t("setupTitle") }),
      el("p", { text: t("setupIntro") })
    ]),
    el("div", { class: "pain-callout" }, [
      el("h3", { text: t("painTitle") }),
      el("p", { class: "pain-note", text: t("painNote") }),
      el("p", { class: "pain-text", id: "pain-text", text: prospect.pain })
    ]),
    cards
  ])].concat(demoBlocks, [callBlock, reviewsBlock]);

  var sheet = el("div", { class: "sheet" }, [
    el("div", { class: "wrap" }, sheetChildren)
  ]);

  var mailto = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(fill(t("mailSubject"), { name: name }));
  var contact = el("section", { id: "contact" }, [
    el("div", { class: "wrap" }, [
      el("div", { class: "cta-box" }, [
        el("div", {}, [
          el("h2", { text: t("bookTitle") }),
          el("p", { class: "big", text: fill(t("bookBody"), { name: name }) })
        ]),
        el("div", { class: "contact-card" }, [
          el("h3", { text: t("bookCardTitle") }),
          el("p", { text: t("bookCardBody") }),
          el("a", { class: "btn", id: "book", href: BOOKING_URL, target: "_blank", rel: "noopener", text: t("bookButton") }),
          el("p", { class: "alt" }, [
            document.createTextNode(t("bookEmail")),
            el("a", { href: mailto, text: EMAIL })
          ])
        ])
      ])
    ])
  ]);

  var nodes = [];
  if (prospect.sample) {
    nodes.push(el("div", { class: "sample-banner", id: "sample-banner" }, [
      el("div", { class: "wrap" }, [
        el("p", { text: t("sampleBanner") })
      ])
    ]));
  }
  nodes.push(hero, sheet, contact);
  if (callHref) {
    nodes.push(el("a", { class: "call-bar", href: callHref, text: t("callNow") + " · " + prospect.phone }));
  }
  document.body.classList.add("lang-es");
  document.getElementById("main").replaceChildren.apply(document.getElementById("main"), nodes);
}

function render(prospect) {
  currentLang = prospect.lang === "es" ? "es" : "en";
  applyChrome();
  if (currentLang === "es") {
    renderSpanish(prospect);
    return;
  }
  var name = prospect.businessName;
  var services = prospect.services;
  var servicePhrase = joinList(services);
  var place = prospect.town + ", " + prospect.island;
  var slug = currentSlug();
  var pageUrl = "https://dkai.io/demo/" + encodeURIComponent(slug) + "/";
  var description = prospect.liveGap
    ? "What DKAI would set up for " + name + " in " + place + ": missed-call text-back, a 24/7 chatbot, and instant quote intake."
    : "What DKAI would set up for " + name + " in " + place + ": missed-call text-back, a 24/7 chatbot, and review requests.";
  if (prospect.sample) description = "Sample page only. " + description;

  document.title = (prospect.sample ? "Sample: " : "") + name + " | DKAI";
  setMeta("name", "description", description);
  setMeta("property", "og:title", document.title);
  setMeta("property", "og:description", description);
  setMeta("property", "og:url", pageUrl);
  setCanonical(pageUrl);

  var serviceItems = services.map(function (service) {
    return el("li", {}, [el("span", { class: "tick", "aria-hidden": "true" }), document.createTextNode(service)]);
  });

  var hero = el("div", { class: "hero" }, [
    el("div", { class: "wrap" }, [
      el("span", { class: "eyebrow", id: "place", text: place }),
      el("h1", { id: "business-name", text: name }),
      el("div", { class: "hero-grid" }, [
        el("div", {}, [
          el("p", { class: "lede", text: prospect.liveGap
            ? "Here is what I would set up: missed-call text-back, a 24/7 chatbot, and instant quote intake."
            : "Here is what I would set up: missed-call text-back, a 24/7 chatbot, and review requests." }),
          el("p", { class: "phone-line" }, [document.createTextNode("Phone "), phoneNode(prospect.phone)]),
          prospect.website
            ? el("p", { class: "site-line" }, [
                document.createTextNode("Website "),
                el("a", { href: prospect.website, target: "_blank", rel: "noopener noreferrer", text: prospect.website.replace(/^https?:\/\//, "").replace(/\/$/, "") })
              ])
            : null,
          prospect.owner ? el("p", { class: "fact-line", text: prospect.owner }) : null,
          prospect.serviceArea ? el("p", { class: "fact-line", text: prospect.serviceArea }) : null,
          prospect.hours ? el("p", { class: "fact-line", text: prospect.hours }) : null,
          el("p", { class: "disclosure", text: "Prepared by David Karle (DKAI). This is not the business's own website." }),
          el("div", { class: "cta-row" }, [
            el("a", { class: "btn btn-primary", id: "book-hero", href: BOOKING_URL, target: "_blank", rel: "noopener", text: "Book a 15-minute call" }),
            el("a", { class: "btn btn-soft", href: prospect.quote ? "#review" : "#gap", text: prospect.quote ? "See the review" : "See the website gap" })
          ])
        ]),
        el("div", { class: "day" }, [
          el("p", { class: "day-title", id: "services-title", text: "Services" }),
          el("ul", { id: "services", "aria-labelledby": "services-title" }, serviceItems)
        ])
      ])
    ])
  ]);

  var quoteFigure = prospect.quote ? el("figure", { class: "quote-card" }, [
    el("blockquote", {}, [
      el("p", { class: "quote", id: "quote-text", text: prospect.quote })
    ]),
    el("figcaption", {}, [
      el("p", { class: "byline" }, [
        el("span", { class: "sr-only", text: "Attribution" }),
        el("span", { id: "byline-text", text: prospect.attribution + ", " + prospect.date })
      ]),
      el("p", { class: "source" }, [
        el("a", {
          id: "source-link",
          href: prospect.sourceUrl,
          target: "_blank",
          rel: "nofollow noopener noreferrer",
          text: prospect.sourceLabel
        })
      ]),
      prospect.sample
        ? el("p", { class: "sample-note", id: "sample-note", text: "Sample placeholder. This is not a real review, and the name above is not a real customer." })
        : null
    ])
  ]) : null;

  var gapCard = prospect.liveGap ? el("figure", { class: "quote-card gap-card" }, [
    el("blockquote", {}, [
      el("p", { class: "quote", id: "gap-text", text: prospect.liveGap.summary })
    ]),
    el("figcaption", {}, [
      el("p", { class: "source" }, [
        el("a", {
          id: "gap-link",
          href: prospect.liveGap.sourceUrl,
          target: "_blank",
          rel: "nofollow noopener noreferrer",
          text: prospect.liveGap.sourceLabel
        })
      ])
    ])
  ]) : null;

  var factItems = [];
  prospect.locations.forEach(function (location) { factItems.push(location); });
  prospect.details.forEach(function (detail) { factItems.push(detail); });
  var factsBlock = factItems.length ? el("div", { class: "block", id: "facts" }, [
    el("div", { class: "section-head" }, [
      el("span", { class: "eyebrow", text: "Verified details" }),
      el("h2", { text: "What this page is grounded in" }),
      el("p", { text: "Only the business facts prepared for this demo. No ratings, review counts, or testimonials." })
    ]),
    el("ul", { class: "fact-list" }, factItems.map(function (item) {
      return el("li", { text: item });
    }))
  ]) : null;

  var cards = el("div", { class: "cards" }, [
    el("article", { class: "card" }, [
      icon([
        "M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z",
        "M9 11h6M9 14h4"
      ]),
      el("h3", { text: "Missed-call text-back" }),
      labeled("What it does. ", "When a call to " + name + " is not answered, the caller gets a text and can reply with what they need."),
      labeled("How this fixes that pain. ", "For that pain, a text goes out when a call is missed, and the caller can say what they need without you picking up.")
    ]),
    el("article", { class: "card" }, [
      icon([
        "M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z",
        "M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"
      ]),
      el("h3", { text: "24/7 chatbot" }),
      labeled("What it does. ", "A chatbot for questions at any hour. It is trained on the services listed here (" + servicePhrase + "), on " + place + ", and on the FAQs you provide."),
      labeled("How this fixes that pain. ", "For that pain, people can ask about " + servicePhrase + " around " + prospect.town + " when you are not free to answer. It uses what you provide. It does not quote prices or make promises for you.")
    ]),
    prospect.intake
      ? el("article", { class: "card" }, [
          icon(["M4 6h16v12H4z", "M8 10h8M8 14h5"]),
          el("h3", { text: "Instant quote intake" }),
          labeled("What it does. ", "A website form takes the job details right away, including after hours, and hands the request to " + name + "."),
          labeled("How this fixes that pain. ", "For that pain, a visitor can send what they need without waiting for a callback window.")
        ])
      : el("article", { class: "card" }, [
          icon(["M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.5 9.7l5.9-.9z"]),
          el("h3", { text: "Review requests" }),
          labeled("What it does. ", "After a job is finished, the customer is asked to leave a Google review."),
          labeled("How this fixes that pain. ", "For that pain, the quote above stays word for word. After a finished job, other customers are asked to leave a Google review of their own.")
        ])
  ]);

  var video = null;
  if (prospect.videoUrl) {
    var embed = videoEmbed(prospect.videoUrl);
    var player;
    if (embed.kind === "iframe") {
      player = el("div", { class: "video-frame" }, [
        el("iframe", {
          src: embed.src,
          title: "Demo video",
          loading: "lazy",
          allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
          allowfullscreen: true,
          referrerpolicy: "strict-origin-when-cross-origin"
        })
      ]);
    } else if (embed.kind === "file") {
      player = el("div", { class: "video-frame" }, [
        el("video", { src: embed.src, controls: true, playsinline: true, title: "Demo video" })
      ]);
    } else {
      player = el("p", { class: "video-link" }, [
        el("a", { class: "btn btn-soft", href: embed.src, target: "_blank", rel: "noopener noreferrer", text: "Watch the demo video" })
      ]);
    }
    video = el("div", { class: "block", id: "video" }, [
      el("div", { class: "section-head" }, [
        el("span", { class: "eyebrow", text: prospect.videoNiche ? NICHES[prospect.videoNiche] : "Demo video" }),
        el("h2", { text: "Demo video" }),
        prospect.videoNiche
          ? el("p", { id: "video-caption", text: NICHES[prospect.videoNiche] + " for this kind of business." })
          : el("p", { id: "video-caption", text: "A short demo video for this page." })
      ]),
      player
    ]);
  }

  var proofBlock = quoteFigure
    ? el("div", { class: "block", id: "review" }, [
        el("div", { class: "section-head" }, [
          el("span", { class: "eyebrow", text: "One public review" }),
          el("h2", { text: "The review, word for word" }),
          el("p", { text: "Printed exactly as provided. This is not a summary." })
        ]),
        quoteFigure
      ])
    : el("div", { class: "block", id: "gap" }, [
        el("div", { class: "section-head" }, [
          el("span", { class: "eyebrow", text: "Live website gap" }),
          el("h2", { text: "The gap this demo is built around" }),
          el("p", { text: "Taken from the public website. This page does not invent reviews or ratings." })
        ]),
        gapCard
      ]);

  var demoBlocks = [];
  if (prospect.faqs.length) {
    demoBlocks.push(el("div", { class: "block", id: "chat" }, [
      el("div", { class: "section-head" }, [
        el("span", { class: "eyebrow", text: "24/7 website chat" }),
        el("h2", { text: "Try the chatbot demo" }),
        el("p", { text: "Ask about " + name + " services and FAQs at any hour." })
      ]),
      buildChatDemo(prospect)
    ]));
  }
  if (prospect.missedCall) {
    demoBlocks.push(el("div", { class: "block", id: "missed-call" }, [
      el("div", { class: "section-head" }, [
        el("span", { class: "eyebrow", text: "Missed-call text-back" }),
        el("h2", { text: "Preview the text a caller would get" }),
        el("p", { text: "When a call to " + name + " is not answered, the caller can reply with what they need." })
      ]),
      buildMissedCallDemo(prospect)
    ]));
  }
  if (prospect.intake) {
    demoBlocks.push(el("div", { class: "block", id: "intake" }, [
      el("div", { class: "section-head" }, [
        el("span", { class: "eyebrow", text: "Instant intake" }),
        el("h2", { text: prospect.intake.heading }),
        el("p", { text: prospect.intake.intro })
      ]),
      buildIntakeDemo(prospect)
    ]));
  }

  var sheetChildren = [factsBlock, proofBlock, el("div", { class: "block", id: "setup" }, [
    el("div", { class: "section-head" }, [
      el("span", { class: "eyebrow", text: "What I would set up" }),
      el("h2", { text: "Three things I would set up" }),
      el("p", { text: "Built around the pain below." })
    ]),
    el("div", { class: "pain-callout" }, [
      el("h3", { text: "The pain" }),
      el("p", { class: "pain-note", text: prospect.quote
        ? "A plain-words read of the review above. Not the review itself."
        : "A plain-words read of the website gap above." }),
      el("p", { class: "pain-text", id: "pain-text", text: prospect.pain })
    ]),
    cards
  ])].concat(demoBlocks, [video]);

  var sheet = el("div", { class: "sheet" }, [
    el("div", { class: "wrap" }, sheetChildren)
  ]);

  var mailto = "mailto:" + EMAIL + "?subject=" + encodeURIComponent("15-minute call about " + name);
  var contact = el("section", { id: "contact" }, [
    el("div", { class: "wrap" }, [
      el("div", { class: "cta-box" }, [
        el("div", {}, [
          el("h2", { text: "Book a 15-minute call with David." }),
          el("p", { class: "big", text: prospect.quote
            ? "I will walk through the review and the three things I would set up for " + endSentence(name)
            : "I will walk through the website gap and the three things I would set up for " + endSentence(name) })
        ]),
        el("div", { class: "contact-card" }, [
          el("h3", { text: "Book a 15-minute call" }),
          el("p", { text: "Pick a time that suits you and it goes straight onto my calendar. No cost, no obligation." }),
          el("a", { class: "btn", id: "book", href: BOOKING_URL, target: "_blank", rel: "noopener", text: "Book a 15-minute call" }),
          el("p", { class: "alt" }, [
            document.createTextNode("Rather write? "),
            el("a", { href: mailto, text: EMAIL })
          ])
        ])
      ])
    ])
  ]);

  var nodes = [];
  if (prospect.sample) {
    nodes.push(el("div", { class: "sample-banner", id: "sample-banner" }, [
      el("div", { class: "wrap" }, [
        el("p", { text: "Sample page only. The business, phone number, and review on this page are placeholders. This is not a real customer." })
      ])
    ]));
  }
  nodes.push(hero, sheet, contact);
  document.getElementById("main").replaceChildren.apply(document.getElementById("main"), nodes);
}

function init() {
  if (document.documentElement.lang === "es") currentLang = "es";
  applyChrome();
  if (window.location.protocol === "file:") {
    showError([t("fileProtocol")]);
    return;
  }
  fetch(prospectUrl(), { cache: "no-store", headers: { Accept: "application/json" } })
    .then(function (response) {
      if (!response.ok) throw new Error(fill(t("loadFail"), { status: String(response.status) }));
      return response.text();
    })
    .then(function (raw) {
      var data;
      try {
        data = JSON.parse(raw);
      } catch (err) {
        throw new Error(t("badJson"));
      }
      if (data && data.lang === "es") {
        currentLang = "es";
        applyChrome();
      }
      var result = validateProspect(data);
      if (result.errors.length) {
        showError(result.errors);
        return;
      }
      render(result.value);
    })
    .catch(function (err) {
      showError([err && err.message ? err.message : t("loadGeneric")]);
    });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
