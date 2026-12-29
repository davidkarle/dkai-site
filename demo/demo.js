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

var CHAT_TOPICS = {
  services: "Services",
  area: "Service area",
  hours: "Hours",
  quote: "Get a quote",
  phone: "Phone number",
  emergency: "Emergency help",
  pricing: "Pricing"
};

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
  if (items.length === 2) return items[0] + " and " + items[1];
  return items.slice(0, -1).join(", ") + " and " + items[items.length - 1];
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

  var siteChat = null;
  if (data.siteChat === true) {
    siteChat = {};
  } else if (data.siteChat && typeof data.siteChat === "object" && !Array.isArray(data.siteChat)) {
    var sc = data.siteChat;
    siteChat = {};
    ["greeting", "emergency", "booking", "pricing", "email", "address", "contactNote"].forEach(function (key) {
      if (sc[key] == null || sc[key] === "") return;
      if (typeof sc[key] !== "string") errors.push("siteChat." + key + " must be text.");
      else siteChat[key] = sc[key].trim();
    });
    if (sc.accent != null && sc.accent !== "") {
      if (typeof sc.accent !== "string" || !/^#[0-9a-fA-F]{6}$/.test(sc.accent.trim())) errors.push("siteChat.accent must be a hex color like #2456e6.");
      else siteChat.accent = sc.accent.trim();
    }
    if (sc.chips != null) {
      if (!Array.isArray(sc.chips) || sc.chips.some(function (c) { return !Object.prototype.hasOwnProperty.call(CHAT_TOPICS, c); })) {
        errors.push("siteChat.chips must list topics from: " + Object.keys(CHAT_TOPICS).join(", ") + ".");
      } else {
        siteChat.chips = sc.chips.slice();
      }
    }
  } else if (data.siteChat != null && data.siteChat !== false) {
    errors.push("siteChat must be true, false, or an object.");
  }

  var sample = false;
  if ("sample" in data && data.sample !== undefined) {
    if (typeof data.sample !== "boolean") errors.push("sample must be true or false.");
    else sample = data.sample;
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
      businessName: businessName,
      town: town,
      island: island,
      phone: phone,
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
      siteChat: siteChat,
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
  var greeting = "Aloha. This is a 24/7 website chat demo for " + prospect.businessName + ". Ask about " + joinList(prospect.services) + ", or tap a question below.";
  log.append(chatBubble("bot", greeting));

  function reply(text) {
    log.append(chatBubble("user", text));
    var faq = matchFaq(prospect.faqs, text);
    var answer = faq
      ? faq.answer
      : "I can answer from the services and FAQs on this page. For anything else, call " + prospect.phone + ". This demo does not quote prices or book a real appointment.";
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
    placeholder: "Ask about services, area, or hours"
  });
  var form = el("form", { class: "chat-form" }, [
    el("label", { class: "sr-only", for: "chat-input", text: "Ask the demo chatbot" }),
    input,
    el("button", { class: "btn btn-primary btn-small", type: "submit", text: "Send" })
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
    el("p", { class: "demo-note", text: "Interactive preview. Answers use only the verified services and FAQs on this page." }),
    chips,
    log,
    form
  ]);
}

