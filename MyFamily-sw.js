// Service worker для «Моя сім'я» (MyFamily.html): потрібен лише для кнопки
// «Встановити як додаток» на Android. Реєструється зі scope ./MyFamily.html,
// тому не впливає на інші сторінки сайту. Нічого не кешує: усі запити йдуть у мережу як зазвичай.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
