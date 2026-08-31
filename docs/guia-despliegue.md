# Guía de Despliegue — Paso a Paso para Principiantes
## Sitio: Paradigmas ML/IA

Esta guía te lleva desde el código en tu computador hasta una URL pública que cualquier persona puede abrir. No se da nada por sentado.

---

## PASO 1 — Probar el sitio localmente antes de desplegar

### 1.1 ¿Qué necesitas tener instalado?
- Un navegador web (Chrome, Firefox, Edge — cualquiera sirve)
- Los archivos del proyecto (la carpeta `ml-paradigmas/`)

### 1.2 Cómo abrir el sitio en tu computador
1. Ve a la carpeta `ml-paradigmas/` en tu explorador de archivos
2. Haz doble clic en `index.html`
3. Se abrirá en tu navegador — verifica que:
   - La barra de navegación lateral funciona
   - Los quizzes responden al hacer clic
   - Los simuladores se cargan correctamente
   - El modo oscuro/claro funciona

> **¿Ves mensajes de error?** Haz clic derecho en la página → "Inspeccionar" → pestaña "Console". Los errores aparecen en rojo. Si ves errores de "CORS" al abrir el archivo directamente, es normal — desaparecerán en Vercel.

### 1.3 Estructura correcta del proyecto (verifica que existan todos los archivos)
```
ml-paradigmas/
├── index.html          ← página principal
├── vercel.json         ← configuración de Vercel
├── css/
│   └── styles.css      ← estilos
├── js/
│   ├── app.js          ← navegación y quizzes
│   ├── simulators.js   ← simuladores interactivos
│   └── collaborative.js ← ejercicio colaborativo
└── docs/
    ├── apoyo-exposicion.md
    └── guia-despliegue.md (este archivo)
```

---

## PASO 2 — Subir el código a GitHub

GitHub es donde guardarás el código en la nube. Vercel lo leerá desde ahí.

### 2.1 Crear una cuenta en GitHub (si no tienes)
1. Ve a **github.com**
2. Haz clic en "Sign up"
3. Introduce: nombre de usuario, correo, contraseña
4. Confirma tu correo electrónico
5. Elige el plan **Free** (gratuito)

### 2.2 Crear un repositorio nuevo
1. Inicia sesión en github.com
2. Haz clic en el botón verde **"New"** (esquina superior izquierda) o ve a github.com/new
3. Rellena el formulario:
   - **Repository name:** `ml-paradigmas` (sin espacios ni acentos)
   - **Description:** "Guía interactiva de paradigmas de ML" (opcional)
   - **Visibility:** ✅ Public (para que Vercel pueda leerlo gratis)
   - **DEJA SIN MARCAR** las opciones de README, .gitignore y license
4. Haz clic en **"Create repository"**

### 2.3 Subir los archivos — Opción A: desde la web de GitHub (sin terminal)

Esta opción es para quien no quiere usar comandos. Es perfectamente válida.

1. En la página del repositorio recién creado, haz clic en **"uploading an existing file"** (es un enlace azul en el centro de la página)
2. Arrastra y suelta **todos los archivos y carpetas** de tu carpeta `ml-paradigmas/` al área de carga
   - Debes subir: `index.html`, `vercel.json`, la carpeta `css/` completa, la carpeta `js/` completa, la carpeta `docs/` completa
   - ⚠️ La interfaz web de GitHub puede tener dificultad con carpetas. Si falla, usa la Opción B.
3. Escribe un mensaje de commit: "Primer despliegue del sitio"
4. Haz clic en **"Commit changes"**

### 2.4 Subir los archivos — Opción B: usando Git desde la terminal (más fiable)

Si tienes Git instalado (para verificar: abre PowerShell y escribe `git --version`).

1. Abre PowerShell en la carpeta del proyecto:
   - Navega a la carpeta: `cd "C:\Users\erazo\Desktop\UniPutumayo\10mo semestre\Inteligencia Artificial y Electiva\proyectos\ml-paradigmas"`

2. Inicializa Git y sube todo:
```powershell
git init
git add .
git commit -m "Primer despliegue - Paradigmas ML/IA"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/ml-paradigmas.git
git push -u origin main
```
   - Reemplaza `TU-USUARIO` con tu nombre de usuario de GitHub
   - Te pedirá usuario y contraseña de GitHub (o token de acceso personal)

3. Si Git te pide un token en vez de contraseña:
   - GitHub → Settings → Developer Settings → Personal Access Tokens → Tokens (classic) → Generate new token
   - Marca el permiso `repo` → Generate → copia el token y úsalo como contraseña

---

## PASO 3 — Crear cuenta en Vercel y conectarla con GitHub