function buildMissedCallDemo(prospect) {
  var phone = el("div", { class: "phone-preview" }, [
    el("p", { class: "phone-status", text: "Missed call preview" }),
    el("p", { class: "phone-from", text: prospect.businessName }),
    el("p", { class: "phone-number", text: prospect.phone }),
    el("p", { class: "sms-bubble", id: "sms-preview", text: "Tap Preview missed-call text to see the text-back a caller would get." })
  ]);
  var replyBox = el("div", { class: "sms-reply", hidden: true }, [
    el("label", { for: "sms-reply-input", text: "Reply with what you need" }),
    el("input", { id: "sms-reply-input", type: "text", maxlength: "180", placeholder: prospect.services[0] || "What you need" }),
    el("button", { class: "btn btn-soft btn-small", type: "button", id: "sms-reply-send", text: "Send preview reply" })
  ]);
  var start = el("button", { class: "btn btn-primary", type: "button", text: "Preview missed-call text" });
  start.addEventListener("click", function () {
    document.getElementById("sms-preview").textContent = prospect.missedCall.textBack;
    replyBox.hidden = false;
  });
  replyBox.querySelector("#sms-reply-send").addEventListener("click", function () {
    var typed = document.getElementById("sms-reply-input").value.trim();
    document.getElementById("sms-preview").textContent = typed
      ? prospect.missedCall.followUp + " You wrote: " + typed
      : prospect.missedCall.followUp;
  });
  return el("div", { class: "missed-demo" }, [
    el("p", { class: "demo-note", text: "Preview only. This page does not place a call or send a real text." }),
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
    field("Name", "intake-name", name),
    field("Phone", "intake-phone", phone),
    field(prospect.intake.needLabel, "intake-need", need),
    field("Details", "intake-notes", notes),
    el("button", { class: "btn btn-primary", type: "submit", text: "Preview this request" }),
    result
  ]);
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!name.value.trim() || !phone.value.trim()) {
      result.hidden = false;
      result.textContent = "Add a name and phone number to preview the intake. Nothing is sent from this page.";
      return;
    }
    result.hidden = false;
    result.textContent = prospect.intake.success + " Preview details: " + name.value.trim() + ", " + phone.value.trim() + ", " + need.value + (notes.value.trim() ? ", " + notes.value.trim() : "") + ".";
  });
  return form;
}

/* Built-in business chat. Opt in with "siteChat" in prospect.json.
   Runs only in the browser. No requests, no storage, no external AI.
   Every answer is built from fields in this prospect's own prospect.json. */

var CHAT_KEYWORDS = {
  callback: [" call me", " call back", " callback", " have someone call", " give me a call", " contact me", " text me", " get back to me", " reach out to me", " leave my number", " leave a message"],
  emergency: [" emergenc", " urgent", " after hours", " after-hours", " afterhours", " 24/7", " 24 7", " 24 hour", " 24hr", " asap", " right now", " tonight", " overnight", " middle of the night"],
  quote: [" quote", " estimate", " book", " booking", " schedule", " appointment", " sign up", " get started", " come out", " site visit", " consultation", " request service", " proposal", " bid"],
  pricing: [" price", " prices", " pricing", " cost", " costs", " how much", " rate ", " rates", " charge", " fee ", " fees", " cheap", " afford", " expensive", " budget", " discount"],
  hours: [" hours", " open ", " opens", " opening", " close ", " closes", " closed", " closing", " what time", " when are you", " when do you", " weekend", " saturday", " sunday", " monday", " friday", " holiday"],
  area: [" area", " areas", " where ", " serve", " serving", " located", " location", " neighborhood", " neighbourhood", " town", " island", " oahu", " honolulu", " kailua", " kaneohe", " kapolei", " waipahu", " aiea", " mililani", " pearl city", " ewa", " hawaii kai", " near ", " travel", " address", " office", " drive to", " come to"],
  phone: [" phone", " number", " call ", " calling", " text ", " email", " e-mail", " contact", " reach", " talk to", " speak to", " website"],
  services: [" service", " services", " offer", " what do you do", " what can you", " repair", " install", " maintenance", " clean", " tune", " replace", " fix", " commercial", " residential", " specialize"]
};
var CHAT_PRIORITY = ["callback", "emergency", "quote", "pricing", "hours", "area", "phone", "services"];
var CHAT_STOP_WORDS = ["units", "unit", "types", "sizes", "existing", "systems", "homes", "service", "services", "repair", "repairs", "cleaning", "maintenance", "installation", "install", "pool", "pools", "systems", "system", "with", "that", "from", "your", "their", "and", "the", "for"];

function chatName(name) {
  return /[.!?]$/.test(name) ? name : name + ".";
}

