// Каталог запчастин. Щоб замінити фото, покладіть свій файл у img/parts/ з тим самим іменем
// і приберіть поле credit. type: plan = планова заміна, fix = ремонт.
const SECTIONS = {
  engine: 'Двигун і фільтри', hydraulics: 'Гідравліка', drive: 'Трансмісія',
  chassis: 'Гальма й колеса', electric: 'Електрика', boom: 'Стріла й вила'
};
const PARTS = [
  {"id": "oil-filter", "section": "engine", "type": "plan", "name": "Масляний фільтр", "text": "Затримує бруд в оливі двигуна.", "credit": {"author": "Calgary Reviews", "title": "20130516-077-of-365", "url": "https://www.flickr.com/photos/calgaryreviews/8745953317"}},
  {"id": "belt", "section": "engine", "type": "plan", "name": "Ремені й шківи", "text": "Передають рух від двигуна до допоміжних вузлів.", "credit": {"author": "Peter & Laila", "title": "BMW 528e Engine", "url": "https://www.flickr.com/photos/properpictures/2261495575"}},
  {"id": "crankshaft", "section": "engine", "type": "fix", "name": "Колінвал і шатуни", "text": "Перетворюють хід поршнів на обертання.", "credit": {"author": "Michael Sheehan", "title": "Crank Assembly GT350 - 2015 Ford Performance Shelby Mustang GT350 Event", "url": "https://www.flickr.com/photos/hightechdad/20959011731"}},
  {"id": "cooling", "section": "engine", "type": "plan", "name": "Патрубки й радіатор", "text": "Відводять зайве тепло від двигуна.", "credit": {"author": "Sunny", "title": "fuel line", "url": "https://www.flickr.com/photos/airboy123/8371307761"}},
  {"id": "cylinder", "section": "hydraulics", "type": "fix", "name": "Гідроциліндр", "text": "Піднімає й опускає стрілу."},
  {"id": "hoses", "section": "hydraulics", "type": "plan", "name": "Рукави високого тиску", "text": "Подають оливу до циліндрів."},
  {"id": "gearbox", "section": "drive", "type": "fix", "name": "Коробка передач", "text": "Передає зусилля від двигуна до мостів.", "credit": {"author": "Tino Rossini", "title": "Fuller Hybrid", "url": "https://www.flickr.com/photos/stradablog/6951510050"}},
  {"id": "clutch", "section": "drive", "type": "fix", "name": "Диск зчеплення", "text": "З’єднує двигун із коробкою передач.", "credit": {"author": "Jamison Hiner", "title": "Corvair clutch, pressure plate and flywheel", "url": "https://www.flickr.com/photos/jamiedoug/11668912765"}},
  {"id": "gear", "section": "drive", "type": "fix", "name": "Шестерні й вали", "text": "Змінюють швидкість і силу тяги.", "credit": {"author": "Iwao", "title": "YZF750SP gearbox", "url": "https://www.flickr.com/photos/kemeko/7972234560"}},
  {"id": "bearing", "section": "drive", "type": "plan", "name": "Підшипники", "text": "Дають валам обертатися без зайвого тертя.", "credit": {"author": "SparkFun Electronics", "title": "Ball Bearing - Non-Flanged (8mm Bore, 22mm OD)", "url": "https://www.flickr.com/photos/sparkfun/12782321624"}},
  {"id": "caliper", "section": "chassis", "type": "plan", "name": "Гальмівний супорт і колодки", "text": "Притискають колодки до диска.", "credit": {"author": "John Shepherd", "title": "Morris Marina disc brake", "url": "https://www.flickr.com/photos/johnrobertshepherd/6092576085"}},
  {"id": "master", "section": "chassis", "type": "fix", "name": "Головний гальмівний циліндр", "text": "Створює тиск у гальмівній системі.", "credit": {"author": "Brian Snelson", "title": "Bleed brakes.", "url": "https://www.flickr.com/photos/exfordy/522138976"}},
  {"id": "hub", "section": "chassis", "type": "fix", "name": "Маточина колеса", "text": "Тримає колесо й обертається разом із ним.", "credit": {"author": "Phil Benchoff", "title": "p9300273", "url": "https://www.flickr.com/photos/n3pb/3969766215"}},
  {"id": "nuts", "section": "chassis", "type": "plan", "name": "Колісні шпильки й гайки", "text": "Кріплять диск до маточини.", "credit": {"author": "twak", "title": "chrome crop", "url": "https://www.flickr.com/photos/twak/3527569456"}},
  {"id": "wheel-jcb", "section": "chassis", "type": "plan", "name": "Шини й диски", "text": "Тримають машину на м’якому ґрунті."},
  {"id": "alternator", "section": "electric", "type": "fix", "name": "Генератор", "text": "Заряджає акумулятор під час роботи.", "credit": {"author": "Luke Hayfield", "title": "The Engine.", "url": "https://www.flickr.com/photos/altoexyl/4965279994"}},
  {"id": "starter", "section": "electric", "type": "fix", "name": "Стартер", "text": "Запускає двигун.", "credit": {"author": "NURIL ANWAR", "title": "Gambar 3.19 Contoh motor listrik", "url": "https://www.flickr.com/photos/nurilanwar/16224969841"}},
  {"id": "battery", "section": "electric", "type": "plan", "name": "Акумулятор", "text": "Дає струм для запуску й електроніки.", "credit": {"author": "Fee Plumley", "title": "AND LO, POWER WAS RESUMED! #homeJames", "url": "https://www.flickr.com/photos/technoevangelist/14005016825"}},
  {"id": "light", "section": "electric", "type": "plan", "name": "Фари й робоче світло", "text": "Освітлюють майданчик у темряві."},
  {"id": "forks", "section": "boom", "type": "plan", "name": "Вила", "text": "Заходять під піддон і тримають вантаж."},
  {"id": "carriage", "section": "boom", "type": "fix", "name": "Каретка", "text": "Тримає навісне обладнання й змінює його нахил."},
  {"id": "sections", "section": "boom", "type": "fix", "name": "Секції стріли", "text": "Висуваються й додають вильоту."},
];
