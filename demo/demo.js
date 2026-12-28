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
