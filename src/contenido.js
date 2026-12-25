// Todo el contenido del juego: cultivos, objetos, lugares, gente y textos. Sin lógica.
export const FAM = {
  fuego:  { name: 'Fuego',  rumbo: 'este',  dir: [1, 0],  color: '#e8694a' },
  sol:    { name: 'Sol',    rumbo: 'sur',   dir: [0, 1],  color: '#f0b03a' },
  lluvia: { name: 'Lluvia', rumbo: 'oeste', dir: [-1, 0], color: '#4a9bdc' },
  bruma:  { name: 'Bruma',  rumbo: 'norte', dir: [0, -1], color: '#9a82dd' },
};
export const MARES = { calma: 'Mar de Calma', fuego: 'Mar de Fuego', sol: 'Mar del Sol', lluvia: 'Mar de Lluvia', bruma: 'Mar de Bruma' };

export const CULTIVOS = {
  papa:     { name: 'Papa',            fam: 'fuego',  dias: 2, w: 1,   semilla: 8,  precio: 13, e: 7,  da: [2, 3], txt: 'Cada mata da dos o tres.' },
  pimienta: { name: 'Pimienta picona', fam: 'fuego',  dias: 4, re: 2, w: 1.4, semilla: 26, precio: 26, e: 5, txt: 'Vuelve a dar cada dos días.' },
  millo:    { name: 'Millo',           fam: 'sol',    dias: 3, w: 1,   semilla: 12, precio: 32, e: 9,  sombra: 1, txt: 'Da sombra: las plantas de al lado no necesitan riego.' },
  sandia:   { name: 'Sandía',          fam: 'sol',    dias: 4, w: 1.6, semilla: 30, precio: 72, e: 24, engorda: 1, txt: 'Madura, engorda cada día que la dejes, hasta cuatro.' },
  berros:   { name: 'Berros',          fam: 'lluvia', dias: 2, w: .9,  semilla: 7,  precio: 19, e: 6,  encharca: 1, txt: 'Encharcan: riegan a las plantas de al lado.' },
  name:     { name: 'Ñame',            fam: 'lluvia', dias: 4, w: 1.2, semilla: 24, precio: 68, e: 16, pesado: 1, txt: 'Maduro pesa mucho: tira el doble.' },
  seta:     { name: 'Seta azul',       fam: 'bruma',  dias: 2, w: .9,  semilla: 9,  precio: 20, e: 5,  extiende: 1, txt: 'Se extiende sola a la tierra libre de al lado.' },
  te:       { name: 'Té de niebla',    fam: 'bruma',  dias: 4, re: 2, w: 1.4, semilla: 26, precio: 26, e: 8, txt: 'Vuelve a dar cada dos días.' },
};
export const BASICAS = ['papa', 'millo', 'berros', 'seta'];

export const COSAS = {
  madera:  { name: 'Madera',        precio: 5 },
  sal:     { name: 'Sal de roca',   precio: 16 },
  concha:  { name: 'Concha',        precio: 14 },
  platano: { name: 'Plátano',       precio: 15, e: 14 },
  hierba:  { name: 'Hierba de luz', precio: 18 },
  leche:   { name: 'Leche de cabra', precio: 24, e: 20 },
  ambar:   { name: 'Ámbar gris',    precio: 160 },
  cencerro:{ name: 'Campanilla',    precio: 0, clave: 1 },
};

// Leguas respecto al punto de partida. x: este, y: sur
export const LUGARES = {
  roque:    { name: 'Roque de la Sal', x: 8, y: 0,   r: 3.4, fam: 'fuego', visto: 'Una roca negra con charcos blancos que brillan.', gente: 'naira' },
  niebla:   { name: 'La Niebla',       x: 9, y: -12, r: 3.4, fam: 'bruma', visto: 'Un bosque dentro de una nube. Suena algo.', gente: 'ubay' },
  mediodia: { name: 'Mediodía',        x: 9, y: 12,  r: 3.4, fam: 'sol',   visto: 'Dunas, plataneras y alguien gritándole a una cabra.', gente: 'pino' },
};
export const FERIAS = [[19, 1], [1, -8], [2, 11], [18, -8], [17, 10]]; // una por semana, en bucle
export const LIMITE = 24;

