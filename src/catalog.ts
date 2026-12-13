export type Lang = 'en' | 'mk' | 'sq'
export const languages = { en: 'English', mk: 'Македонски', sq: 'Shqip' }
export const words = (en: string, mk: string, sq: string) => ({ en, mk, sq })
export const email = 'info@onecable.mk'
export const phones = ['+389 71 377 737', '+389 70 258 123', '+389 71 321 115']
export const maps = 'https://www.google.com/maps?cid=13427010675738854051'
export const profile = 'https://share.google/CrPuDmjAL2dOKUFWg'

export const categories = [
  words('Installation cables', 'Инсталациски кабли', 'Kabllo instalimi'),
  words('Flexible cables', 'Флексибилни кабли', 'Kabllo fleksibël'),
  words('Underground cables', 'Подземни кабли', 'Kabllo nëntokësore'),
  words('Wires', 'Жици', 'Tela'),
  words('PVC granulate', 'ПВЦ гранулат', 'Granulat PVC')
]

export const products = [
  {
    id: 'installation', category: 0, code: 'NYM-J', local: 'PP-Y', illustratedCores:3,
    name: categories[0],
    text: words('Solid copper cores, each insulated in PVC, sit inside a grey PVC sheath. The NYM-J range covers fixed wiring in homes and industrial buildings.',
      'Полни бакарни жили со поединечна ПВЦ изолација и сива ПВЦ обвивка. Серијата NYM-J е наменета за фиксни инсталации во станбени и индустриски објекти.',
      'Përçues bakri të plotë me izolim individual PVC dhe mbështjellës të jashtëm gri prej PVC-je. Seria NYM-J përdoret për instalime fikse në banesa dhe objekte industriale.'),
    sizes: ['2 × 1.5','3 × 1.5','3 × 2.5','4 × 1.5','4 × 6','5 × 1.5','5 × 2.5','5 × 4','5 × 6','5 × 10']
  },
  {
    id: 'flexible', category: 1, code: 'H05VV-F', local: 'PP/J', illustratedCores:3,
    name: categories[1],
    text: words('Fine copper strands give each core its flexibility. A PVC sheath surrounds the individually insulated cores, with two to five cores available.',
      'Тенките бакарни нишки даваат флексибилност на секоја жила. ПВЦ обвивката ги опфаќа поединечно изолираните жили. Достапни се изведби со две до пет жили.',
      'Fijet e holla të bakrit i japin secilit përçues fleksibilitet. Mbështjellësi prej PVC-je rrethon dy deri në pesë përçues të izoluar veçmas.'),
    sizes: ['2 × 0.75','2 × 1.5','3 × 0.75','3 × 1.5','3 × 2.5','4 × 0.75','4 × 1.5','5 × 0.75','5 × 1.5','5 × 2.5']
  },
  {
    id: 'underground', category: 2, code: 'NYY-J', local: 'PPOO-Y', illustratedCores:5,
    name: categories[2],
    text: words('A black outer sheath protects the insulated copper cores. The NYY-J underground range comes in three, four and five-core versions.',
      'Црната надворешна обвивка ги заштитува изолираните бакарни жили. Подземните кабли NYY-J се достапни со три, четири и пет жили.',
      'Mbështjellësi i jashtëm i zi mbron përçuesit e izoluar prej bakri. Seria nëntokësore NYY-J ofrohet me tre, katër ose pesë përçues.'),
    sizes: ['3 × 1.5','3 × 2.5','3 × 4','4 × 1.5','4 × 4','5 × 2.5']
  },
  {
    id: 'copper', category: 3, code: 'H07V-K', local: 'P/F',
    name: words('Stranded wire', 'Лицнеста жица', 'Tel shumëfijësh'),
    text: words('A bundle of fine copper strands forms a flexible single conductor. PVC insulation surrounds the bundle in sizes from 1.5 to 16 mm².',
      'Сноп од тенки бакарни нишки формира еден флексибилен проводник со ПВЦ изолација. Достапни се пресеци од 1,5 до 16 mm².',
      'Një tufë fijesh të holla bakri formon një përçues të vetëm fleksibël me izolim PVC. Ofrohet në seksione nga 1,5 deri në 16 mm².'),
    sizes: ['1.5','2.5','6','10','16']
  },
  {
    id: 'solid', category: 3, code: 'H07V-U', local: 'P',
    name: words('Solid wire', 'Полна жица', 'Tel i plotë'),
    text: words('A single solid copper conductor with PVC insulation for fixed wiring and switchboards. Supplied in 100 metre coils.',
      'Еден полн бакарен проводник со ПВЦ изолација за фиксни инсталации и разводни табли. Се испорачува во котури од 100 метри.',
      'Një përçues i vetëm bakri të plotë me izolim PVC për instalime fikse dhe panele elektrike. Furnizohet në rrotulla prej 100 metrash.'),
    sizes: ['1.5','2.5','4','6','10']
  },
  {
    id: 'pellets', category: 4, code: 'PVC', local: '',
    name: categories[4],
    text: words('We also produce PVC in pellet form. An extruder heats the granulate and applies it as an insulating layer around the conductor. Contact the factory for colour and batch options.',
      'Произведуваме и ПВЦ гранулат. Екструдерот го загрева гранулатот и го нанесува како изолациски слој околу проводникот. Контактирајте нѐ за боите и количините.',
      'Prodhojmë edhe PVC në formë granulash. Ekstruderi ngroh granulat e PVC-së dhe i aplikon si shtresë izoluese rreth përçuesit. Na kontaktoni për ngjyrat dhe sasitë.'),
    sizes: []
  }
]
export type Product = typeof products[number]
export type Selection = { product: Product, size: string }
export function representativeSize(product: Product, options=product.sizes){
  return options.find(s => s.startsWith(product.illustratedCores+' × ')) ?? options[0] ?? ''
}
export const selectionLabel = ({product, size}: Selection, lang: Lang) =>
  size ? product.local + ' (' + product.code + ') ' + size + ' mm²' : product.name[lang]