1. Ve a **vercel.com**
2. Haz clic en **"Sign Up"**
3. Elige **"Continue with GitHub"** — esto conecta automáticamente tu cuenta de GitHub
4. Autoriza a Vercel a acceder a tus repositorios
5. Elige el plan **Hobby (Free)** — es gratuito para proyectos personales

---

## PASO 4 — Importar el repositorio en Vercel

1. En el dashboard de Vercel, haz clic en **"Add New... → Project"**
2. En la lista de repositorios, busca **`ml-paradigmas`**
3. Haz clic en **"Import"**

### 4.1 Configurar el proyecto (formulario de Vercel)

Vercel detectará automáticamente que es un sitio estático. Verifica:

| Campo | Qué significa | Valor correcto |
|-------|---------------|----------------|
| **Framework Preset** | El tipo de proyecto | "Other" o dejar vacío |
| **Root Directory** | Dónde está el código | `.` (punto = raíz del repositorio) |
| **Build Command** | Comando para compilar | Dejar vacío (no hay build) |
| **Output Directory** | Carpeta de archivos finales | `.` o dejar vacío |
| **Install Command** | Instalar dependencias | Dejar vacío |

> Este sitio es HTML/CSS/JS puro — no necesita compilación. Vercel sirve los archivos directamente.

---

## PASO 5 — Variables de entorno (para Firebase)

Las variables de entorno son credenciales que el sitio necesita para conectarse a Firebase, pero que no quieres poner directamente en el código (para no publicarlas en GitHub).

### 5.1 Crear el proyecto Firebase gratuito

1. Ve a **console.firebase.google.com**
2. Inicia sesión con tu cuenta de Google
3. Haz clic en **"Agregar proyecto"** → nombre: `ml-paradigmas-collab`
4. Desactiva Google Analytics (no es necesario) → Crear proyecto
5. En el panel del proyecto:
   - Ve a **"Realtime Database"** (menú izquierdo, bajo "Compilación")
   - Haz clic en **"Crear base de datos"**
   - Elige **"Comenzar en modo de prueba"** → Siguiente → Finalizar
   - ⚠️ Modo de prueba permite leer/escribir sin autenticación por 30 días. Para producción, configura reglas de seguridad después.

6. Obtener las credenciales:
   - En el panel del proyecto → ⚙️ (engranaje) → "Configuración del proyecto"
   - Scroll hacia abajo hasta "Tus aplicaciones" → haz clic en `</>` (ícono web)
   - Nombre la app: `ml-paradigmas-web` → Registrar app
   - Copia el objeto `firebaseConfig` que aparece:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "ml-paradigmas-collab.firebaseapp.com",
  databaseURL: "https://ml-paradigmas-collab-default-rtdb.firebaseio.com",
  projectId: "ml-paradigmas-collab",
  storageBucket: "ml-paradigmas-collab.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abc123def456"
};
```

### 5.2 Opción simple: reemplazar directamente en el código

Para un proyecto educativo sin datos sensibles, puedes reemplazar las credenciales directamente en `js/collaborative.js`:

1. Abre `js/collaborative.js` con un editor de texto (Notepad, VS Code)
2. Busca el objeto `FIREBASE_CONFIG` al inicio del archivo
3. Reemplaza cada valor con los de tu Firebase:

```javascript
const FIREBASE_CONFIG = {
  apiKey:            "AIzaSyTU_CLAVE_REAL",
  authDomain:        "ml-paradigmas-collab.firebaseapp.com",
  databaseURL:       "https://ml-paradigmas-collab-default-rtdb.firebaseio.com",
  projectId:         "ml-paradigmas-collab",
  storageBucket:     "ml-paradigmas-collab.appspot.com",
  messagingSenderId: "123456789012",
  appId:             "1:123456789012:web:abc123def456"
};
```

4. Guarda el archivo y vuelve a subirlo a GitHub (git add + git commit + git push)
5. Vercel redesplega automáticamente

> ℹ️ Para proyectos con datos confidenciales, usa variables de entorno de Vercel en lugar de poner las claves en el código. Para este sitio educativo, es suficiente con el reemplazo directo.

### 5.3 Variables de entorno en Vercel (método alternativo más seguro)

Si prefieres no poner las claves en el código:

1. En Vercel → tu proyecto → Settings → "Environment Variables"
2. Agrega cada variable:
   - Name: `FIREBASE_API_KEY` → Value: `AIzaSy...`
   - Name: `FIREBASE_DATABASE_URL` → Value: `https://...`
   - (una variable por cada campo del config)
3. En `collaborative.js`, usa:
   ```javascript
   apiKey: process.env.FIREBASE_API_KEY
   ```
   ⚠️ Esto solo funciona con frameworks como Next.js. Para HTML puro, usa el método de reemplazo directo (5.2).

---

## PASO 6 — Desplegar y verificar

