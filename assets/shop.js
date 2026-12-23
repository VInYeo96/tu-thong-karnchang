(() => {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const dialog = $("dialog"),
    panel = $("#panel");
  const { products, categories, id } = store;
  const isTools = id === "tools",
    isMoon = id === "moon",
    isKids = id === "kids";
  const paths = {
    menu: "M2 6h20M2 12h20M2 18h20",
    search: "M17 17l5 5M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0Z",
    bag: "M4 7h16l1 14H3L4 7ZM8 9V6a4 4 0 0 1 8 0v3",
    list: "M8 5H4v17h16V5h-4M8 3h8v4H8ZM8 12h8m-8 5h6",
    plus: "M4 12h16M12 4v16",
    x: "M5 5l14 14M5 19 19 5",
    arrow: "M2 12h19m-7-7 7 7-7 7",
    up: "M12 22V2m-7 7 7-7 7 7",
    mail: "M2 4h20v16H2ZM2 5l10 8L22 5",
    phone:
      "M7 2H4a2 2 0 0 0-2 2c0 9.6 8.4 18 18 18a2 2 0 0 0 2-2v-3l-5.4-2.4-2.4 2.2a16 16 0 0 1-7-7l2.2-2.4Z",
    grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
    ruler: "M2 16 16 2l6 6L8 22ZM13 5l3 3M9 9l2 2m-6 2 3 3",
    filter: "M4 7h5m4 0h7M4 17h8m4 0h4M13 7a2 2 0 1 0-4 0 2 2 0 1 0 4 0ZM16 17a2 2 0 1 0-4 0 2 2 0 1 0 4 0Z",
    download: "M12 3v12M7 10l5 5 5-5M3 15v6h18v-6",
  };
  const icon = (name) =>
    `<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
  for (const node of $$("[data-icon]")) node.innerHTML = icon(node.dataset.icon);
  for (const node of $$("[data-th]")) node.dataset.en = node.textContent;
  const cover = $(".cover");
  const coverEN = cover.alt;
  let th = new URLSearchParams(location.search).get("lang") === "th";
  let category = 0,
    age = 0,
    current,
    option,
    quantity,
    wholesale = false,
    message = "";
  const bag = [];
  const t = (en, thai) => (th ? thai : en);
  const tr = (pair) => pair[th ? 1 : 0];
  const money = (n) => "฿" + n.toLocaleString("en-US");
  const button = (key, text, cls = "", attrs = "") =>
    `<button type="button" data-do="${key}" class="${cls}" ${attrs}>${text}</button>`;
  const photo = (p) => `<img src="${p.image || `assets/${p.id}.webp`}" width="504" height="504" alt="">`;
  const ageNames = [
    ["All ages", "ทุกช่วงวัย"],
    ["3–4 years", "3–4 ปี"],
    ["5–6 years", "5–6 ปี"],
    ["7+ years", "7 ปีขึ้นไป"],
  ];
  const reminder = () =>
    t(
      "Sample gift ideas only. Check the age label on the actual toy before use.",
      "ตัวอย่างไอเดียของขวัญเท่านั้น โปรดตรวจสอบอายุที่ระบุบนฉลากของเล่นจริงก่อนใช้งาน",
    );
  const categoryName = (p) => tr(categories[p.cat]);
  const bagTitle = () => (isTools ? t("Quote list", "รายการขอราคา") : t("Your bag", "ถุงสินค้าของคุณ"));
  const unitCount = () => bag.reduce((n, line) => n + line.qty, 0);
  const subtotal = () => money(bag.reduce((n, line) => n + line.p.price * line.qty, 0));
  const sizes = () => button("sizes", icon("ruler") + t("Size guide", "ตารางขนาด"), "under");

  function language() {
    document.documentElement.lang = th ? "th" : "en";
    document.title = store.company + " — " + tr(store.tag);
    for (const node of $$("[data-th]")) node.textContent = tr([node.dataset.en, node.dataset.th]);
    cover.alt = t(coverEN, cover.dataset.alt);
    $(".lang").ariaLabel = t("Switch to Thai", "เปลี่ยนเป็นภาษาอังกฤษ");
    renderProducts();
  }

  function renderProducts() {
    $(".filters").innerHTML = categories
      .map((name, i) => button("filter-" + i, tr(name), "", `aria-pressed="${i === category}"`))
      .join("");
    const list = products.filter((p) => (!category || p.cat === category) && (!age || p.ages.includes(age)));
    $(".results").innerHTML = age ? button("age-0", tr(ageNames[age]) + icon("x"), "reset") + reminder() : "";
    $(".products").innerHTML =
      list
        .map((p) => {
          const swatches = p.options.map((o) => `<i class="swatch" style="--shade:${o[2]}"></i>`).join("");
          return button(
            "product-" + p.id,
            `
        <span class="thumb">${photo(p)}<span class="quick">${icon(isTools ? "arrow" : "plus")}</span></span>
        <span class="meta">${categoryName(p)} ${swatches ? `<span class="dots">${swatches}</span>` : ""}</span>
        <strong>${tr(p.name)}</strong><span class="price">${money(p.price)}</span>`,
            "product",
          );
        })
        .join("") ||
      `<p>${t("No matching toys.", "ไม่พบของเล่นที่ตรงกัน")} ${button("shop-0", t("See all toys", "ดูของเล่นทั้งหมด"), "under")}</p>`;
  }
  function shop(group, newAge = 0) {
    dialog.close();
    category = group;
    age = newAge;
    renderProducts();
    $("#shop").scrollIntoView({ block: "start" });
    $(".filters [aria-pressed=true]").focus({ preventScroll: true });
  }

  function show(type, title, body) {
    dialog.dataset.screen = type;
    panel.innerHTML = `<h2 id="dialogTitle" tabindex="-1">${title}</h2>${body}`;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    $("#dialogTitle").focus({ preventScroll: true });
  }
  function menu() {
    const links = categories.map((c, i) => button("shop-" + i, tr(c) + icon("arrow"))).join("");
    show(
      "menu",
      t("Menu", "เมนู"),
      `<div class="links">${links}
      ${isKids ? button("ages", t("Shop by age", "ตามช่วงวัย")) : ""}
      ${isMoon ? sizes() : ""}
      ${button("wholesale", t("Wholesale", "ขายส่ง"))}
      <a href="#contact" data-do="close">${t("Contact", "ติดต่อเรา")}</a></div>`,
    );
  }
  function search() {
    show(
      "search",
      t("Search", "ค้นหา"),
      `<input id="query" type="search" aria-labelledby="dialogTitle" placeholder="${tr(store.tag)}">
      <div id="matches" aria-live="polite"></div>`,
    );
    const field = $("#query");
    field.oninput = () => {
      const words = field.value.toLowerCase().trim().split(/\s+/);
      const list = products.filter((p) => {
        const text = [...p.name, ...categories[p.cat], ...p.description, ...p.options.flat()]
          .join(" ")
          .toLowerCase();
        return words.every((word) => text.includes(word));
      });
      $("#matches").innerHTML =
        list
          .map((p) =>
            button(
              "product-" + p.id,
              photo(p) + `<span>${tr(p.name)}</span><b>${money(p.price)}</b>`,
              "match",
            ),
          )
          .join("") ||
        `<p>${t("No matches. Try another name or category.", "ไม่พบสินค้า ลองค้นหาด้วยชื่อหรือหมวดหมู่อื่น")}</p>`;
    };
    field.oninput();
    field.focus();
  }

  function stepper(idx, qty) {
    return `<span class="stepper">
      ${button("minus-" + idx, "−", "", `aria-label="${t("Decrease quantity", "ลดจำนวน")}" ${qty <= 1 ? "disabled" : ""}`)}
      <output>${qty}</output>
      ${button("plus-" + idx, "+", "", `aria-label="${t("Increase quantity", "เพิ่มจำนวน")}" ${qty >= 9999 ? "disabled" : ""}`)}
    </span>`;
  }
  function detail(p, reset = true) {
    current = p;
    if (reset) {
      option = 0;
      quantity = 1;
    }
    const options = p.options.length
      ? `
      <div class="between"><b>${isMoon ? t("Size", "ขนาด") : t("Shade", "เฉดสี")} · <span id="variant">${tr(p.options[option])}</span></b>${isMoon ? sizes() : ""}</div>
      <div class="options">${p.options
        .map((o, i) =>
          button(
            "option-" + i,
            isMoon ? tr(o) : `<span class="swatch" style="--shade:${o[2]}"></span>`,
            "",
            `aria-pressed="${option === i}" aria-label="${tr(o)}" title="${tr(o)}"`,
          ),
        )
        .join("")}</div>`
      : "";
    show(
      "detail",
      tr(p.name),
      `<div class="portrait">${photo(p)}</div>
      <div class="detail-copy"><div class="between">${categoryName(p)}<strong>${money(p.price)}</strong></div>
      <p>${tr(p.description)}</p>${options}
      <div class="between">${t("Quantity", "จำนวน")} ${stepper("item", quantity)}</div>
      ${button("add", (isTools ? t("Add to quote", "เพิ่มในรายการขอราคา") : t("Add to bag", "เพิ่มลงถุง")) + icon(isTools ? "list" : "bag"), "cta full")}
      <small>${isKids ? reminder() : t("Sample item and price for demonstration.", "สินค้าและราคาตัวอย่างสำหรับสาธิต")}</small></div>`,
    );
  }

  function lineName(line) {
    return tr(line.p.name) + (line.p.options.length ? " · " + tr(line.p.options[line.opt]) : "");
  }
  function count() {
    $(".count").textContent = unitCount();
    $(".count").hidden = !unitCount();
  }
  function review() {
    count();
    const rows = bag
      .map(
        (line, i) => `<div class="line">
      ${photo(line.p)}<div><strong>${lineName(line)}</strong> <small>${money(line.p.price)}</small>
      <div class="between">${stepper(i, line.qty)} ${button("remove-" + i, t("Remove", "นำออก"), "under")}</div>
      </div></div>`,
      )
      .join("");
    const browse = button("shop-0", t("Browse products", "ดูสินค้า") + icon("arrow"), "under");
    const mode = `<div class="modes">${[t("Retail", "ปลีก"), t("Wholesale", "ขายส่ง")]
      .map((m, i) => button("mode-" + i, m, "", `aria-pressed="${Boolean(i) === wholesale}"`))
      .join("")}</div>`;
    const summary = `<div class="between total"><span>${t("Retail estimate", "รวมราคาปลีกโดยประมาณ")}</span><strong>${subtotal()}</strong></div>
        <small>${t("Wholesale pricing is available on enquiry.", "สอบถามราคาขายส่งได้โดยตรง")}</small>
        <label for="message">${t("Notes (optional)", "หมายเหตุ (ถ้ามี)")}</label>
        <textarea id="message" rows="2" maxlength="800"></textarea>
        ${button("download", icon("download") + t("Download enquiry", "ดาวน์โหลดรายการสอบถาม"), "cta full")}
        <p id="status" role="status"></p>${browse}`;
    show(
      "review",
      bagTitle(),
      mode +
        (rows
          ? rows + summary
          : `<p>${t("Choose a product to start an enquiry.", "เลือกสินค้าเพื่อเริ่มรายการสอบถาม")}</p>${browse}`) +
        `<p class="fine">${t("Demo only. Nothing is sent or ordered. Your list clears when you reload.", "ตัวอย่างเท่านั้น ไม่มีการส่งข้อมูลหรือสั่งซื้อ รายการจะถูกล้างเมื่อโหลดหน้าใหม่")}</p>`,
    );
    if ($("#message")) {
      $("#message").value = message;
      $("#message").oninput = (e) => {
        message = e.target.value;
      };
    }
  }
  function download() {
    const lines = [
      store.company,
      store.email + " · " + store.phone,
      wholesale ? t("Wholesale enquiry", "สอบถามราคาขายส่ง") : t("Retail enquiry", "สอบถามราคาปลีก"),
      ...bag.map((l) => `${l.qty} × ${lineName(l)} — ${money(l.p.price * l.qty)}`),
      t("Estimated retail total", "รวมราคาปลีกโดยประมาณ") + " " + subtotal(),
      message,
      t("Sample draft only. No order has been placed.", "รายการตัวอย่าง ยังไม่มีการสั่งซื้อ"),
    ];
    const url = URL.createObjectURL(
      new Blob(["\ufeff" + lines.join("\n")], { type: "text/plain;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = id + "-enquiry.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    $("#status").textContent = t(
      "Draft prepared for download. Nothing was sent.",
      "สร้างไฟล์สำหรับดาวน์โหลดแล้ว ยังไม่มีการส่งข้อมูล",
    );
  }
  function trade() {
    show(
      "trade",
      t("Wholesale enquiries", "สอบถามราคาขายส่ง"),
      `
      <p>${tr(store.tag)} · ${store.price}</p>
      <p>${t("Choose products and quantities to prepare a wholesale enquiry, or contact our team for pricing and availability.", "เลือกสินค้าและจำนวนเพื่อเตรียมรายการสอบถามราคาขายส่ง หรือติดต่อเราโดยตรงเพื่อสอบถามราคาและจำนวนสินค้า")}</p>
      <div class="links"><a href="tel:+66${store.phone.slice(1).replaceAll("-", "")}">${icon("phone")} ${store.phone}</a>
      <a href="mailto:${store.email}">${icon("mail")} ${store.email}</a></div>
      ${button("start", t("Build wholesale list", "สร้างรายการขายส่ง") + icon("arrow"), "cta full")}
      ${bag.length ? button("reviewtrade", bagTitle() + " (" + unitCount() + ")", "under") : ""}`,
    );
  }
  function sizeGuide(back) {
    const labels = [t("Size", "ขนาด"), t("Bust", "อก"), t("Waist", "เอว"), t("Hips", "สะโพก")];
    show(
      "sizes",
      t("Size guide", "ตารางขนาด"),
      `<p>${t("Sample body measurements in centimetres. Use bust for tops, hips for briefs and waist for trunks.", "ขนาดตัวอย่างเป็นเซนติเมตร เลือกบราตามรอบอก กางเกงชั้นในผู้หญิงตามรอบสะโพก และกางเกงผู้ชายตามรอบเอว")}</p>
    <table><thead><tr>${labels.map((x) => "<th>" + x + "</th>").join("")}</tr></thead>
    <tbody>${["S", "M", "L", "XL"].map((s, i) => `<tr><th>${s}</th>${[80, 65, 88].map((n) => `<td>${n + 6 * i}–${n + 5 + 6 * i}</td>`).join("")}</tr>`).join("")}</tbody></table>
    ${button(back ? "back" : "shop-0", back ? t("Back to item", "กลับไปที่สินค้า") : t("Explore collection", "ดูสินค้า"), "cta full")}`,
    );
  }
  document.addEventListener("click", (event) => {
    const el = event.target.closest("[data-do]");
    if (!el) return;
    const [cmd, arg] = el.dataset.do.split("-"),
      n = Number(arg);
    const screen = dialog.open ? dialog.dataset.screen : "";
    const focusAgain = () => {
      const target = panel.querySelector(`[data-do="${el.dataset.do}"]`);
      if (target && !target.disabled) target.focus({ preventScroll: true });
      else $("#dialogTitle").focus({ preventScroll: true });
    };
    switch (cmd) {
      case "lang":
        th = !th;
        language();
        break;
      case "menu":
        menu();
        break;
      case "close":
        dialog.close();
        break;
      case "shop":
        shop(n);
        break;
      case "filter":
        category = n;
        age = 0;
        renderProducts();
        $(".filters [aria-pressed=true]").focus({ preventScroll: true });
        break;
      case "product":
        detail(products.find((p) => p.id === n));
        break;
      case "search":
        search();
        break;
      case "ages":
        show(
          "ages",
          t("Shop by age", "เลือกตามช่วงวัย"),
          `<div class="links">${ageNames.map((pair, i) => button("age-" + i, tr(pair) + icon("arrow"))).join("")}</div><small>${reminder()}</small>`,
        );
        break;
      case "age":
        shop(0, n);
        break;
      case "sizes":
        sizeGuide(screen === "detail");
        break;
      case "back":
        detail(current, false);
        break;
      case "option":
        option = n;
        for (const b of $$(".options button")) b.setAttribute("aria-pressed", b === el);
        $("#variant").textContent = tr(current.options[option]);
        break;
      case "plus":
      case "minus": {
        const change = cmd === "plus" ? 1 : -1;
        if (arg === "item") {
          quantity += change;
          el.closest(".stepper").outerHTML = stepper("item", quantity);
        } else {
          const pos = dialog.scrollTop;
          bag[n].qty += change;
          review();
          dialog.scrollTop = pos;
        }
        focusAgain();
        break;
      }
      case "add": {
        const existing = bag.find((line) => line.p === current && line.opt === option);
        if (existing) existing.qty = Math.min(9999, existing.qty + quantity);
        else bag.push({ p: current, opt: option, qty: quantity });
        review();
        break;
      }
      case "mode":
        wholesale = Boolean(n);
        review();
        focusAgain();
        break;
      case "bag":
        review();
        break;
      case "remove":
        bag.splice(n, 1);
        review();
        break;
      case "download":
        download();
        break;
      case "wholesale":
        trade();
        break;
      case "start":
        wholesale = true;
        shop(0);
        break;
      case "reviewtrade":
        wholesale = true;
        review();
        break;
    }
  });
  dialog.addEventListener("click", (e) => {
    if (e.target !== dialog) return;
    const b = dialog.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
      dialog.close();
  });
  language();
})();