const sizeKey = (value: string) => value.replace(' × ', 'x')

export function productLink({product, size}: Selection) {
  const url = new URL(location.href)
  url.hash = 'product/' + product.code + (size ? '/' + sizeKey(size) : '')
  return url.href
}

export function selectionFromLink(): Selection | null {
  const [,code,key] = location.hash.split('/')
  if (!location.hash.startsWith('#product/')) return null
  const product = products.find(p => p.code === code)
  if (!product) return null
  const size = product.sizes.find(s => sizeKey(s) === key)
  if (key && !size) return null
  return {product, size: size ?? representativeSize(product)}
}

export const tour = [
  {image: 'winding',
    name: words('Copper reels','Бакарни калеми','Bobinat e bakrit'),
    text: words('The line starts with pure copper. A motorised reel feeds bare wire into the line at a controlled speed.',
      'Процесот започнува со чист бакар. Моторизиран калем ја одмотува голата жица и ја внесува во линијата со контролирана брзина.',
      'Linja fillon me bakër të pastër. Një bobinë me motor furnizon linjën me tel të zhveshur me shpejtësi të kontrolluar.')},
  {image: 'extruders',
    name: words('PVC extrusion','Екструзија на ПВЦ','Ekstrudimi i PVC-së'),
    text: words('Hoppers feed PVC granulate into the extruders. Heat and the movement of a rotating screw soften the pellets into a continuous flow.',
      'Од бункерите ПВЦ гранулатот се внесува во екструдерите. Топлината и ротацијата на навојното вретено ги омекнуваат гранулите и создаваат рамномерен проток.',
      'Hinkat furnizojnë ekstruderët me granulat PVC. Nxehtësia dhe lëvizja e vidës rrotulluese zbusin granulat dhe krijojnë një rrjedhë të vazhdueshme.')},
  {image: 'coating',
    name: words('Insulation','Изолација','Izolimi'),
    text: words('Bare copper enters the extrusion head on the left. The blue wire emerging on the right shows the new layer of PVC insulation.',
      'Голиот бакар влегува во главата на екструдерот од левата страна. На сината жица што излегува од десната страна се гледа новиот слој ПВЦ изолација.',
      'Bakri i zhveshur hyn në kokën e ekstruderit nga e majta. Teli blu që del nga e djathta tregon shtresën e re të izolimit prej PVC-je.')},
  {image: 'line',
    name: words('Cooling line','Линија за ладење','Linja e ftohjes'),
    text: words('The coated wire travels along a cooling trough. As the PVC cools, it holds its shape around the conductor.',
      'Обложената жица поминува низ корито за ладење. Како што се лади, ПВЦ изолацијата го задржува обликот околу проводникот.',
      'Teli i veshur kalon nëpër një kanal ftohës. Ndërsa ftohet, PVC-ja ruan formën e saj rreth përçuesit.')},
  {image: 'controls',
    name: words('Process control','Контрола на процесот','Kontrolli i procesit'),
    text: words('Operators track production on the control panel. Sensors along the line help the team spot defects as the wire passes through.',
      'Операторите го следат производството на контролната табла. Сензорите на линијата им помагаат да откријат неправилности додека поминува жицата.',
      'Operatorët ndjekin prodhimin në panelin e kontrollit. Sensorët përgjatë linjës ndihmojnë ekipin të dallojë defektet gjatë kalimit të telit.')},
  {image: 'warehouse',
    name: words('Packing & dispatch','Пакување и испорака','Paketimi dhe dërgesat'),
    text: words('Finished cable is wound into coils, wrapped and stacked on pallets at our Skopje warehouse for local delivery and export.',
      'Готовиот кабел се намотува во котури, се пакува и се реди на палети во нашиот магацин во Скопје за домашна испорака и извоз.',
      'Kabllot e përfunduara mbështillen në rrotulla, paketohen dhe vendosen në paleta në magazinën tonë në Shkup për dërgesa vendase dhe eksport.')}
]