export const MEJORAS = {
  regadera: { name: 'Regadera honda',  precio: 220, txt: 'Regar ya no cansa.' },
  hueco:    { name: 'Sitio para otra cabaña', precio: 420, txt: 'Cabe una tercera persona a bordo.' },
  catalejo: { name: 'Catalejo',        precio: 260, txt: 'Ves las islas desde el doble de lejos.' },
  concha:   { name: 'Caracola grande', precio: 300, txt: 'Silbas dos veces por semana en vez de una.' },
};

export const GENTE = {
  nauzet: { name: 'Don Nauzet', role: 'farero sin faro', don: 'Vende semillas de diario y compra lo que le lleves.' },
  naira: {
    name: 'Naira', role: 'salinera', casa: 'roque', don: 'Pone tus cosechas en sal: por la mañana valen casi el doble.',
    hola: ['Cuidado con los charcos. Los del borde queman; los del medio, también, pero más despacio.', 'Soy Naira. Llevo once años sacando sal de aquí y contándolo todo: charcos, sacos, barcos que no paran. Van cuatro mil doscientos doce.', 'El tuyo es el primero que para. Técnicamente no es un barco. No sé en qué columna apuntarte.'],
    pide: 'Hoy sería buen día para unas papas arrugadas. Sal tengo de sobra. Papas, ninguna desde marzo. Con cinco me arreglo.',
    need: { papa: 5 },
    gracias: ['Cinco. Las he contado dos veces porque me gustaba el resultado.', 'Mira, la salina se muere. Cada marea se lleva un charco. Yo lo sé, los charcos lo saben, y aun así aquí seguimos, disimulando.'],
    sube: '¿Tu isla tiene sitio? No te estoy pidiendo nada. Bueno, sí. Te estoy pidiendo eso.',
    abordo: ['Tres cajas, un cazo y un saco de sal. Once años caben en menos sitio del que pensaba.', 'No me despido. Las despedidas las cuento aparte y ya voy por demasiadas.'],
    no: ['Lo entiendo. Apunto: “casi”. Es una columna nueva.'],
    charla: [
      ['Tu isla respira cada nueve segundos. Lo he cronometrado. Tranquiliza más que un reloj.', 'He puesto la sal a la izquierda y el azúcar no lo he puesto, porque no hay. Vamos bien.', 'En el Roque dormía con un ojo abierto por la marea. Anoche cerré los dos. Me asusté al despertarme.'],
      ['Mi padre se fue en el barco número treinta. Por eso empecé a contar. Si paraba en alguno, quería saber en cuál.', '¿Sabes qué es lo raro de moverse? Que los números no se repiten. No sé si me gusta. Creo que sí.'],
    ],
    ev: { 'mar:lluvia': 'Lluvia. Once años esperando agua dulce y ahora me cae en la sal. Muy graciosa.', 'mar:bruma': 'Con esta niebla no puedo contar nada. Me va a dar algo.', 'mar:sol': 'Buen sol. Con dos días así te saco cuatro kilos de sal. Cuatro doscientos, si no sopla.', 'cultivo:seta': 'Hoy hay más setas que ayer. No las has plantado tú. Las he contado. ¿Quién las invita?', 'con:ubay': 'Ubay canta en cinco por ocho cuando cree que nadie escucha. Lo sé porque conté.', 'con:pino': 'Doña Pino me ha llamado “la del cuadernito”. Le he puesto una marca en el cuadernito.', feria: 'Día de feria. Regla número uno: el que mucho mira, mucho paga. Aguanta el precio, pero mírale la cara.', cabra: 'Una cabra se ha comido la página de febrero. Total, para lo que pasó en febrero.' },
  },
  ubay: {
    name: 'Ubay', role: 'músico y vigía de oído', casa: 'niebla', don: 'Oye islas que tú aún no ves y le canta a Jasconia: nada un poco más.',
    hola: ['Pisas como alguien que no ve nada. Tranquilo todo el mundo, aquí nadie ve nada.', 'Soy Ubay. Yo no veo desde que nací, así que la niebla me la han tenido que explicar. No me ha impresionado.', 'Tu isla ha llegado cantando. Bajito, una nota muy larga. ¿No la oyes? Qué pena. Es buenísima.'],
    pide: 'Me faltan tres campanillas. El viento se las llevó por el bosque. Si te acercas, suenan. Tú pon las piernas, que yo pongo el oído.',
    need: { cencerro: 3 },
    gracias: ['Las tres. Esta está medio tono baja. Siempre lo ha estado. La quiero más por eso.', 'He tocado aquí toda la vida para un bosque que no aplaude. No me quejo: tampoco silba.'],
    sube: 'Tu isla y yo desafinamos en lo mismo. Me gustaría ir a ver qué pasa. Bueno. A oír qué pasa.',
    abordo: ['¿Dónde estoy? No me lo digas. Madera, sal, tierra mojada y algo enorme que late. Ya sé dónde estoy.', 'Si oigo tierra antes que tú, te aviso. Voy a oírla antes que tú.'],
    no: ['No pasa nada. Seguiré con el bosque. Entre los dos hacemos casi un público.'],
    charla: [
      ['Los bancales suenan distinto según lo que plantes. El millo es percusión. No se lo digas a las papas.', 'Jasconia ronca en re. Llevo dos noches intentando que suba a mi. Es tozuda.', 'Hoy huele a tierra. No a la nuestra. A otra. Mira la carta, a ver.'],
      ['Me preguntan mucho si me da miedo caerme de la isla. A mí me da miedo la gente que se queda quieta.', 'He empezado una canción para ti. Tiene tres notas. Es que aún te conozco poco.'],
    ],
    ev: { 'mar:lluvia': 'Lluvia en el tejado, en las hojas y en el agua. Tres músicos y no cobro a ninguno.', 'mar:bruma': '¿Hay niebla otra vez? Avísame cuando se vaya, que yo no me entero.', 'mar:fuego': 'Aquí el aire cruje. Como si alguien pisara galletas muy lejos.', 'cultivo:millo': 'Déjame el millo hasta que esté alto, por favor. Es la única grada que he tenido.', 'con:naira': 'Naira cuenta mis canciones. Dice que llevo diecinueve. Dos eran afinar.', 'con:pino': 'Doña Pino me describe los atardeceres. Todos le parecen “una exageración”.', feria: 'Se oyen barcos. Uno trae un acordeón. Hoy va a ser un gran día o un día larguísimo.', cabra: 'La cabra bala en la bemol. Por fin alguien con criterio.' },
  },
  pino: {
    name: 'Doña Pino', role: 'cabrera', casa: 'mediodia', don: 'Trae sus cabras: dos litros de leche cada mañana.',
    hola: ['¡Quieto ahí! Tú no, el de los cuernos. Tú ven, que tienes cara de tener piernas.', 'Doña Pino. Doña, que me ha costado setenta y tres años. Y esas son Paco, Antonio y El Otro. Les puse nombre de maridos porque hacen lo mismo: comer e irse.', '¿Eso de ahí es una isla o es un bicho? Bah. Da igual. Mejor cara que mi tercer marido tiene.'],
    pide: 'Se me han escapado las tres. Ponte detrás y vete empujándolas al corral, sin correr, que se ofenden. Yo superviso.',
    need: {}, tarea: 'cabras',
    gracias: ['Las tres dentro. Ni mi segundo marido, y eso que era pastor. Mal pastor.', 'Aquí hace sol trescientos sesenta y cinco días al año. La gente dice “qué suerte”. La gente no tiene cabras.'],
    sube: 'A ver, criatura. Yo mudanzas he hecho siete. Una más en un bicho flotante me redondea la cifra. ¿Hay sitio o qué?',
    abordo: ['¡Paco, arriba! ¡Antonio, la aleta no se come! El Otro, tú sabrás lo que haces, como siempre.', 'Mi cabaña la quiero cerca del cotilleo.'],
    no: ['Tú te lo pierdes. Y la leche, también.'],
    charla: [
      ['He mirado debajo de tu cama. Nada interesante. Hay que vivir más.', 'Antonio se ha enamorado de una boya. Le he dicho que no le conviene, pero él, a lo suyo.', 'Come algo, que estás en los huesos. Y tráeme de eso que comas.'],
      ['Mi primer marido me prometió ver mundo. Vimos Granadilla. Mira tú por dónde me lo está enseñando una tortuga.', 'No le digas a nadie que me gusta esto. Tengo una reputación de setenta y tres años.'],
    ],
    ev: { 'mar:lluvia': 'Cabra mojada, vecinos lejos. Es un refrán. Me lo acabo de inventar oliendo a Paco.', 'mar:bruma': 'No se ve ni el cotilleo.', 'mar:fuego': 'Este calor es de los que secan la ropa y el carácter.', 'cultivo:sandia': 'Esa sandía déjala un día más. Y otro. Con la fruta y los yernos, paciencia.', 'con:naira': 'La del cuadernito me ha contado las arrugas. ¡Y ha dicho un número!', 'con:ubay': 'Ese muchacho canta que da gloria. A ver si come, que con gloria no se llena el buche.', feria: '¡Feria! Tú vende y calla, que de la charla me ocupo yo.', cabra: 'Paco se ha comido un mapa. Ahora va muy seguro a todas partes.' },
  },
};