function chatNormalize(text) {
  return " " + String(text || "").toLowerCase().replace(/[^a-z0-9'\/\- ]+/g, " ").replace(/\s+/g, " ").trim() + " ";
}

function chatFaqMatch(faqs, text) {
  var haystack = String(text || "").toLowerCase();
  var best = null;
  var bestScore = 0;
  faqs.forEach(function (faq) {
    var score = 0;
    faq.keywords.forEach(function (word) {
      if (word && haystack.indexOf(word) !== -1) score += word.length > 4 ? 2 : 1;
    });
    if (haystack.indexOf(faq.question.toLowerCase()) !== -1) score += 6;
    if (score > bestScore) {
      bestScore = score;
      best = faq;
    }
  });
  return { faq: best, score: bestScore };
}

function chatServiceHit(services, t) {
  var hit = "";
  services.forEach(function (service) {
    if (hit) return;
    var words = service.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").split(" ");
    words.forEach(function (word) {
      if (hit || word.length < 4 || CHAT_STOP_WORDS.indexOf(word) !== -1) return;
      if (t.indexOf(" " + word) !== -1) hit = service;
    });
  });
  return hit;
}

var CHAT_FILLER = ["what", "which", "does", "have", "your", "with", "that", "this", "there", "about", "from", "they", "them", "will", "would", "could", "should", "please", "help", "need", "want", "like", "know", "tell", "more", "work", "works", "working", "offer", "offers", "anyone", "anything", "something", "also", "much", "many", "here", "when", "where", "into", "just", "only", "other", "some", "list", "kind", "kinds", "type", "types", "do", "you", "can"];

/* True when the question names a thing that appears nowhere in this prospect's own facts. */
function chatHasUnknownTerm(prospect, t) {
  var vocab = [];
  var source = [prospect.businessName, prospect.services.join(" "), prospect.details.join(" "), prospect.serviceArea, prospect.locations.join(" ")].join(" ").toLowerCase();
  source.replace(/[^a-z0-9 ]+/g, " ").split(" ").forEach(function (word) { if (word.length >= 4) vocab.push(word); });
  Object.keys(CHAT_KEYWORDS).forEach(function (id) {
    CHAT_KEYWORDS[id].forEach(function (phrase) {
      phrase.replace(/[^a-z0-9 ]+/g, " ").split(" ").forEach(function (word) { if (word.length >= 4) vocab.push(word); });
    });
  });
  var unknown = false;
  t.replace(/[^a-z0-9 ]+/g, " ").split(" ").forEach(function (word) {
    if (word.length < 4 || CHAT_FILLER.indexOf(word) !== -1) return;
    var known = vocab.some(function (v) { return v.indexOf(word) === 0 || word.indexOf(v) === 0; });
    if (!known) unknown = true;
  });
  return unknown;
}

function chatIntent(prospect, text) {
  var t = chatNormalize(text);
  var trimmed = t.trim();
  if (/^(thanks|thank you|thx|mahalo|ty)\b/.test(trimmed) || / (thank you|thanks|mahalo) $/.test(t)) return { id: "thanks" };
  if (/^(hi|hello|hey|aloha|howzit|yo|good morning|good afternoon|good evening)( there| again)?$/.test(trimmed)) return { id: "greeting" };
  if (/^(bye|goodbye|see you|see ya|later|a hui hou|that is all|that's all|no thanks)\b/.test(trimmed)) return { id: "bye" };

  var faqResult = chatFaqMatch(prospect.faqs, text);
  if (faqResult.score >= 4) return { id: "faq", faq: faqResult.faq };

  var best = "";
  var bestScore = 0;
  CHAT_PRIORITY.forEach(function (id) {
    var score = 0;
    CHAT_KEYWORDS[id].forEach(function (word) {
      if (t.indexOf(word) !== -1) score += 1;
    });
    if (score > bestScore) {
      bestScore = score;
      best = id;
    }
  });
  var serviceHit = chatServiceHit(prospect.services, t);
  if (best === "services" && !serviceHit && chatHasUnknownTerm(prospect, t)) return { id: "unknown" };
  if (best) return { id: best, serviceHit: serviceHit };
  if (faqResult.score > 0) return { id: "faq", faq: faqResult.faq };
  if (serviceHit) return { id: "services", serviceHit: serviceHit };
  return { id: "unknown" };
}

function chatInitials(name) {
  var words = name.replace(/&/g, " ").split(/\s+/).filter(function (w) {
    return w && ["the", "of", "and", "llc", "inc", "inc."].indexOf(w.toLowerCase()) === -1;
  });
  var letters = words.slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join("");
  return letters || name.charAt(0).toUpperCase();
}

/* Turns plain text into nodes, making the phone number and email tap-to-use links. */
function chatRich(text, prospect) {
  var tokens = [];
  var phoneHref = telHref(prospect.phone);
  if (phoneHref) tokens.push({ value: prospect.phone, href: phoneHref });
  if (prospect.siteChat && prospect.siteChat.email) tokens.push({ value: prospect.siteChat.email, href: "mailto:" + prospect.siteChat.email });
  var nodes = [text];
  tokens.forEach(function (token) {
    var next = [];
    nodes.forEach(function (part) {
      if (typeof part !== "string") {
        next.push(part);
        return;
      }
      var pieces = part.split(token.value);
      pieces.forEach(function (piece, index) {
        if (index > 0) next.push(el("a", { href: token.href, text: token.value }));
        if (piece) next.push(piece);
      });
    });
    nodes = next;
  });
  return nodes.map(function (part) { return typeof part === "string" ? document.createTextNode(part) : part; });
}

function bulletList(items) {
  return items.map(function (item) { return "\u2022 " + item; }).join("\n");
}

function chatAnswer(prospect, intent) {
  var name = prospect.businessName;
  var phone = prospect.phone;
  var sc = prospect.siteChat;
  var confirmByPhone = "Our team can confirm that by phone at " + phone + ".";
  switch (intent.id) {
    case "greeting":
      return { text: "Aloha! How can I help? Tap a question below or type your own." };
    case "thanks":
      return { text: "You are welcome. Mahalo for stopping by. Anything else I can help with?" };
    case "bye":
      return { text: "A hui hou! If you need our team, call " + phone + " any time." };
    case "services":
      if (intent.serviceHit) {
        return { text: "That looks like this item on our list: " + intent.serviceHit + ".\nThe full list:\n" + bulletList(prospect.services) + "\nFor details on a specific job, " + confirmByPhone.charAt(0).toLowerCase() + confirmByPhone.slice(1) };
      }
      return { text: (prospect.website ? "Here is what we offer:\n" : "Here is what we do:\n") + bulletList(prospect.services) };
    case "area":
      if (prospect.serviceArea) {
        return { text: endSentence(prospect.serviceArea) + (sc.address ? " Our address is " + sc.address + "." : "") };
      }
      return { text: "We are based " + (prospect.town === prospect.island ? "on " : "in ") + prospect.town + ". I do not have a neighborhood list, but our team can confirm coverage by phone at " + phone + "." };
    case "hours":
      if (prospect.hours) return { text: endSentence(prospect.hours) };
      return { text: "I do not have posted hours to share. " + confirmByPhone };
    case "emergency":
      if (sc.emergency) return { text: endSentence(sc.emergency) };
      return { text: "I do not have after-hours or emergency details to share. " + confirmByPhone };
    case "pricing":
      return {
        text: "Pricing depends on the job. We quote after we learn what you need." + (sc.pricing ? " " + endSentence(sc.pricing) : "") + " Want to leave your name and number?",
        quick: [{ label: "Leave my number", action: "form" }]
      };
    case "quote":
      return {
        text: "Happy to help with that. " + (sc.booking ? endSentence(sc.booking) + " " : "") + "Leave your name, number, and what you need, and our team can follow up.",
        form: true
      };
    case "callback":
      return { text: "Sure. Leave your name, number, and your question below so our team knows how to help.", form: true };
    case "phone": {
      var line = "You can call us at " + phone + ".";
      if (sc.email) line += " Email: " + sc.email + ".";
      if (sc.contactNote) line += " " + endSentence(sc.contactNote);
      return { text: line };
    }
    case "faq":
      return { text: intent.faq.answer };
    default:
      return {
        text: "I do not have that detail. " + confirmByPhone + " You can also leave your name and number below with your question.",
        form: true
      };
  }
}

function initSiteChat(prospect) {
  if (document.getElementById("sc-root")) return;
  var name = prospect.businessName;
  var sc = prospect.siteChat;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var smallScreen = window.matchMedia ? window.matchMedia("(max-width: 620px)") : { matches: false };

  var chipIds = (sc.chips && sc.chips.length ? sc.chips : ["services", "area", "hours", "quote", "phone"]).slice();
  var prompts = {
    services: "What services do you offer?",
    area: "Where do you work?",
    hours: "What are your hours?",
    quote: "I would like a quote",
    phone: "What is your phone number?",
    emergency: "Do you handle emergency calls?",
    pricing: "How much does it cost?"
  };

  var launcherIcon = icon(["M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"]);
  launcherIcon.className = "sc-launcher-icon";
  var launcher = el("button", {
    class: "sc-launcher",
    type: "button",
    "aria-label": "Open chat with " + name,
    "aria-expanded": "false",
    "aria-controls": "sc-panel"
  }, [launcherIcon, el("span", { class: "sc-launcher-text", text: "Chat" })]);

  var closeButton = el("button", { class: "sc-close", type: "button", "aria-label": "Close chat" }, [document.createTextNode("×")]);
  var title = el("strong", { class: "sc-name", id: "sc-title", tabindex: "-1", text: name });
  var header = el("div", { class: "sc-head" }, [
    el("div", { class: "sc-avatar", "aria-hidden": "true", text: chatInitials(name) }),
    el("div", { class: "sc-who" }, [
      title,
      el("span", { class: "sc-role" }, [document.createTextNode("Virtual assistant"), el("span", { class: "sc-demo", text: "Demo" })])
    ]),
    closeButton
  ]);

  var log = el("div", { class: "sc-log", role: "log", "aria-live": "polite", "aria-relevant": "additions", "aria-label": "Chat messages" });
  var note = el("p", { class: "sc-note", text: "Demo preview. Nothing you type here is sent anywhere." });
  var input = el("input", {
    class: "sc-input",
    id: "sc-input",
    type: "text",
    maxlength: "240",
    autocomplete: "off",
    enterkeyhint: "send",
    placeholder: "Type your question"
  });
  var sendButton = el("button", { class: "sc-send", type: "submit", text: "Send" });
  var form = el("form", { class: "sc-compose" }, [
    el("label", { class: "sr-only", for: "sc-input", text: "Type your question for " + name }),
    input,
    sendButton
  ]);
  var panel = el("section", { class: "sc-panel", id: "sc-panel", role: "dialog", "aria-labelledby": "sc-title", hidden: true }, [header, log, note, form]);
  var root = el("div", { class: "sc-root", id: "sc-root" }, [panel, launcher]);
  if (sc.accent) root.style.setProperty("--sc-accent", sc.accent);
  document.body.append(root);
  document.body.classList.add("sc-on");

  var opened = false;
  var isOpen = false;
  var typing = null;
  var pending = 0;
  var quick = null;
  var activeForm = null;

  function scrollDown() {
    log.scrollTop = log.scrollHeight;
  }

  function bubble(kind, content) {
    var node = el("div", { class: "sc-msg sc-" + kind });
    content.forEach(function (part) { node.append(part); });
    return node;
  }

  function addUser(text) {
    log.append(bubble("user", [document.createTextNode(text)]));
    scrollDown();
  }

  function removeQuick() {
    if (quick) {
      quick.remove();
      quick = null;
    }
  }

  function showQuick(extra) {
    removeQuick();
    quick = el("div", { class: "sc-quick" });
    (extra || []).forEach(function (item) {
      var button = el("button", { class: "sc-chip sc-chip-main", type: "button", text: item.label });
      button.addEventListener("click", function () {
        removeQuick();
        addUser(item.label);
        if (item.action === "form") {
          botSay([document.createTextNode("Sure. Leave your name, number, and what you need below.")], function () { showForm(""); });
        }
      });
      quick.append(button);
    });
    chipIds.forEach(function (id) {
      var button = el("button", { class: "sc-chip", type: "button", text: CHAT_TOPICS[id] });
      button.addEventListener("click", function () { ask(prompts[id]); });
      quick.append(button);
    });
    log.append(quick);
    scrollDown();
  }

  function showTyping() {
    if (typing) return;
    typing = el("div", { class: "sc-msg sc-bot sc-typing", "aria-hidden": "true" }, [
      el("span", { class: "sc-dot" }), el("span", { class: "sc-dot" }), el("span", { class: "sc-dot" })
    ]);
    log.append(typing);
    scrollDown();
  }

  function botSay(parts, after) {
    pending += 1;
    removeQuick();
    showTyping();
    window.setTimeout(function () {
      pending -= 1;
      if (typing) {
        typing.remove();
        typing = null;
      }
      log.append(bubble("bot", parts));
      if (pending > 0) showTyping();
      if (after) after();
      scrollDown();
    }, reduceMotion ? 0 : 450);
  }

  function field(label, id, control) {
    return el("label", { class: "sc-field", for: id }, [el("span", { text: label }), control]);
  }

  function showForm(question) {
    if (activeForm && activeForm.isConnected) {
      activeForm.querySelector("input").focus();
      return;
    }
    var nameInput = el("input", { id: "sc-f-name", type: "text", maxlength: "80", autocomplete: "name", required: true });
    var phoneInput = el("input", { id: "sc-f-phone", type: "tel", inputmode: "tel", maxlength: "30", autocomplete: "tel", required: true });
    var questionInput = el("textarea", { id: "sc-f-question", rows: "3", maxlength: "400" });
    questionInput.value = question || "";
    var error = el("p", { class: "sc-error", role: "alert", hidden: true });
    var submit = el("button", { class: "sc-submit", type: "submit", text: "Request a callback" });
    var cancel = el("button", { class: "sc-cancel", type: "button", text: "Not now" });
    var card = el("form", { class: "sc-card", novalidate: true, "aria-label": "Callback request for " + name }, [
      field("Name", "sc-f-name", nameInput),
      field("Phone", "sc-f-phone", phoneInput),
      field("Your question", "sc-f-question", questionInput),
      error,
      el("div", { class: "sc-card-actions" }, [submit, cancel])
    ]);
    activeForm = card;
    card.addEventListener("submit", function (event) {
      event.preventDefault();
      var digits = phoneInput.value.replace(/\D/g, "");
      if (!nameInput.value.trim() || digits.length < 7) {
        error.hidden = false;
        error.textContent = "Add your name and a phone number so the team can reach you.";
        (nameInput.value.trim() ? phoneInput : nameInput).focus();
        return;
      }
      var summary = [nameInput.value.trim(), phoneInput.value.trim()];
      if (questionInput.value.trim()) summary.push(questionInput.value.trim());
      var done = el("div", { class: "sc-done" }, [
        el("strong", { text: "Demo only. Nothing was sent." }),
        el("p", { text: "In a live setup this request would go to the " + name + " team. Your details stay in this browser tab and are not saved." }),
        el("p", { class: "sc-summary", text: summary.join(" | ") }),
        el("a", { class: "sc-call", href: telHref(prospect.phone) || null, text: "Call " + prospect.phone })
      ]);
      card.replaceWith(done);
      activeForm = null;
      scrollDown();
      var link = done.querySelector("a");
      if (link) link.focus();
      botSay([document.createTextNode("Mahalo. Anything else I can help with?")], function () { showQuick(); });
    });
    cancel.addEventListener("click", function () {
      card.remove();
      activeForm = null;
      botSay([document.createTextNode("No problem. Ask me anything else, or call " + prospect.phone + " when you are ready.")], function () { showQuick(); });
    });
    log.append(card);
    scrollDown();
    nameInput.focus();
  }

  function ask(text) {
    var clean = String(text || "").trim();
    if (!clean) return;
    addUser(clean);
    var intent = chatIntent(prospect, clean);
    var answer = chatAnswer(prospect, intent);
    var wantsForm = !!answer.form;
    botSay(chatRich(answer.text, prospect), function () {
      if (wantsForm) {
        showForm(intent.id === "unknown" ? clean : "");
      } else {
        showQuick(answer.quick);
      }
    });
  }

  function greet() {
    var greeting = sc.greeting || ("Aloha! I'm the virtual assistant for " + chatName(name) + " I can answer questions about services, the service area, hours, and getting a quote.");
    botSay([document.createTextNode(greeting)], function () { showQuick(); });
  }

  function open() {
    if (isOpen) return;
    isOpen = true;
    panel.hidden = false;
    root.classList.add("sc-open");
    launcher.setAttribute("aria-expanded", "true");
    launcher.setAttribute("aria-label", "Close chat with " + name);
    if (!opened) {
      opened = true;
      greet();
    }
    window.setTimeout(function () {
      if (smallScreen.matches) title.focus();
      else input.focus();
    }, 0);
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    panel.hidden = true;
    root.classList.remove("sc-open");
    launcher.setAttribute("aria-expanded", "false");
    launcher.setAttribute("aria-label", "Open chat with " + name);
    launcher.focus();
  }

  launcher.addEventListener("click", function () { if (isOpen) close(); else open(); });
  closeButton.addEventListener("click", close);
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      close();
    }
  });
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var text = input.value.trim();
    if (!text) return;
    input.value = "";
    ask(text);
    if (!smallScreen.matches) input.focus();
  });
  var heroButton = document.getElementById("open-site-chat");
  if (heroButton) heroButton.addEventListener("click", function () { open(); });
}

