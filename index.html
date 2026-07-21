<!DOCTYPE html>
<html lang="uz">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>Fresh Market Pro</title>
    <script src="https://telegram.org/js/telegram-web-app.js"></script>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;800&display=swap" rel="stylesheet">
    <style>
        :root { --bg: #030303; --accent: #1aff80; --card: #141414; --text: #ffffff; }
        * { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }
        body { background: var(--bg); color: var(--text); font-family: 'Plus Jakarta Sans', sans-serif; min-height: 100vh; padding-bottom: 120px; }
        
        .header { padding: 15px 20px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #222; position: sticky; top: 0; background: var(--bg); z-index: 10; }
        .logo { font-weight: 800; color: var(--accent); font-size: 18px; line-height: 1; }
        
        .cat-scroll { display: flex; overflow-x: auto; gap: 10px; padding: 15px; scrollbar-width: none; }
        .cat-scroll::-webkit-scrollbar { display: none; }
        .cat-chip { background: #222; padding: 10px 18px; border-radius: 12px; font-size: 12px; white-space: nowrap; color: #777; transition: 0.3s; font-weight: 600; cursor: pointer; }
        .cat-chip.active { background: var(--accent); color: #000; font-weight: 800; }

        .prod-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; padding: 15px; }
        .prod-card { background: var(--card); border-radius: 20px; padding: 15px; position: relative; border: 1px solid #222; min-height: 190px; }
        .prod-icon { font-size: 35px; display: block; margin-bottom: 10px; }
        .prod-name { font-size: 14px; font-weight: 700; margin-bottom: 5px; height: 35px; overflow: hidden; line-height: 1.2; }
        .prod-price { color: var(--accent); font-size: 13px; font-weight: 700; }
        
        .add-btn { 
            position: absolute; bottom: 12px; right: 12px; width: 40px; height: 40px; 
            background: #fff; color: #000; border-radius: 14px; 
            display: flex; align-items: center; justify-content: center; 
            font-weight: 800; font-size: 24px; cursor: pointer; z-index: 5;
            box-shadow: 0 4px 10px rgba(255,255,255,0.1);
        }

        .cart-bar { 
            position: fixed; bottom: 20px; left: 15px; right: 15px; 
            background: #fff; color: #000; padding: 18px 25px; 
            border-radius: 20px; display: none; justify-content: space-between; 
            font-weight: 800; z-index: 100; box-shadow: 0 15px 40px rgba(0,0,0,0.6);
            cursor: pointer; transform: scale(1); transition: 0.2s;
        }
        .cart-bar:active { transform: scale(0.95); }
    </style>
</head>
<body>

    <div class="header">
        <div>
            <div class="logo">FRESH.U</div>
            <div style="font-size: 10px; color: #777; margin-top: 2px;">Onlayn Do'kon</div>
        </div>
        <div style="font-size: 10px; font-weight: 800; color: var(--accent); text-align: right;">PRO VERSION</div>
    </div>

    <div class="cat-scroll" id="cat-list"></div>
    <div class="prod-grid" id="main-grid"></div>

    <div class="cart-bar" id="cart-bar" onclick="sendOrderData()">
        <span id="ui-count">0 mahsulot</span>
        <span id="ui-total">0 so'm ➔</span>
    </div>

    <script>
        const tg = window.Telegram.WebApp;
        let cart = {};
        const CATS = ["Hammasi", "Mevalar", "Sabzavot", "Sutli", "Go'sht", "Ichimlik"];
        let currentCat = 0;

        // Ko'paytirilgan mahsulotlar ro'yxati
        const DATA = [
            { id: 1, n: "Qizil Olma", p: 12000, c: 1, i: "🍎" },
            { id: 2, n: "Banan Premium", p: 23000, c: 1, i: "🍌" },
            { id: 3, n: "Nok (Shirin)", p: 28000, c: 1, i: "🍐" },
            { id: 4, n: "Uzum (Xusayni)", p: 35000, c: 1, i: "🍇" },
            { id: 5, n: "Qulupnay", p: 45000, c: 1, i: "🍓" },
            { id: 6, n: "Pomidor", p: 15000, c: 2, i: "🍅" },
            { id: 7, n: "Bodring", p: 10000, c: 2, i: "🥒" },
            { id: 8, n: "Baqlajon", p: 12000, c: 2, i: "🍆" },
            { id: 9, n: "Sut 1L", p: 13000, c: 3, i: "🥛" },
            { id: 10, n: "Pishloq Gouda", p: 65000, c: 3, i: "🧀" },
            { id: 11, n: "Qaymoq (Uy)", p: 25000, c: 3, i: "🥣" },
            { id: 12, n: "Tvorog 5%", p: 18000, c: 3, i: "🥚" },
            { id: 13, n: "Mol go'shti", p: 105000, c: 4, i: "🥩" },
            { id: 14, n: "Qo'y go'shti", p: 120000, c: 4, i: "🍖" },
            { id: 15, n: "Tovuq go'shti", p: 38000, c: 4, i: "🍗" },
            { id: 16, n: "Pepsi 1.5L", p: 14000, c: 5, i: "🥤" },
            { id: 17, n: "Kofe Arabica", p: 45000, c: 5, i: "☕" },
            { id: 18, n: "Tabiiy Sharbat", p: 18000, c: 5, i: "🧃" }
        ];

        window.addToCart = function(id) {
            const p = DATA.find(x => x.id === id);
            if (!cart[id]) {
                cart[id] = { ...p, q: 1 };
            } else {
                cart[id].q += 1;
            }
            updateCartUI();
            if(tg.HapticFeedback) tg.HapticFeedback.impactOccurred('light');
        };

        window.changeCat = function(i) {
            currentCat = i;
            render();
        };

        function updateCartUI() {
            const items = Object.values(cart);
            let count = 0, total = 0;
            items.forEach(i => { count += i.q; total += i.p * i.q; });

            const bar = document.getElementById('cart-bar');
            if (count > 0) {
                bar.style.display = 'flex';
                document.getElementById('ui-count').innerText = count + " ta mahsulot";
                document.getElementById('ui-total').innerText = total.toLocaleString() + " so'm ➔";
            } else {
                bar.style.display = 'none';
            }
        }

        function render() {
            const catDiv = document.getElementById('cat-list');
            const gridDiv = document.getElementById('main-grid');

            catDiv.innerHTML = CATS.map((name, i) => `
                <div class="cat-chip ${currentCat === i ? 'active' : ''}" onclick="changeCat(${i})">${name}</div>
            `).join('');

            const filtered = currentCat === 0 ? DATA : DATA.filter(x => x.c === currentCat);
            gridDiv.innerHTML = filtered.map(p => `
                <div class="prod-card">
                    <span class="prod-icon">${p.i}</span>
                    <div class="prod-name">${p.n}</div>
                    <div class="prod-price">${p.p.toLocaleString()} so'm</div>
                    <div class="add-btn" onclick="addToCart(${p.id})">+</div>
                </div>
            `).join('');
        }

        window.sendOrderData = function() {
            const items = Object.values(cart);
            if (items.length === 0) return;

            const user = tg.initDataUnsafe?.user || { first_name: "Mijoz" };
            let text = `🛒 *YANGI BUYURTMA*\n\n👤 *Mijoz:* ${user.first_name}\n\n`;
            let totalSum = 0;
            
            items.forEach(i => {
                text += `▪️ ${i.n} (${i.q} ta) — ${(i.p * i.q).toLocaleString()} so'm\n`;
                totalSum += i.p * i.q;
            });
            text += `\n💰 *JAMI:* ${totalSum.toLocaleString()} so'm`;

            tg.showConfirm("Buyurtmani tasdiqlaysizmi?", async (ok) => {
                if (ok) {
                    const BOT_TOKEN = "8730071378:AAGJdsjsK4l-g-wfb8_fBS6SH8SJLVMYfcE";
                    const ADMIN_ID = "7062065769";
                    
                    try {
                        const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ chat_id: ADMIN_ID, text: text, parse_mode: "Markdown" })
                        });
                        if (res.ok) {
                            tg.showAlert("✅ Buyurtmangiz adminga yuborildi!");
                            cart = {};
                            updateCartUI();
                        } else {
                            tg.showAlert("❌ Xatolik: Bot ishga tushmagan bo'lishi mumkin.");
                        }
                    } catch (e) {
                        tg.showAlert("❌ Aloqa xatosi!");
                    }
                }
            });
        };

        document.addEventListener('DOMContentLoaded', () => {
            tg.ready();
            tg.expand();
            render();
        });
    </script>
</body>
</html>
