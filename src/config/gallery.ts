import type { StaticImageData } from "next/image"
import shot01 from "@/lib/gallery/2026-12-16_141047.png"
import shot02 from "@/lib/gallery/2026-12-16_141133.png"
import shot03 from "@/lib/gallery/2026-12-16_141144.png"
import shot04 from "@/lib/gallery/2026-12-16_141156.png"
import shot05 from "@/lib/gallery/2026-12-16_141207.png"
import shot06 from "@/lib/gallery/2026-12-16_141222.png"
import shot07 from "@/lib/gallery/2026-12-16_141240.png"
import shot08 from "@/lib/gallery/2026-12-16_141304.png"
import shot09 from "@/lib/gallery/2026-12-16_141317.png"
import shot10 from "@/lib/gallery/2026-12-16_141328.png"
import shot11 from "@/lib/gallery/2026-12-16_141348.png"
import shot12 from "@/lib/gallery/2026-12-16_141359.png"
import shot13 from "@/lib/gallery/2026-12-16_141415.png"
import shot14 from "@/lib/gallery/2026-12-16_141431.png"
import shot15 from "@/lib/gallery/2026-12-16_141443.png"
import shot16 from "@/lib/gallery/2026-12-16_141503.png"
import shot17 from "@/lib/gallery/2026-12-16_141526.png"
import shot18 from "@/lib/gallery/2026-12-16_141538.png"
import shot19 from "@/lib/gallery/2026-12-16_141551.png"
import shot20 from "@/lib/gallery/2026-12-16_141609.png"
import shot21 from "@/lib/gallery/2026-12-16_141626.png"
import shot22 from "@/lib/gallery/2026-12-16_141644.png"
import shot23 from "@/lib/gallery/2026-12-16_141705.png"
import shot24 from "@/lib/gallery/2026-12-16_141718.png"
import shot25 from "@/lib/gallery/2026-12-16_141744.png"
import shot26 from "@/lib/gallery/2026-12-16_141755.png"
import shot27 from "@/lib/gallery/2026-12-16_141819.png"
import shot28 from "@/lib/gallery/2026-12-16_141836.png"

export interface GalleryPhoto {
  src: StaticImageData
  alt: string
}

export const gallery: GalleryPhoto[] = [
  { src: shot01, alt: "Сходи з мармуровими сходинками і скляною огорожею після ремонту" },
  { src: shot02, alt: "Кухня-їдальня з темним фартухом і видом на воду" },
  { src: shot03, alt: "Спальня на подіумі з робочим столом біля вікна" },
  { src: shot04, alt: "Спальня з сірим узголів’ям і світлими шторами" },
  { src: shot05, alt: "Спальня з синім кріслом і туалетним столиком біля вікна" },
  { src: shot06, alt: "Світлий санвузол з двома раковинами і овальними дзеркалами" },
  { src: shot07, alt: "Санвузол із синім мармуром, ванною і біде" },
  { src: shot08, alt: "Біла тумба у ванній з дзеркалом і підсвіткою" },
  { src: shot09, alt: "Ніша для рушників у ванній з дерев’яною полицею" },
  { src: shot10, alt: "Дитяча кімната з блакитними рейками і ліжком" },
  { src: shot11, alt: "Вітальня-їдальня з круглим столом і галереєю рамок" },
  { src: shot12, alt: "Гардеробна з дерев’яними полицями і штангами" },
  { src: shot13, alt: "Робочий стіл з лампою біля вікна" },
  { src: shot14, alt: "Санвузол із блакитною ванною і двома раковинами" },
  { src: shot15, alt: "Кухня з островом і барними стільцями" },
  { src: shot16, alt: "Умивальник з підсвіткою дзеркала і вазою" },
  { src: shot17, alt: "Сходи на антресоль і кухня в квартирі з високою стелею" },
  { src: shot18, alt: "Спальня з широким ліжком і рожевою постіллю" },
  { src: shot19, alt: "Кухня-їдальня з круглим дерев’яним столом" },
  { src: shot20, alt: "Диван із пледом і декоративною подушкою" },
  { src: shot21, alt: "Пральна і сушильна машини в ніші після ремонту" },
  { src: shot22, alt: "Колектор теплої підлоги з червоними і синіми контурами" },
  { src: shot23, alt: "Кімната з білими шафами і бетонною стіною" },
  { src: shot24, alt: "Санвузол із ванною біля вікна і дерев’яним стелажем" },
  { src: shot25, alt: "Сходи зі скляною огорожею, вигляд зверху" },
  { src: shot26, alt: "Біла кухня з чорною стільницею і вбудованою технікою" },
  { src: shot27, alt: "Спальня з синім узголів’ям і двома вікнами" },
  { src: shot28, alt: "Гостьовий санвузол із мармуровою плиткою і підвісним унітазом" },
]