function showError(messages) {
  var main = document.getElementById("main");
  var list = el("ul", { class: "errors" });
  messages.forEach(function (message) {
    list.append(el("li", { text: message }));
  });
  main.replaceChildren(
    el("div", { class: "wrap error-hero" }, [
      el("h1", { text: "This demo page needs a small fix" }),
      el("p", { class: "lede", text: "Edit prospect.json in this folder, then reload." }),
      list
    ])
  );
}

function render(prospect) {
  var name = prospect.businessName;
  var services = prospect.services;
  var servicePhrase = joinList(services);
  var place = prospect.town === prospect.island ? prospect.island : prospect.town + ", " + prospect.island;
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
            el("a", { class: "btn btn-soft", href: prospect.quote ? "#review" : "#gap", text: prospect.quote ? "See the review" : "See the website gap" }),
            prospect.siteChat ? el("button", { class: "btn btn-soft", type: "button", id: "open-site-chat", text: "Try the business chat" }) : null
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
  if (prospect.faqs.length && !prospect.siteChat) {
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
  if (prospect.siteChat) initSiteChat(prospect);
}

function init() {
  if (window.location.protocol === "file:") {
    showError(["Open this page from a local web server. From the repo root, run python3 -m http.server 8000 and visit /demo/<slug>/."]);
    return;
  }
  fetch(prospectUrl(), { cache: "no-store", headers: { Accept: "application/json" } })
    .then(function (response) {
      if (!response.ok) throw new Error("Could not load prospect.json (" + response.status + "). Check the file in this folder.");
      return response.text();
    })
    .then(function (raw) {
      var data;
      try {
        data = JSON.parse(raw);
      } catch (err) {
        throw new Error("prospect.json is not valid JSON.");
      }
      var result = validateProspect(data);
      if (result.errors.length) {
        showError(result.errors);
        return;
      }
      render(result.value);
    })
    .catch(function (err) {
      showError([err && err.message ? err.message : "Could not load this page."]);
    });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
