// Real cover images of each book, as Noor serves them on the author pages [S1][S2][S3] (read 12 Dec 2026).
// Same order as noorSlugs. Original URL = NOOR_COVER + path.
// Copies are saved in public/covers as p<page>-<nn>.<ext> (downloaded 12 Dec 2026), and the site uses those.
export const NOOR_COVER = 'https://www.noor-book.com/publice/';

/** Local copy of a cover: page 1–3, index from 0. Relative, so it works under any base path. */
export const coverFile = (page: 1 | 2 | 3, i: number) =>
  `covers/p${page}-${String(i + 1).padStart(2, '0')}.${noorCovers[page][i].endsWith('.webp') ? 'webp' : 'jpg'}`;

const w = (p: string) => 'covers_cache_webp/2/' + p;
const j = (p: string) => 'covers_cache_jpg/2/' + p;

export const noorCovers: Record<1 | 2 | 3, string[]> = {
  1: [
    w('2/c/f/52ec8f44a42cf217efe0ac692b9fed4f.jpg.webp'), w('3/f/9/fac2b3719d3f925fa529290f2af7dde6.jpg.webp'), w('9/9/7/451e705161997b5ddfc93fb4ffb3d24b.jpg.webp'),
    w('d/4/d/3b496a8b2ad4d886665f123a60ddd2ba.png.webp'), w('9/5/a/4534132d6f95afdc39a85e3d5183a864.png.webp'), w('f/3/a/ca4251dd6af3af516061c7f387b25c67.png.webp'),
    j('c/0/9/07b4fcb10cc0944142195fa95516bb91.png.jpg'), j('d/2/6/60e53a071dd2642c5fda5b9a88cdaa91.png.jpg'), j('c/0/8/9ac59f3e80c0877003e74b330974f576.png.jpg'),
    j('1/9/9/9e832700c8199198fa6a3c2652c82f5f.png.jpg'), j('9/2/9/1f770587e5929359aaafea0799902534.jpg.jpg'), j('2/c/1/7c0a2f65f72c1149a6dc12715a7603d7.png.jpg'),
    j('5/e/a/f81cf5d4525ea7336c8169c765d2c213.png.jpg'), j('5/6/7/57fb43d76e5670859b38e1e94f8d6741.png.jpg'), j('9/e/b/5f2577f0bb9ebdd7f8583dce6f4c2244.png.jpg'),
    j('c/e/c/a264b7a632cecbd9211463805d47bc06.png.jpg'), j('7/7/a/7d00155a0077a8dd6be8e365a0265fdb.png.jpg'), j('8/3/f/0c2be0a7d483fdc375b436081abf074e.png.jpg'),
    j('e/e/e/05ba288357eee367992571d2755b793d.png.jpg'), j('1/1/c/034672e7ef11c17c80400f702476ceed.png.jpg'), j('d/c/d/21ca0db6d8dcd2436ae9760ef68f9017.png.jpg'),
    j('b/c/7/a10c77fe7dbc7670ad468f2af9b676bc.png.jpg'), j('a/e/2/fbe915f0b3ae2e889c5f0e96272b6ab9.png.jpg'), j('9/8/7/d64fa2fffb9871fa1c783861054ce631.png.jpg'),
    j('0/1/e/24980d807301e30dde4f1976aa258c2c.png.jpg'), j('7/d/3/c256412c257d3a0040761961191512bb.png.jpg'), j('2/7/3/255f0fe18c273c9ac8cb6be4ab870798.jpg.jpg'),
    j('6/c/4/54c2653a516c44cfde45633e84d8111a.jpg.jpg'), j('6/3/8/9f9551b338638f331a14c72989b95a44.jpg.jpg'), j('1/4/9/a1d2097eab149025374bf6f7e3434481.jpg.jpg'),
    j('9/3/e/f9f6863d9493e1ebd21603bc4f7e3493.png.jpg'), j('a/8/d/f0e973447ba8d525ab2182481370c9e7.png.jpg'), j('6/d/b/598b6eff636dbc12e743e89c32859ca5.png.jpg'),
    j('3/8/1/27c8555a63381dd5bcf5b476746d3865.png.jpg'), j('c/3/3/900712e236c33ba77daadaafdae84add.png.jpg'), j('a/b/b/44332a60e2abbc0efe71d1eb84b19a69.png.jpg'),
  ],
  2: [
    w('7/f/b/e5e764133e7fb4bd1bdacb0ea7697803.png.webp'), w('6/f/6/9a04638e9d6f6da195930024eb83d462.png.webp'), w('7/4/7/fa806f6d01747692b848f8a7a887a53e.png.webp'),
    w('b/c/2/aa7023e47cbc205a100b67c5b8f471ab.png.webp'), w('1/7/4/eb0819d5f6174fe5fea6a4fc35408ad8.png.webp'), w('0/0/b/8447a9282300bd1cb43ae162da6404c7.png.webp'),
    w('8/f/2/8b7ead17968f2ce4d971aab4b0b71064.png.webp'), w('3/a/1/2a257743f23a1e0b6a338ca1afc94f7f.png.webp'), w('0/9/d/8edf178d3e09d6352fd5324ea954a8ae.png.webp'),
    j('1/7/a/19d88a456017ac782989aef62af4bb01.png.jpg'), j('f/1/0/947d761e2ff100453fa8ade6fe49c75c.png.jpg'), j('0/0/9/396cbcd89600950d9a9ddb981c8431c7.png.jpg'),
    j('2/f/7/94fc86cf5d2f725d22a2afdce0132516.jpg.jpg'), j('8/c/1/f2f8a529a78c173eb5183ff924b0e28f.jpg.jpg'), j('3/c/5/7363a885be3c5be30ce8ccd78aa3ea5b.png.jpg'),
    j('c/f/4/b78f378af0cf4060da76dbc5a4d2d0be.png.jpg'), j('6/7/1/bb9d7a8e42671f013c895d7e2f949951.jpg.jpg'), j('6/5/4/777fb51586654d56b72c00fc8998e5c2.png.jpg'),
    j('b/9/c/302aff41f8b9cebdfb52242dc5defc9c.png.jpg'), j('0/0/b/aa14cb74a800b5a140e9cce7ef4db8d2.png.jpg'), j('4/4/1/f7ed943da044179e7de89b06062c3a6e.png.jpg'),
    j('7/0/0/64328a7947700353516d095719d1387e.png.jpg'), j('2/a/8/0c8c2dbcef2a8ab9951cca89fbbd887b.png.jpg'), j('1/2/c/9238c737d812c4b798a1c2fd8bbaccd7.png.jpg'),
    j('a/5/0/5f8f547aa6a50ed277e377357d1db5f3.png.jpg'), j('3/f/6/1db433ba493f6956d0cb6f338921efd7.png.jpg'), j('3/7/f/27d5f1eedb37fc24df31118363c029af.png.jpg'),
    j('5/1/3/86395641db5138d701438b9d623d9fa7.jpg.jpg'), j('6/4/6/afc59e1989646987b7e168b1fe79b89a.jpg.jpg'), j('e/9/d/c4ab3735dbe9d01dda1b02312d78412f.jpg.jpg'),
    j('a/8/7/a9cd8e5c65a87c380724dfc8524a4482.jpg.jpg'), j('6/c/7/a990c9fe526c78006d8f0658c76cc409.png.jpg'), j('e/8/c/69fafb7961e8c98f7a772224db264cbf.jpg.jpg'),
    j('0/e/a/26a89dd80d0eaec0c6350257560a5914.jpg.jpg'), j('1/7/7/0f875e2b5a1779df8007a0404a9ca0e3.jpg.jpg'), j('0/d/f/3933895af60df808777a9a8b8c65feef.jpg.jpg'),
  ],
  3: [
    w('0/c/e/4c497dea9a0cef34be4bdbabf1c64d37.jpg.webp'), w('1/2/c/acb02c900b12cb08d6762ca0dcfbd2e9.jpg.webp'), w('5/5/7/6dfc2bad555573a3c047afa274b79314.jpg.webp'),
    w('5/5/8/f26916a71b55888650de8bc13a64bd76.jpg.webp'), w('5/a/1/5e143e19af5a1882ef985c660a926539.jpg.webp'), w('3/b/7/72764bf1d73b7e626a8f45234aa0bb4e.jpg.webp'),
    j('e/d/b/cfc3edcc40edbac6f2c111012f657934.png.jpg'), j('4/5/2/e18352473a452c25eb8e84e910122ca5.jpg.jpg'), j('e/b/d/2745fc9f74ebdc8bea79f75bbb4cc1a4.jpg.jpg'),
    j('8/5/8/68d2f95e7a858823e5592af96aa96d77.jpg.jpg'), j('9/4/2/a50f00625a94231e0d434b7b22637071.jpg.jpg'), j('6/2/9/260dabe2c7629efedfbd2918cc7e43e1.jpg.jpg'),
    j('b/1/6/79feff7c24b16eb16132ebb5693a9815.png.jpg'), j('2/6/2/e998613e96262fd42afdefcac90b2e8f.png.jpg'), j('d/8/f/832b7e9206d8f25059bd550c4eac5ccb.jpg.jpg'),
    j('7/a/9/79316d35397a93598f446a0149d8729c.jpg.jpg'), j('c/f/3/02d0ca15d4cf3d75189ac3cf41d7de3b.png.jpg'), j('3/1/6/a62293baf131632b1abd9666c1230820.jpg.jpg'),
    j('c/2/c/db606c675dc2cfe64931f017b75dd863.jpg.jpg'), j('a/2/f/b607c29a44a2fe7277bb1653fdad2a71.jpg.jpg'), j('5/a/c/2a136964935ac7a2e80396ef45f97b4d.jpg.jpg'),
    j('f/9/5/d10f594981f95573760eb7e69b31d708.jpg.jpg'), j('7/8/6/0dc461f4fd786137da32329ed86593cb.png.jpg'), j('9/c/9/1d19a66e469c9e5b98e9a15e62fbf7a4.jpg.jpg'),
    j('b/0/1/73ceff04d6b01ef70bfa638c166720cd.png.jpg'),
  ],
};
