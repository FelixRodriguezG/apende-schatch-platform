/**
 * Block review cards (/fichas/, artboard design/fichas-bloques/01-album-cromos):
 * every distinct Scratch block the curriculum (./lessons.ts) teaches.
 *
 * `labels` lists the exact lesson labels that are this block (for example
 * every «sumar a …» variable). A variable's round block and a call to one of
 * the child's own blocks match their card whatever their name
 * (src/lib/blocks.ts, cardsForBlock). The lesson that first teaches a card is not
 * stored here: src/lib/blocks.ts derives it from the curriculum.
 * Ids are stable: /fichas/#<id> links (design/estructuras) point at them.
 */
import type { BlockCategory, BlockPart, BlockShape } from './lessons.ts';

/** Scratch palette order: the album pages follow it; extensions come last. */
export const paletteOrder: BlockCategory[] = [
  'motion', 'looks', 'sound', 'events', 'control', 'sensing', 'operators', 'variables', 'myblocks', 'music',
];

/** How a sprite is drawn in the effect strip. */
export type FxPose = 'faded' | 'turn' | 'back' | 'up' | 'small' | 'big' | 'tint';

/**
 * Piece of the tiny effect drawing: an official sprite or backdrop
 * (./assets.ts id, `costume` 1 = its second costume), a decorative icon,
 * a word tag, a speech bubble or a keyboard key.
 */
export type FxPart =
  | { sprite: string; costume?: number; pose?: FxPose }
  | { icon: string }
  | { word: string }
  | { bubble: string }
  | { key: string };

export interface BlockCard {
  id: string;
  category: BlockCategory;
  shape: BlockShape;
  /** The block as drawn on the card. */
  parts: BlockPart[];
  /** Exact `label`s in ./lessons.ts that are this block. */
  labels: string[];
  /** "Qué hace", for a 7-year-old: one very short line. */
  does: string;
  fx: FxPart[];
  /** The effect drawing described for screen readers. */
  fxLabel: string;
}

const cat = { sprite: 'gato' };
const arrow = { icon: '➡' };

