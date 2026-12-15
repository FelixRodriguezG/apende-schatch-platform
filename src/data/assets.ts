/**
 * Sprites and backdrops from the official Scratch library used by the lessons.
 *
 * Scratch assets from the Scratch library, Scratch Foundation, CC BY-SA 2.0;
 * Scratch Cat is a trademark of the Scratch Foundation.
 *
 * Files live in public/scratch/ and were downloaded unchanged from
 * https://cdn.assets.scratch.mit.edu/internalapi/asset/<md5ext>/get/ using the
 * md5ext listed in scratch-gui/src/lib/libraries/sprites.json and backdrops.json.
 */
export type AssetKind = 'sprite' | 'backdrop';

export interface ScratchAsset {
  id: string;
  /** Spanish name shown to the child. */
  name: string;
  kind: AssetKind;
  /** First costume (or the backdrop), under /scratch/. */
  file: string;
  /** Further costumes used by the lessons, under /scratch/. */
  costumes?: string[];
  /** Name in the Scratch library and asset id (md5ext) of `file`. */
  library: { name: string; md5ext: string };
}

export const assets: ScratchAsset[] = [
  {
    id: 'gato', name: 'Gato', kind: 'sprite', file: '/scratch/cat-a.svg', costumes: ['/scratch/cat-b.svg'],
    library: { name: 'Cat', md5ext: 'bcf454acf82e4504149f7ffe07081dbc.svg' },
  },
  {
    id: 'loro', name: 'Loro', kind: 'sprite', file: '/scratch/parrot-a.svg',
    library: { name: 'Parrot', md5ext: '082f371c206f07d20e53595a9c69cc22.svg' },
  },
  {
    id: 'perro', name: 'Perro', kind: 'sprite', file: '/scratch/dog2-a.svg',
    library: { name: 'Dog2', md5ext: '66b435d333f34d02d5ae49a598bcc5b3.svg' },
  },
  {
    id: 'mariposa', name: 'Mariposa', kind: 'sprite', file: '/scratch/butterfly1-a.svg',
    library: { name: 'Butterfly 1', md5ext: 'fe98df7367e314d9640bfaa54fc239be.svg' },
  },
  {
    id: 'manzana', name: 'Manzana', kind: 'sprite', file: '/scratch/apple.svg',
    library: { name: 'Apple', md5ext: '3826a4091a33e4d26f87a2fac7cf796b.svg' },
  },
  {
    id: 'cuenco', name: 'Cuenco', kind: 'sprite', file: '/scratch/bowl-a.svg',
    library: { name: 'Bowl', md5ext: 'd147f16e3e2583719c073ac5b55fe3ca.svg' },
  },
  {
    id: 'globo', name: 'Globo', kind: 'sprite', file: '/scratch/balloon1-a.svg',
    library: { name: 'Balloon1', md5ext: 'd7974f9e15000c16222f94ee32d8227a.svg' },
  },
  {
    id: 'rocas', name: 'Rocas', kind: 'sprite', file: '/scratch/rocks.svg',
    library: { name: 'Rocks', md5ext: '55426ccbb5c49b1526e53586943f3ec3.svg' },
  },
  {
    id: 'pez', name: 'Pez', kind: 'sprite', file: '/scratch/fish-a.svg',
    library: { name: 'Fish', md5ext: 'a9b3d163756621f8395592ad77fb9369.svg' },
  },
  {
    id: 'cangrejo', name: 'Cangrejo', kind: 'sprite', file: '/scratch/crab-a.svg',
    library: { name: 'Crab', md5ext: 'f7cdd2acbc6d7559d33be8675059c79e.svg' },
  },
  {
    id: 'murcielago', name: 'Murciélago', kind: 'sprite', file: '/scratch/bat-a.svg',
    library: { name: 'Bat', md5ext: '4e4ced87ed37ee66c758bba077e0eae6.svg' },
  },
  {
    id: 'estrella', name: 'Estrella', kind: 'sprite', file: '/scratch/star.svg',
    library: { name: 'Star', md5ext: '551629f2a64c1f3703e57aaa133effa6.svg' },
  },
  {
    id: 'cohete', name: 'Cohete', kind: 'sprite', file: '/scratch/rocketship-a.svg',
    library: { name: 'Rocketship', md5ext: '525c06ceb3a351244bcd810c9ba951c7.svg' },
  },
  {
    id: 'pelota', name: 'Pelota', kind: 'sprite', file: '/scratch/ball-a.svg',
    library: { name: 'Ball', md5ext: '3c6241985b581284ec191f9d1deffde8.svg' },
  },
  {
    id: 'paleta', name: 'Paleta', kind: 'sprite', file: '/scratch/paddle.svg',
    library: { name: 'Paddle', md5ext: '15864fac7d38bb94c1ec3a199de96c26.svg' },
  },
  {
    id: 'teclado', name: 'Teclado', kind: 'sprite', file: '/scratch/keyboard-a.svg',
    library: { name: 'Keyboard', md5ext: '0ad880b5e829578832c8927b3f6ef7f8.svg' },
  },
  {
    id: 'muneco-de-nieve', name: 'Muñeco de nieve', kind: 'sprite', file: '/scratch/snowman.svg',
    library: { name: 'Snowman', md5ext: '0f109df620f935b94cb154101e6586d4.svg' },
  },
  {
    id: 'regalo', name: 'Regalo', kind: 'sprite', file: '/scratch/gift-a.svg',
    library: { name: 'Gift', md5ext: '0fdd104de718c5fc4a65da429468bdbd.svg' },
  },
  {
    id: 'reno', name: 'Reno', kind: 'sprite', file: '/scratch/reindeer.svg',
    library: { name: 'Reindeer', md5ext: '60993a025167e7886736109dca5d55e2.svg' },
  },
  {
    id: 'dinosaurio', name: 'Dinosaurio', kind: 'sprite', file: '/scratch/dinosaur4-a.svg',
    library: { name: 'Dinosaur4', md5ext: 'a98e3f93853513e7c00bab4c61752312.svg' },
  },
  {
    id: 'robot', name: 'Robot', kind: 'sprite', file: '/scratch/robot-a.svg',
    library: { name: 'Robot', md5ext: '89679608327ad572b93225d06fe9edda.svg' },
  },
  {
    id: 'rayo', name: 'Rayo', kind: 'sprite', file: '/scratch/lightning.svg',
    library: { name: 'Lightning', md5ext: '0ddd3a05a330925bcd2d048908ed40b8.svg' },
  },
  {
    id: 'serpiente', name: 'Serpiente', kind: 'sprite', file: '/scratch/snake-a.svg',
    library: { name: 'Snake', md5ext: 'f0e6ebdbdc8571b42f8a48cc2aed3042.svg' },
  },
  {
    id: 'bosque', name: 'Bosque', kind: 'backdrop', file: '/scratch/forest.png',
    library: { name: 'Forest', md5ext: '92968ac16b2f0c3f7835a6dacd172c7b.png' },
  },
  {
    id: 'playa', name: 'Playa', kind: 'backdrop', file: '/scratch/beach-malibu.png',
    library: { name: 'Beach Malibu', md5ext: '050615fe992a00d6af0e664e497ebf53.png' },
  },
  {
    id: 'jungla', name: 'Jungla', kind: 'backdrop', file: '/scratch/jungle.png',
    library: { name: 'Jungle', md5ext: 'f4f908da19e2753f3ed679d7b37650ca.png' },
  },
  {
    id: 'castillo', name: 'Castillo', kind: 'backdrop', file: '/scratch/castle-1.png',
    library: { name: 'Castle 1', md5ext: 'e1914ed7917267f1c2ef2b48004cade9.png' },
  },
  {
    id: 'invierno', name: 'Invierno', kind: 'backdrop', file: '/scratch/winter.svg',
    library: { name: 'Winter', md5ext: '5fa9385a60b904672d0e46e9d768bb32.svg' },
  },
  {
    id: 'desierto', name: 'Desierto', kind: 'backdrop', file: '/scratch/desert.png',
    library: { name: 'Desert', md5ext: 'd98a9526a34890cf4bad11b5409eae2a.png' },
  },
  {
    id: 'espacio', name: 'Espacio', kind: 'backdrop', file: '/scratch/space.png',
    library: { name: 'Space', md5ext: '84208d9a3718ec3c9fc5a32a792fa1d0.png' },
  },
];

const byId = new Map(assets.map((asset) => [asset.id, asset]));

/** Catalog entry of an asset id; throws for unknown ids so typos fail the build. */
export function assetById(id: string): ScratchAsset {
  const asset = byId.get(id);
  if (!asset) throw new Error(`Unknown Scratch asset: ${id}`);
  return asset;
}
