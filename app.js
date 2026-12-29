var sel = {};
if (typeof PRODUCTS !== "undefined") {
  for (var i = 0; i < PRODUCTS.length; i++) {
    sel[PRODUCTS[i].id] = 0;
  }
}

var curCat = "الكل";
var cart = [];

var emptySvg =
  "data:image/svg+xml," +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='300' height='180'>" +
      "<rect width='100%' height='100%' fill='#e8f5e9'/>" +
      "<text x='50%' y='52%' dominant-baseline='middle' text-anchor='middle' fill='#1b5e20' font-family='sans-serif' font-size='18'>منتج جزائري</text>" +
      "</svg>"
  );

function setCat(c, btn) {
  curCat = c;
  var btns = document.querySelectorAll(".cat-btn");
  for (var i = 0; i < btns.length; i++) {
    btns[i].classList.remove("active");
  }
  if (btn) btn.classList.add("active");
  render();
}

function setSize(id, idx) {
  sel[id] = idx;
  render();
}

function stockBadge(s) {
  if (s === 0) return ["كملت", "empty"];
  if (s === 1) return ["باقي 1 فقط", "low"];
  if (s <= 3) return ["باقي " + s, "low"];
  return ["متوفر (" + s + ")", "ok"];
}

function render() {
  var grid = document.getElementById("grid");
  var input = document.getElementById("searchInput");
  if (!grid || typeof PRODUCTS === "undefined") return;

  var q = input ? input.value.trim() : "";
  var html = "";

  for (var i = 0; i < PRODUCTS.length; i++) {
    var p = PRODUCTS[i];
    var matchCat = curCat === "الكل" || p.cat === curCat;
    var matchQ = !q || p.name.indexOf(q) !== -1 || p.cat.indexOf(q) !== -1;
    if (!matchCat || !matchQ) continue;

    var sIdx = sel[p.id] || 0;
    var sz = p.sizes[sIdx] || p.sizes[0];
    var st = stockBadge(sz.s);
    var out = sz.s === 0;

    var sizeButtons = "";
    for (var j = 0; j < p.sizes.length; j++) {
      var activeCls = j === sIdx ? "size-btn active" : "size-btn";
      sizeButtons +=
        '<button class="' +
        activeCls +
        '" onclick="setSize(' +
        p.id +
        "," +
        j +
        ')">' +
        p.sizes[j].l +
        "</button>";
    }

    var addBtn = out
      ? '<button class="add-btn" disabled>كملت</button>'
      : '<button class="add-btn" onclick="add(' + p.id + "," + sIdx + ')">+ للسلة</button>';

    html +=
      '<div class="card' +
      (out ? " out" : "") +
      '">' +
      '<div class="img-box"><img src="' +
      p.img +
      '" onerror="this.onerror=null;this.src=\'' +
      emptySvg +
      '\';" alt="' +
      p.name +
      '"></div>' +
      '<div class="info">' +
      '<div class="title">' +
      p.name +
      "</div>" +
      '<div class="sizes">' +
      sizeButtons +
      "</div>" +
      '<span class="stock ' +
      st[1] +
      '">' +
      st[0] +
      "</span>" +
      '<div class="bottom"><span class="price">' +
      sz.p +
      " دج</span>" +
      addBtn +
      "</div>" +
      "</div>" +
      "</div>";
  }

  grid.innerHTML = html || "<p>ما كاينش منتج</p>";
}

function add(id, idx) {
  var p = null;
  for (var i = 0; i < PRODUCTS.length; i++) {
    if (PRODUCTS[i].id === id) {
      p = PRODUCTS[i];
      break;
    }
  }
  if (!p) return;
  var sz = p.sizes[idx];
  if (!sz || sz.s === 0) return;

  var key = id + "_" + idx;
  var ex = null;
  for (var j = 0; j < cart.length; j++) {
    if (cart[j].key === key) {
      ex = cart[j];
      break;
    }
  }

  if (ex) {
    if (ex.q >= sz.s) return;
    ex.q += 1;
  } else {
    cart.push({ key: key, name: p.name, size: sz.l, price: sz.p, q: 1, max: sz.s });
  }
  updateCart();
}

function chg(key, d) {
  for (var i = 0; i < cart.length; i++) {
    if (cart[i].key === key) {
      var it = cart[i];
      if (d > 0 && it.q >= it.max) return;
      it.q += d;
      if (it.q <= 0) cart.splice(i, 1);
      break;
    }
  }
  updateCart();
}

function updateCart() {
  var count = 0;
  var total = 0;
  var html = "";
  for (var i = 0; i < cart.length; i++) {
    var it = cart[i];
    count += it.q;
    total += it.q * it.price;
    html +=
      '<div class="c-item">' +
      "<div><b>" +
      it.name +
      "</b> (" +
      it.size +
      ")<br><small>" +
      it.q * it.price +
      " دج</small></div>" +
      '<div class="qty">' +
      '<button onclick="chg(\'' +
      it.key +
      "',-1)\">-</button>" +
      "<span>" +
      it.q +
      "</span>" +
      '<button onclick="chg(\'' +
      it.key +
      "',1)\">+</button>" +
      "</div>" +
      "</div>";
  }

  document.getElementById("cartCount").textContent = count;
  document.getElementById("headerTotal").textContent = total + " دج";
  document.getElementById("cartTotal").textContent = total + " دج";
  document.getElementById("cartItems").innerHTML = html || "<p>السلة فارغة</p>";
}

function toggleCart() {
  document.getElementById("drawer").classList.toggle("open");
  var ov = document.getElementById("overlay");
  ov.style.display = ov.style.display === "block" ? "none" : "block";
}

function sendWA() {
  if (!cart.length) return;
  var lines = [];
  var tot = 0;
  for (var i = 0; i < cart.length; i++) {
    var it = cart[i];
    lines.push("- " + it.name + " (" + it.size + ") x" + it.q + " = " + it.q * it.price + " دج");
    tot += it.q * it.price;
  }
  var msg = "طلب سوبيرات عبد القادر بن سالم:\n" + lines.join("\n") + "\nالمجموع: " + tot + " دج";
  window.open("https://wa.me/213000000000?text=" + encodeURIComponent(msg), "_blank");
}

render();