// Don Nauzet guía el principio y luego comenta la jugada
export const NAUZET = {
  intro: ['Buenas. ¿Has dormido bien? Lo pregunto porque anoche la casa estaba en otro sitio.', 'No, no te has perdido. La que se mueve es ella. Asómate al norte y saluda, que es educada.', 'Se llama Jasconia. Lleva a cuestas la casa, el bancal y a mí, que vine a cuidar un faro y me quedé sin faro. Es una historia larga y no salgo bien.', 'Lo importante: **nada hacia donde tira lo que plantas**. Las papas son cosa de fuego y tiran al este. Toma, ocho de semilla. Pásales el dedo a los surcos y verás.'],
  regar: ['Eso es. Ahora agua: pasa el dedo otra vez por encima.', 'Mira la aguja de arriba: ya apunta al este. Mírale los ojos a ella, también. Se le nota todo.'],
  rascar: ['Ve a rascarle la barbilla. Le gusta, y contenta nada más lejos.', 'Luego, a la cama. Mañana, si no me falla la vista, amaneceremos en alguna parte.'],
  llegada: ['¡Tierra! Ha apoyado la aleta en la playa. Eso es que puedes cruzar andando. No todos los días se pisa sitio nuevo.', 'Es el Roque de la Sal. Allí vivía alguien. Lleva algo de comer, que en esa roca no crece ni la paciencia.'],
  feria: ['Una cosa más. **El día 7 fondea la Feria de las Mareas.** Es ese farolillo de la carta. Barcos de todas partes comprando de todo.', 'Llega ese día con la bodega llena y te cambia la vida. Llega tarde y verás espuma. Tú eliges el camino: a la bruma del norte, a las dunas del sur o a dormir en el mar.'],
  charla: ['Cosechar da dinero, pero quita rumbo. Llevo años pensándolo y sigo sin saber qué hacer con las papas maduras.', 'Si quieres ir al nordeste, planta de fuego y de bruma a la vez. No es magia. Bueno, sí. Pero es magia con sumas.', 'Dos plantas contrarias se anulan y Jasconia se queda mirando al infinito. Como yo los lunes.', 'En su propio mar, las plantas crecen el doble. Las papas, en el de Fuego. Ahí hay negocio.', 'Un silbido por semana. Ella lo entiende como quien entiende un favor: una vez.', 'Lo que trae la deriva llega a la orilla. Si ves una caja flotando, corre, que el mar no espera.'],
};

export const TRATOS = ['¡Trato!', 'Hecho.', 'Me lo llevo.', 'Venga, va.', '¡Qué buena pinta!'];
export const ENFADOS = ['¡Ni que fuera de oro!', 'Uy, no. Adiós.', 'A ese precio, lo planto yo.', '¡Abuso!', 'Me lo pienso. Mentira.'];