export const blockCards: BlockCard[] = [
  // Movimiento
  {
    id: 'move', category: 'motion', shape: 'stack', parts: ['mover', { input: '10' }, 'pasos'],
    labels: ['mover 10 pasos'],
    does: 'El gato camina un poquito.',
    fx: [{ sprite: 'gato', pose: 'faded' }, arrow, cat], fxLabel: 'El gato avanza hacia delante',
  },
  {
    id: 'turn', category: 'motion', shape: 'stack',
    parts: ['girar', { icon: '↻', name: 'a la derecha' }, { input: '15' }, 'grados'],
    labels: ['girar ↻ 15 grados'],
    does: 'El gato gira un poquito.',
    fx: [cat, { icon: '↻' }, { sprite: 'gato', pose: 'turn' }], fxLabel: 'El gato gira un poco',
  },
  {
    id: 'goto', category: 'motion', shape: 'stack', parts: ['ir a x:', { input: '0' }, 'y:', { input: '0' }],
    labels: ['ir a x: 0 y: 0'],
    does: 'El gato salta a ese sitio.',
    fx: [{ sprite: 'gato', pose: 'faded' }, arrow, { word: '🎯 x: 0 y: 0' }, cat], fxLabel: 'El gato salta al centro',
  },
  {
    id: 'bounce', category: 'motion', shape: 'stack', parts: ['rebotar si toca un borde'],
    labels: ['rebotar si toca un borde'],
    does: 'Si toca el borde, se da la vuelta.',
    fx: [{ icon: '🧱' }, { sprite: 'gato', pose: 'back' }, { icon: '↩' }],
    fxLabel: 'El gato llega a la pared y se da la vuelta',
  },
  {
    id: 'point-direction', category: 'motion', shape: 'stack', parts: ['apuntar en dirección', { input: '90' }],
    labels: ['apuntar en dirección 90'],
    does: 'El gato mira hacia ese lado.',
    fx: [{ word: '🧭 90' }, arrow, cat], fxLabel: 'Noventa: el gato mira a la derecha',
  },
  {
    id: 'point-towards', category: 'motion', shape: 'stack',
    parts: ['apuntar hacia', { input: 'puntero del ratón ▾' }],
    labels: ['apuntar hacia puntero del ratón'],
    does: 'El gato mira hacia el ratón.',
    fx: [cat, arrow, { icon: '🖱️' }], fxLabel: 'El gato mira hacia el puntero del ratón',
  },
  {
    id: 'random', category: 'motion', shape: 'stack', parts: ['ir a', { input: 'posición aleatoria ▾' }],
    labels: ['ir a posición aleatoria'],
    does: 'Salta a un sitio cualquiera.',
    fx: [{ sprite: 'manzana', pose: 'faded' }, { icon: '🎲' }, { sprite: 'manzana' }],
    fxLabel: 'La manzana aparece en otro sitio al azar',
  },
  {
    id: 'changey', category: 'motion', shape: 'stack', parts: ['cambiar y por', { input: '10' }],
    labels: ['cambiar y por 10', 'cambiar y por velocidad y'],
    does: 'Sube un poquito hacia arriba.',
    fx: [{ sprite: 'gato', pose: 'faded' }, { icon: '⬆' }, { sprite: 'gato', pose: 'up' }],
    fxLabel: 'El gato sube un poco',
  },
  {
    id: 'changex', category: 'motion', shape: 'stack', parts: ['cambiar x por', { input: '10' }],
    labels: ['cambiar x por 10'],
    does: 'Va un poquito hacia la derecha.',
    fx: [{ sprite: 'cohete', pose: 'faded' }, arrow, { sprite: 'cohete' }],
    fxLabel: 'El cohete va un poco a la derecha',
  },
  {
    id: 'glide', category: 'motion', shape: 'stack',
    parts: ['deslizar en', { input: '1' }, 'segs a x:', { input: '0' }, 'y:', { input: '0' }],
    labels: ['deslizar en 2 segs a x: -240 y: -120'],
    does: 'Va despacito hasta ese sitio.',
    fx: [{ sprite: 'rocas', pose: 'faded' }, arrow, { word: '⏱ 2 s' }, { sprite: 'rocas' }],
    fxLabel: 'La roca se desliza despacito hasta otro sitio',
  },
  // Apariencia
  {
    id: 'costume', category: 'looks', shape: 'stack', parts: ['siguiente disfraz'],
    labels: ['siguiente disfraz'],
    does: 'El gato cambia de dibujo.',
    fx: [cat, arrow, { sprite: 'gato', costume: 1 }], fxLabel: 'Disfraz 1, después disfraz 2',
  },
  {
    id: 'say', category: 'looks', shape: 'stack',
    parts: ['decir', { input: '¡Hola!' }, 'durante', { input: '2' }, 'segundos'],
    labels: ['decir ¡Hola! durante 2 segundos', 'decir ¡Feliz Navidad! durante 2 segundos'],
    does: 'Sale un bocadillo un ratito.',
    fx: [cat, { bubble: '¡Hola!' }, { word: '⏱ 2 s' }], fxLabel: 'El gato dice hola dos segundos',
  },
  {
    id: 'think', category: 'looks', shape: 'stack', parts: ['pensar', { input: 'Mmm…' }],
    labels: ['pensar Mmm…'],
    does: 'Sale una nube de pensar.',
    fx: [{ sprite: 'loro' }, { bubble: '💭 Mmm…' }], fxLabel: 'El loro piensa Mmm',
  },
  {
    id: 'size', category: 'looks', shape: 'stack', parts: ['cambiar tamaño por', { input: '10' }],
    labels: ['cambiar tamaño por 10'],
    does: 'Se hace más grande.',
    fx: [{ sprite: 'mariposa', pose: 'small' }, arrow, { sprite: 'mariposa', pose: 'big' }],
    fxLabel: 'La mariposa crece',
  },
  {
    id: 'set-size', category: 'looks', shape: 'stack', parts: ['fijar tamaño al', { input: '100' }, '%'],
    labels: ['fijar tamaño al 100 %'],
    does: 'Vuelve a su tamaño normal.',
    fx: [{ sprite: 'mariposa', pose: 'big' }, arrow, { sprite: 'mariposa' }, { word: '📏 100 %' }],
    fxLabel: 'La mariposa vuelve a su tamaño normal',
  },
  {
    id: 'effect', category: 'looks', shape: 'stack',
    parts: ['cambiar efecto', { input: 'color ▾' }, 'por', { input: '25' }],
    labels: ['cambiar efecto color por 25'],
    does: 'Cambia de color.',
    fx: [{ sprite: 'mariposa' }, arrow, { sprite: 'mariposa', pose: 'tint' }], fxLabel: 'La mariposa cambia de color',
  },
  {
    id: 'backdrop', category: 'looks', shape: 'stack', parts: ['cambiar fondo a', { input: 'Playa ▾' }],
    labels: ['cambiar fondo a Playa'],
    does: 'Cambia el dibujo del fondo.',
    fx: [{ sprite: 'bosque' }, arrow, { sprite: 'playa' }], fxLabel: 'El fondo pasa del bosque a la playa',
  },
  {
    id: 'hide', category: 'looks', shape: 'stack', parts: ['esconder'],
    labels: ['esconder'],
    does: 'El objeto desaparece.',
    fx: [{ sprite: 'regalo' }, arrow, { word: '💨 ¡no se ve!' }], fxLabel: 'El regalo se esconde',
  },
  {
    id: 'show', category: 'looks', shape: 'stack', parts: ['mostrar'],
    labels: ['mostrar'],
    does: 'El objeto aparece otra vez.',
    fx: [{ word: '💨' }, arrow, { sprite: 'regalo' }, { word: '¡aquí está!' }], fxLabel: 'El regalo aparece',
  },
  // Sonido
  {
    id: 'play-sound', category: 'sound', shape: 'stack',
    parts: ['tocar sonido', { input: 'Miau ▾' }, 'hasta que termine'],
    labels: ['tocar sonido Miau hasta que termine'],
    does: 'Suena y espera a que acabe.',
    fx: [cat, { word: '🎵 ¡Miaaau!' }, { word: '⏳ y luego sigue' }],
    fxLabel: 'El gato maúlla entero y después sigue',
  },
  {
    id: 'start-sound', category: 'sound', shape: 'stack', parts: ['iniciar sonido', { input: 'Miau ▾' }],
    labels: ['iniciar sonido Miau'],
    does: 'Suena y sigue sin esperar.',
    fx: [cat, { word: '🎵 ¡Miau!' }, { word: '🏃 a la vez' }], fxLabel: 'El gato maúlla y a la vez sigue',
  },
  // Eventos
  {
    id: 'flag', category: 'events', shape: 'hat', parts: ['al hacer clic en', { icon: '🏁', name: 'bandera verde' }],
    labels: ['al hacer clic en 🏁'],
    does: 'Pulsas 🏁 y el programa empieza.',
    fx: [{ icon: '🏁' }, arrow, cat, { word: '¡vamos!' }], fxLabel: 'Pulsas la bandera y el gato empieza',
  },
  {
    id: 'key', category: 'events', shape: 'hat', parts: ['al presionar tecla', { input: 'espacio ▾' }],
    labels: ['al presionar tecla flecha derecha', 'al presionar tecla espacio', 'al presionar tecla a'],
    does: 'Pulsas una tecla y empieza.',
    fx: [{ key: 'espacio' }, arrow, cat, { word: '¡vamos!' }], fxLabel: 'Pulsas espacio y el gato empieza',
  },
  {
    id: 'clickme', category: 'events', shape: 'hat', parts: ['al hacer clic en este objeto'],
    labels: ['al hacer clic en este objeto'],
    does: 'Pinchas el objeto y empieza.',
    fx: [{ icon: '👆' }, { sprite: 'globo' }, { word: '💥 ¡pum!' }], fxLabel: 'Pinchas el globo y explota',
  },
  {
    id: 'broadcast', category: 'events', shape: 'stack', parts: ['enviar', { input: 'mensaje1 ▾' }],
    labels: ['enviar mensaje1'],
    does: 'Manda un aviso a los demás.',
    fx: [cat, { icon: '📨' }, { sprite: 'loro' }], fxLabel: 'El gato manda un aviso al loro',
  },
  {
    id: 'receive', category: 'events', shape: 'hat', parts: ['al recibir', { input: 'mensaje1 ▾' }],
    labels: ['al recibir mensaje1'],
    does: 'Llega el aviso y empieza.',
    fx: [{ icon: '📨' }, arrow, { sprite: 'loro' }, { word: '¡voy!' }], fxLabel: 'Al loro le llega el aviso y empieza',
  },
  // Control
  {
    id: 'repeat', category: 'control', shape: 'c-block', parts: ['repetir', { input: '10' }],
    labels: ['repetir'],
    does: 'Hace lo de dentro 10 veces.',
    fx: [{ icon: '🔁' }, { word: '× 10' }], fxLabel: 'Lo de dentro, diez veces',
  },
  {
    id: 'forever', category: 'control', shape: 'c-block', parts: ['por siempre'],
    labels: ['por siempre'],
    does: 'Hace lo de dentro sin parar.',
    fx: [{ icon: '🔁' }, { word: '♾ sin parar' }], fxLabel: 'Lo de dentro, sin parar nunca',
  },
  {
    id: 'wait', category: 'control', shape: 'stack', parts: ['esperar', { input: '1' }, 'segundos'],
    labels: ['esperar 1 segundos'],
    does: 'Se para un ratito y luego sigue.',
    fx: [cat, { word: '⏱ 1 s' }, arrow, cat], fxLabel: 'El gato espera un segundo y sigue',
  },
  {
    id: 'if', category: 'control', shape: 'c-block', parts: ['si', { hex: '' }, 'entonces'],
    labels: ['si … entonces'],
    does: 'Solo lo hace si pasa algo.',
    fx: [{ word: '✅ sí ➡ lo hace' }, { word: '❌ no ➡ nada' }], fxLabel: 'Si pasa, lo hace; si no, nada',
  },
  {
    id: 'repeatuntil', category: 'control', shape: 'c-block', parts: ['repetir hasta que', { hex: '' }],
    labels: ['repetir hasta que'],
    does: 'Repite hasta que pase algo.',
    fx: [{ icon: '🔁' }, { word: '❌ otra vez' }, { word: '✅ ¡para!' }],
    fxLabel: 'Repite mientras no pasa; cuando pasa, para',
  },
  {
    id: 'waituntil', category: 'control', shape: 'stack', parts: ['esperar hasta que', { hex: '' }],
    labels: ['esperar hasta que'],
    does: 'Espera hasta que pase algo.',
    fx: [cat, { word: '⏳ … ✅' }, arrow, cat], fxLabel: 'El gato espera a que pase algo y sigue',
  },
  {
    id: 'stop', category: 'control', shape: 'cap', parts: ['detener', { input: 'todos ▾' }],
    labels: ['detener todos'],
    does: 'Para todo el programa.',
    fx: [cat, arrow, { word: '🛑 ¡fin!' }], fxLabel: 'Todo se para',
  },
  {
    id: 'ifelse', category: 'control', shape: 'c-else', parts: ['si', { hex: '' }, 'entonces'],
    labels: ['si … si no'],
    does: 'Si pasa, una cosa; si no, otra.',
    fx: [{ word: '✅ sí ➡ esto' }, { word: '❌ no ➡ lo otro' }], fxLabel: 'Si pasa, hace esto; si no, hace lo otro',
  },
  {
    id: 'clone', category: 'control', shape: 'stack', parts: ['crear clon de', { input: 'mí mismo ▾' }],
    labels: ['crear clon de mí mismo', 'crear clon de Rayo'],
    does: 'Hace una copia del objeto.',
    fx: [{ sprite: 'estrella' }, arrow, { sprite: 'estrella' }, { sprite: 'estrella' }],
    fxLabel: 'Una estrella se copia y ahora hay dos',
  },
  {
    id: 'clonestart', category: 'control', shape: 'hat', parts: ['al comenzar como clon'],
    labels: ['al comenzar como clon'],
    does: 'La copia empieza a moverse aquí.',
    fx: [{ word: '🆕 copia' }, arrow, { sprite: 'estrella' }, { icon: '⬇' }], fxLabel: 'La copia nueva empieza a caer',
  },
  {
    id: 'deleteclone', category: 'control', shape: 'cap', parts: ['eliminar este clon'],
    labels: ['eliminar este clon'],
    does: 'La copia desaparece.',
    fx: [{ sprite: 'estrella' }, arrow, { word: '💨 ¡puf!' }], fxLabel: 'La copia de la estrella desaparece',
  },
  // Sensores
  {
    id: 'touching', category: 'sensing', shape: 'boolean', parts: ['¿tocando', { input: 'borde ▾' }, '?'],
    labels: ['¿tocando borde?', '¿tocando puntero del ratón?', '¿tocando Cuenco?', '¿tocando Cangrejo?', '¿tocando Rocas?'],
    does: 'Pregunta: ¿toca eso? Sí o no.',
    fx: [cat, { icon: '🧱' }, { word: '✅ sí' }], fxLabel: 'El gato toca la pared: sí',
  },
  {
    id: 'touching-color', category: 'sensing', shape: 'boolean',
    parts: ['¿tocando el color', { icon: '🟦', name: 'azul' }, '?'],
    labels: ['¿tocando el color …?'],
    does: '¿Toca ese color? Sí o no.',
    fx: [{ sprite: 'murcielago' }, { icon: '🟦' }, { word: '✅ sí' }], fxLabel: 'El murciélago toca la pared azul: sí',
  },
  {
    id: 'key-pressed', category: 'sensing', shape: 'boolean', parts: ['¿tecla', { input: 'espacio ▾' }, 'presionada?'],
    labels: ['¿tecla espacio presionada?'],
    does: '¿Estás pulsando esa tecla? Sí o no.',
    fx: [{ key: 'espacio' }, { word: '✅ sí' }], fxLabel: 'Pulsas espacio: sí',
  },
  {
    id: 'ask', category: 'sensing', shape: 'stack', parts: ['preguntar', { input: '¿Cómo te llamas?' }, 'y esperar'],
    labels: ['preguntar … y esperar'],
    does: 'Hace una pregunta y espera.',
    fx: [cat, { bubble: '¿2 + 2?' }, { word: '⌨️ …' }], fxLabel: 'El gato pregunta y espera a que escribas',
  },
  {
    id: 'answer', category: 'sensing', shape: 'reporter', parts: ['respuesta'],
    labels: ['respuesta'],
    does: 'Guarda lo que escribiste.',
    fx: [{ word: '⌨️ 4' }, arrow, { word: 'respuesta = 4' }], fxLabel: 'Escribes 4 y la respuesta es 4',
  },
  // Operadores
  {
    id: 'pick-random', category: 'operators', shape: 'reporter',
    parts: ['número aleatorio entre', { input: '1' }, 'y', { input: '10' }],
    labels: ['número aleatorio entre 1 y 10'],
    does: 'Elige un número al azar.',
    fx: [{ icon: '🎲' }, arrow, { word: '7' }], fxLabel: 'Sale un número al azar: siete',
  },
  {
    id: 'and', category: 'operators', shape: 'boolean', parts: [{ hex: '' }, 'y', { hex: '' }],
    labels: ['… y …'],
    does: 'Sí, solo si pasan las dos cosas.',
    fx: [{ word: '✅ y ✅ ➡ ✅' }, { word: '✅ y ❌ ➡ ❌' }], fxLabel: 'Las dos sí: sí. Una no: no',
  },
  {
    id: 'or', category: 'operators', shape: 'boolean', parts: [{ hex: '' }, 'o', { hex: '' }],
    labels: ['… o …'],
    does: 'Sí, si pasa una de las dos.',
    fx: [{ word: '✅ o ❌ ➡ ✅' }, { word: '❌ o ❌ ➡ ❌' }], fxLabel: 'Una sí: sí. Ninguna: no',
  },
  {
    id: 'greater', category: 'operators', shape: 'boolean', parts: [{ input: ' ' }, '>', { input: '50' }],
    labels: ['… > …'],
    does: '¿Es más grande? Sí o no.',
    fx: [{ word: '7 > 3' }, arrow, { word: '✅ sí' }], fxLabel: 'Siete es más grande que tres: sí',
  },
  {
    id: 'less', category: 'operators', shape: 'boolean', parts: [{ input: ' ' }, '<', { input: '50' }],
    labels: ['… < …'],
    does: '¿Es más pequeño? Sí o no.',
    fx: [{ word: '2 < 5' }, arrow, { word: '✅ sí' }], fxLabel: 'Dos es más pequeño que cinco: sí',
  },
  {
    id: 'equals', category: 'operators', shape: 'boolean', parts: [{ input: ' ' }, '=', { input: '50' }],
    labels: ['… = …'],
    does: '¿Son iguales? Sí o no.',
    fx: [{ word: '4 = 4' }, arrow, { word: '✅ sí' }], fxLabel: 'Cuatro es igual a cuatro: sí',
  },
  // Variables
  {
    id: 'setvar', category: 'variables', shape: 'stack',
    parts: ['dar a', { input: 'puntos ▾' }, 'el valor', { input: '0' }],
    labels: ['dar a puntos el valor 0'],
    does: 'Pone los puntos en 0.',
    fx: [{ word: '🏆 7' }, arrow, { word: '🏆 0' }], fxLabel: 'Los puntos pasan de 7 a 0',
  },
  {
    id: 'score', category: 'variables', shape: 'stack', parts: ['sumar a', { input: 'puntos ▾' }, { input: '1' }],
    labels: ['sumar a puntos 1', 'sumar a tiempo -1', 'sumar a vidas -1', 'sumar a velocidad y -1', 'sumar a largo 1'],
    does: 'Los puntos suben 1.',
    fx: [{ word: '🏆 3' }, arrow, { word: '🏆 4' }], fxLabel: 'Los puntos pasan de 3 a 4',
  },
  {
    id: 'list-add', category: 'variables', shape: 'stack',
    parts: ['añadir', { input: 'cosa' }, 'a', { input: 'preguntas ▾' }],
    labels: ['añadir … a preguntas'],
    does: 'Mete una cosa en la lista.',
    fx: [{ word: 'cosa' }, arrow, { word: '📋 1. … 2. cosa' }], fxLabel: 'La cosa se apunta al final de la lista',
  },
  {
    id: 'variable', category: 'variables', shape: 'reporter', parts: ['largo'],
    labels: ['vidas', 'largo'],
    does: 'Usa el número que guarda la variable.',
    fx: [{ sprite: 'serpiente' }, { word: '📏 largo = 3' }], fxLabel: 'La serpiente mide tres: largo vale 3',
  },
  // Mis bloques
  {
    id: 'define', category: 'myblocks', shape: 'hat', parts: ['definir', { input: 'siguiente nivel' }],
    labels: ['definir siguiente nivel', 'definir aletear'],
    does: 'Inventas un bloque nuevo.',
    fx: [{ icon: '🧩' }, { word: '✨ ¡bloque nuevo!' }], fxLabel: 'Inventas un bloque nuevo',
  },
  {
    id: 'myblock', category: 'myblocks', shape: 'stack', parts: ['siguiente nivel'],
    labels: ['siguiente nivel'],
    does: 'Usa el bloque que inventaste.',
    fx: [{ icon: '🧩' }, arrow, { word: '🏰 nivel 2' }], fxLabel: 'Tu bloque pasa al nivel 2',
  },
  // Música (extensión)
  {
    id: 'instrument', category: 'music', shape: 'stack', parts: ['fijar instrumento a', { input: '(1) Piano ▾' }],
    labels: ['fijar instrumento a (1) Piano'],
    does: 'Elige con qué instrumento suena.',
    fx: [{ sprite: 'teclado' }, { word: '🎹 Piano' }], fxLabel: 'Ahora suena como un piano',
  },
  {
    id: 'note', category: 'music', shape: 'stack',
    parts: ['tocar nota', { input: '60' }, 'durante', { input: '0.25' }, 'pulsos'],
    labels: ['tocar nota 60 durante 0.25 pulsos'],
    does: 'Toca una nota de música.',
    fx: [{ sprite: 'teclado' }, { word: '🎵 do' }], fxLabel: 'El teclado toca la nota do',
  },
];
