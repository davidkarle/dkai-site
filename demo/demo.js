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
  var pain = reqExact(data.pain, "pain is empty. Add one plain sentence about what the review shows.", errors);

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
  if (!proof || typeof proof !== "object" || Array.isArray(proof)) {
    errors.push("painProof must include quote, attribution, date, sourceUrl, and sourceLabel.");
  } else {
    quote = reqExact(proof.quote, "painProof.quote is empty. Paste the review exactly as it appears at the source.", errors);
    attribution = reqExact(proof.attribution, "painProof.attribution is empty. Use a first name or an initial only.", errors);
    date = reqExact(proof.date, "painProof.date is empty.", errors);
    sourceLabel = reqExact(proof.sourceLabel, "painProof.sourceLabel is empty.", errors);
    if (typeof proof.sourceUrl !== "string" || !safeHttpUrl(proof.sourceUrl.trim())) {
      errors.push("painProof.sourceUrl must be an http or https link to the public review.");
    } else {
      sourceUrl = safeHttpUrl(proof.sourceUrl.trim());
    }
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
  var description = "What DKAI would set up for " + name + " in " + place + ": missed-call text-back, a 24/7 chatbot, and review requests.";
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
          el("p", { class: "lede", text: "Here is what I would set up: missed-call text-back, a 24/7 chatbot, and review requests." }),
          el("p", { class: "phone-line" }, [document.createTextNode("Phone "), phoneNode(prospect.phone)]),
          el("p", { class: "disclosure", text: "Prepared by David Karle (DKAI). This is not the business's own website." }),
          el("div", { class: "cta-row" }, [
            el("a", { class: "btn btn-primary", id: "book-hero", href: BOOKING_URL, target: "_blank", rel: "noopener", text: "Book a 15-minute call" }),
            el("a", { class: "btn btn-soft", href: "#review", text: "See the review" })
          ])
        ]),
        el("div", { class: "day" }, [
          el("p", { class: "day-title", id: "services-title", text: "Services" }),
          el("ul", { id: "services", "aria-labelledby": "services-title" }, serviceItems)
        ])
      ])
    ])
  ]);

  var quoteFigure = el("figure", { class: "quote-card" }, [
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
  ]);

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
    el("article", { class: "card" }, [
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

  var sheet = el("div", { class: "sheet" }, [
    el("div", { class: "wrap" }, [
      el("div", { class: "block", id: "review" }, [
        el("div", { class: "section-head" }, [
          el("span", { class: "eyebrow", text: "One public review" }),
          el("h2", { text: "The review, word for word" }),
          el("p", { text: "Printed exactly as provided. This is not a summary." })
        ]),
        quoteFigure
      ]),
      el("div", { class: "block", id: "setup" }, [
        el("div", { class: "section-head" }, [
          el("span", { class: "eyebrow", text: "What I would set up" }),
          el("h2", { text: "Three things I would set up" }),
          el("p", { text: "Built around the pain below." })
        ]),
        el("div", { class: "pain-callout" }, [
          el("h3", { text: "The pain" }),
          el("p", { class: "pain-note", text: "A plain-words read of the review above. Not the review itself." }),
          el("p", { class: "pain-text", id: "pain-text", text: prospect.pain })
        ]),
        cards
      ]),
      video
    ])
  ]);

  var mailto = "mailto:" + EMAIL + "?subject=" + encodeURIComponent("15-minute call about " + name);
  var contact = el("section", { id: "contact" }, [
    el("div", { class: "wrap" }, [
      el("div", { class: "cta-box" }, [
        el("div", {}, [
          el("h2", { text: "Book a 15-minute call with David." }),
          el("p", { class: "big", text: "I will walk through the review and the three things I would set up for " + endSentence(name) })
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