1. Vuelve al formulario de importación en Vercel y haz clic en **"Deploy"**
2. Vercel procesará el proyecto (30-60 segundos)
3. Al terminar, verás la URL de tu sitio: algo como `ml-paradigmas.vercel.app` o `ml-paradigmas-tu-usuario.vercel.app`
4. Haz clic en la URL → el sitio debe cargarse correctamente

### ¿Qué verificar?
- [ ] La página principal se carga con la sección Hero
- [ ] La navegación lateral lleva a cada sección
- [ ] Los quizzes responden al hacer clic
- [ ] Los simuladores funcionan (token masking, contrastivo, jigsaw)
- [ ] La sección colaborativa aparece (en modo local si no configuraste Firebase)
- [ ] El sitio se ve bien en el móvil (puedes probar con las herramientas de desarrollador → ícono de móvil)

---

## PASO 7 — Cómo hacer actualizaciones futuras

Vercel redespliega automáticamente cada vez que haces push a GitHub.

**Flujo para actualizar:**
1. Modifica los archivos en tu computador
2. Guarda los cambios
3. En PowerShell:
```powershell
git add .
git commit -m "Descripción del cambio"
git push
```
4. Vercel detecta el push y redesplega en ~1 minuto
5. La URL sigue siendo la misma — no cambias nada más

Si usas la interfaz web de GitHub: ve al repositorio → archivo que quieres cambiar → ícono de lápiz → edita → "Commit changes". Vercel redesplega automáticamente.

---

## PASO 8 — Errores comunes y cómo solucionarlos

### ❌ "Build failed" en Vercel
- **Causa probable:** Vercel detectó incorrectamente el framework (ej. pensó que era Next.js)
- **Solución:** Ve a Settings → General → Framework Preset → cambia a "Other" → Save → Redeploy

### ❌ La página carga en blanco
- **Causa probable:** Ruta incorrecta a los archivos CSS o JS
- **Solución:** Verifica que en `index.html` las rutas sean relativas: `href="css/styles.css"` (sin `/` al inicio), y que los archivos estén en las carpetas correctas en GitHub

### ❌ Error 404 en la URL
- **Causa probable:** El repositorio está vacío o los archivos están en una subcarpeta
- **Solución:** Verifica en GitHub que `index.html` está en la raíz del repositorio (no dentro de otra carpeta)

### ❌ Los simuladores no aparecen
- **Causa probable:** Error en los archivos JS, visible en la consola del navegador
- **Solución:** Abre la consola (F12 → Console) y busca errores en rojo. Verifica que `js/simulators.js` existe en GitHub

### ❌ Firebase no funciona (ejercicio colaborativo no crea salas)
- **Causa probable:** Credenciales incorrectas o base de datos no creada
- **Solución:** Verifica que copiaste exactamente el config de Firebase, que la Realtime Database está en modo "prueba" y que la URL del databaseURL es correcta

### ❌ Variables de entorno no detectadas
- **Causa probable:** Para HTML puro, las variables de entorno de Vercel no se inyectan automáticamente
- **Solución:** Usa el reemplazo directo de credenciales en `collaborative.js` (Paso 5.2)

---

## PASO 9 — La URL final para el ejercicio colaborativo

Una vez desplegado, tu URL pública es algo como:
```
https://ml-paradigmas-abc123.vercel.app
```

Para compartir una sala del ejercicio colaborativo, la URL con código de sala es:
```
https://ml-paradigmas-abc123.vercel.app?sala=ABCD12
```

Esta URL puede abrirla cualquier persona en el mundo sin instalar nada. Compártela en el chat de la clase, por WhatsApp, o escríbela en el pizarrón.

**Para generar el enlace de sala durante la exposición:**
1. Abre tu sitio en la URL pública
2. Ve a la sección "Aprendizaje Autosupervisado"
3. En el Ejercicio Colaborativo → "Crear sala"
4. Introduce tu nombre → "Crear sala 🚀"
5. Aparece el código de sala y el botón "Copiar enlace"
6. Comparte ese enlace con tus compañeros

---

## RESUMEN RÁPIDO (checklist)

```
☐ 1. Probar index.html localmente en el navegador
☐ 2. Crear cuenta en GitHub
☐ 3. Crear repositorio "ml-paradigmas" (público)
☐ 4. Subir todos los archivos al repositorio
☐ 5. Crear cuenta en Vercel (con GitHub)
☐ 6. Importar repositorio en Vercel → Deploy
☐ 7. Verificar que la URL pública funciona
☐ 8. (Opcional) Crear proyecto Firebase → Reemplazar credenciales en collaborative.js → Volver a hacer push
☐ 9. Compartir URL con sala del ejercicio colaborativo durante la exposición
```

---

*Guía preparada para primer despliegue — Sitio: Paradigmas ML/IA*
*Universidad del Putumayo, 2026*
