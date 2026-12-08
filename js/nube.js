/*
 * La nube de los perfiles: Firestore (proyecto de Firebase «flauta-484db»), para que los pasajes y las
 * marcas de cada perfil se vean desde cualquier navegador.
 *
 * - Sin contraseñas (08/12/2026, decisión del Jefe de Proyecto): un perfil es un nombre, y lo que guarda
 *   son pasajes musicales y marcas de notas largas, no datos personales. Quien tenga la URL puede leer y
 *   cambiar cualquier perfil; las reglas (firestore.rules) sólo limitan la forma de lo que se guarda.
 * - Sin conexión: la copia local de Firestore (IndexedDB) guarda lo leído y encola lo escrito, y lo sube
 *   al volver la red. Ese código lo trae la librería; aquí no hay sincronización propia.
 * - Un documento por perfil, con canciones y pasajes en MAPAS por identificador, no en listas: así cada
 *   cambio se escribe en su ruta de campo (canciones.X.pasajes.Y) y dos aparatos que tocan pasajes
 *   distintos no se pisan; si tocan el mismo pasaje, gana el último en subir.
 * - La configuración de abajo es pública por diseño (identifica el proyecto, no da permisos).
 *
 * Es un módulo y llega después que app.js: avisa con el evento «nube-lista» (o «nube-fallo» si la
 * librería no carga, por ejemplo la primera vez sin internet o abriendo el fichero con doble clic).
 */
const VERSION = '13.4.0';
const CDN = `https://www.gstatic.com/firebasejs/${VERSION}/`;
const CONFIG = {
  apiKey: 'AIzaSyBkmVHyAiDo0JVdnEI6t2ZTO__cgeuMPf4',
  authDomain: 'flauta-484db.firebaseapp.com',
  projectId: 'flauta-484db',
  storageBucket: 'flauta-484db.firebasestorage.app',
  messagingSenderId: '117956034033',
  appId: '1:117956034033:web:0667cad1e69b5169cc1850'
};

async function arrancar() {
  const [{ initializeApp }, fs] = await Promise.all([
    import(CDN + 'firebase-app.js'),
    import(CDN + 'firebase-firestore.js')
  ]);
  const app = initializeApp(CONFIG);
  let db;
  try {
    db = fs.initializeFirestore(app, { localCache: fs.persistentLocalCache({ tabManager: fs.persistentMultipleTabManager() }) });
  } catch (e) {
    // Navegador sin IndexedDB (modo privado antiguo): funciona, pero sin copia local.
    console.warn('Firestore sin copia local:', e);
    db = fs.getFirestore(app);
  }
  const perfiles = fs.collection(db, 'perfiles');

  return {
    async listarPerfiles() {
      // desdeCopia: sin red, la lista sale de la copia de este aparato y puede no traerlos todos.
      const r = await fs.getDocs(perfiles);
      const lista = r.docs.map((d) => ({ id: d.id, nombre: d.get('nombre') })).filter((p) => typeof p.nombre === 'string')
        .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
      return { lista, desdeCopia: r.metadata.fromCache };
    },
    // Quien llama NO espera a que esto se cumpla: sin red no se cumpliría hasta volver, y la copia local
    // ya lo tiene. Sólo escucha el rechazo (por ejemplo, si las reglas no lo dejan), para contarlo.
    crearPerfil(id, nombre) {
      return fs.setDoc(fs.doc(perfiles, id), { nombre, canciones: {}, marcas: {}, creado: fs.serverTimestamp() })
        .catch((e) => { console.error('No se pudo crear el perfil:', e); throw e; });
    },
    // Escucha un perfil. alCambiar(datos, { pendiente, desdeCopia }): pendiente = hay cambios sin subir.
    escuchar(id, alCambiar, alFallar) {
      return fs.onSnapshot(fs.doc(perfiles, id), { includeMetadataChanges: true },
        (d) => alCambiar(d.exists() ? d.data() : null, { pendiente: d.metadata.hasPendingWrites, desdeCopia: d.metadata.fromCache }),
        alFallar);
    },
    // campos: { 'canciones.X.nombre': 'Tamborilero', 'canciones.X.pasajes.Y': null (= borrar), … }
    escribir(id, campos) {
      const cambios = {};
      for (const [k, v] of Object.entries(campos)) cambios[k] = v === null ? fs.deleteField() : v;
      return fs.updateDoc(fs.doc(perfiles, id), cambios).catch((e) => { console.error('No se pudo guardar:', e); throw e; });
    }
  };
}

arrancar()
  .then((nube) => { window.FlautaNube = nube; window.dispatchEvent(new Event('nube-lista')); })
  .catch((e) => { console.warn('Sin nube:', e); window.FlautaNubeFallo = e; window.dispatchEvent(new Event('nube-fallo')); });
