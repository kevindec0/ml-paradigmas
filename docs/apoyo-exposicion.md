# Aprendizaje Autosupervisado en Machine Learning e Inteligencia Artificial
## Documento de Apoyo para Exposición Oral

---

## 1. INTRODUCCIÓN Y MOTIVACIÓN

### ¿Por qué este tema es relevante hoy?

Vivimos en la era de los Grandes Modelos de Lenguaje (LLMs): ChatGPT, Claude, Gemini, Llama. Detrás de todos ellos existe una tecnología fundacional que hace posible su existencia: el **aprendizaje autosupervisado** (*self-supervised learning*).

Antes de 2018, los modelos de IA necesitaban millones de ejemplos etiquetados por humanos para aprender. Etiquetar datos es costoso, lento y no escala. Un radiólogo tarda 15 minutos en revisar una radiografía; etiquetar un millón de imágenes médicas tomaría décadas.

El aprendizaje autosupervisado resolvió este problema de raíz: **el modelo aprende sin etiquetas humanas**, generando sus propias señales de entrenamiento a partir de los datos crudos. Esta innovación es la razón por la que hoy podemos entrenar modelos con trillones de parámetros usando todo el texto de internet.

**Datos que contextualizan la importancia:**
- GPT-3 fue entrenado con ~570 GB de texto sin etiquetar mediante autosupervisión
- BERT (2018) es el primer modelo que demostró que la autosupervisión supera al supervisado en NLP
- El 90% de los modelos de IA de vanguardia de 2024 usan autosupervisión como etapa de preentrenamiento

---

## 2. DEFINICIÓN FORMAL Y COMPARACIÓN CON OTROS PARADIGMAS

### Definición

El **aprendizaje autosupervisado** (Self-Supervised Learning, SSL) es un paradigma de aprendizaje automático donde el modelo genera sus propias señales de supervisión a partir de la estructura inherente de los datos de entrada, sin requerir anotaciones humanas externas. El modelo aprende una función de representación que captura características semánticas del mundo al resolver tareas predictivas construidas automáticamente.

Formalmente: dado un conjunto de datos no etiquetados X = {x₁, x₂, ..., xₙ}, el modelo f_θ se entrena resolviendo una **tarea de pretexto** t: X → Y donde Y se construye automáticamente a partir de X.

### Tabla Comparativa de Paradigmas

| Paradigma         | Datos                | Etiquetas            | Escala         | Ejemplo representativo     |
|-------------------|----------------------|----------------------|----------------|---------------------------|
| Supervisado       | Pares (x, y)         | Requeridas (humanas) | Limitada       | ImageNet (1.2M etiquetadas)|
| No supervisado    | Solo x               | No requeridas        | Media          | K-means en documentos      |
| Semisupervisado   | Pares + solo x       | Muy pocas            | Media-alta     | SSL médico                 |
| **Autosupervisado** | **Solo x**         | **Auto-generadas**   | **Masiva**     | **GPT, BERT, SimCLR**     |

**Diferencia clave con el no supervisado:** El no supervisado busca estructura (clusters, componentes) directamente en los datos. El autosupervisado crea un problema de predicción artificial para aprender *representaciones*, que luego se usan en tareas downstream.

**Diferencia clave con el supervisado:** El supervisado necesita etiquetas humanas para cada ejemplo. El autosupervisado usa partes del dato para predecir otras partes del mismo dato — el "examen" y la "respuesta" están en el mismo dato.

---

## 3. PRINCIPALES TÉCNICAS

### 3.1 Tareas de Pretexto (Pretext Tasks)

**Definición:** Una tarea artificial creada automáticamente que el modelo debe resolver. Resolver bien la tarea de pretexto implica haber aprendido representaciones útiles del mundo.

**Predicción de rotación (Gidaris et al., 2018)**
- Se rota una imagen a 0°, 90°, 180° o 270° aleatoriamente
- El modelo debe predecir el ángulo de rotación
- Para hacerlo bien, necesita entender *qué es "arriba"* en la imagen — conceptos semánticos reales
- Resultado: representaciones útiles para clasificación downstream

**Jigsaw Puzzle (Noroozi & Favaro, 2016)**
- Se divide la imagen en 9 parches (3×3)
- Se mezclan aleatoriamente (hay 9! = 362.880 permutaciones posibles; en práctica se usan 100 subconjuntos)
- El modelo predice la permutación correcta
- Aprende relaciones espaciales sin ninguna etiqueta

**Colorización (Zhang et al., 2016)**
- Se convierte la imagen a escala de grises
- El modelo predice los colores originales de cada píxel
- Para hacerlo bien, debe entender semántica: el cielo es azul, el pasto verde, la sangre roja

**Ejemplo de conexión con la realidad:** Estos tres métodos fueron el estado del arte entre 2016-2018 antes de que el modelado enmascarado los superara.

### 3.2 Modelado de Tokens Enmascarados (Masked Modeling)

**Concepto central:** Ocultar partes del dato (tokens de texto, parches de imagen, frames de audio) y entrenar al modelo a predecirlos usando el contexto circundante.

**BERT — Bidirectional Encoder Representations from Transformers (Devlin et al., 2018, Google)**
- Enmascara el 15% de los tokens de texto aleatoriamente: "El [MASK] juega en el parque" → predecir "gato"
- Usa una arquitectura Transformer bidireccional: puede ver contexto izquierdo Y derecho
- También resuelve una tarea secundaria: predecir si dos frases son consecutivas (*Next Sentence Prediction*)
- **Impacto:** Al hacer fine-tuning con BERT como base, se establecieron nuevos récords en 11 benchmarks de NLP simultáneamente

**Masked Autoencoders — MAE (He et al., 2021, Meta)**
- Aplica BERT a imágenes: enmascara el 75% de los parches
- Un encoder procesa solo los parches visibles; un decoder reconstruye los parches ocultos
- El alto porcentaje de enmascaramiento fuerza al modelo a entender la imagen global, no solo texturas locales

**Audio: Wav2Vec 2.0 (Baevski et al., 2020, Meta)**
- Enmascara partes de la señal de audio y predice representaciones discretas de esas partes
- Con solo 10 minutos de audio etiquetado en fine-tuning, supera a modelos supervisados entrenados con 960 horas de audio etiquetado

**¿Por qué funciona?** Al predecir tokens enmascarados, el modelo debe "entender" el contexto — gramática, semántica, relaciones entre conceptos — todo sin que ninguna persona le explique qué significan las palabras.

### 3.3 Aprendizaje Contrastivo (Contrastive Learning)

**Intuición:** En lugar de predecir tokens ocultos, el modelo aprende que representaciones de *vistas diferentes del mismo dato* (augmentaciones) deben ser similares, mientras que representaciones de datos distintos deben ser diferentes.

**Formulación matemática:**
- Dado un dato x, generar dos vistas augmentadas: x⁺ₐ y x⁺ᵦ (rotación, recorte, cambio de color, etc.)
- El modelo f_θ produce embeddings: zₐ = f(x⁺ₐ), z_b = f(x⁺ᵦ)
- **Pérdida contrastiva (NT-Xent):** maximiza similitud cos(zₐ, z_b) → ∞ para pares positivos; minimiza similitud para pares negativos (otros datos del batch)

**SimCLR (Chen et al., 2020, Google)**
- Un batch de N imágenes → 2N vistas augmentadas
- Para cada imagen, el par positivo son sus dos vistas; los 2(N-1) negativos son todas las demás imágenes
- Usa augmentaciones fuertes: recorte aleatorio + flip + distorsión de color + escala de grises
- Requiere batch sizes muy grandes (4096+) para tener suficientes negativos

**MoCo — Momentum Contrast (He et al., 2019, Meta)**
- Mantiene un banco de embeddings negativos "recientes" (queue) en lugar de necesitar batch enorme
- Usa un encoder "momentum" actualizado lentamente para generar representaciones estables de los negativos
- Mucho más eficiente en memoria que SimCLR

**BYOL — Bootstrap Your Own Latent (Grill et al., 2020, DeepMind)**
- ¡Elimina los negativos completamente! Solo usa pares positivos
- Usa dos redes: online (se actualiza con gradiente) y target (se actualiza lentamente como momentum)
- Demostró que el colapso (representaciones constantes) se evita con la asimetría de arquitectura

**¿Por qué es importante el contrastivo?** Es la base de CLIP (OpenAI, 2021), que conectó visión y lenguaje con aprendizaje contrastivo sobre 400M pares imagen-texto, dando origen a DALL-E, Stable Diffusion y la IA generativa de imágenes.

### 3.4 Modelado Autoregresivo/Predictivo

**Concepto:** El modelo predice el siguiente elemento en una secuencia dado el contexto anterior. Es la forma más simple y la más poderosa de autosupervisión.

**GPT (Generative Pretrained Transformer, Radford et al., 2018-2023)**
- Dado el texto "El gato se subió al", predice la siguiente palabra: "árbol" (45%), "tejado" (30%)...
- Arquitectura Transformer *causal* (unidireccional): solo ve el pasado
- **Escala:** GPT-1 (117M parámetros) → GPT-2 (1.5B) → GPT-3 (175B) → GPT-4 (~1T, estimado)
- La misma pérdida simple (cross-entropy sobre el siguiente token) produce capacidades emergentes con suficiente escala

**¿Por qué funciona el modelado autoregresivo?**
Un modelo que predice bien el siguiente token en miles de millones de frases ha aprendido:
- Gramática y sintaxis (coherencia lingüística)
- Hechos del mundo (capitales, fechas, ciencia)
- Razonamiento básico (si A → B, y A ocurrió, entonces...)
- Estilos de escritura y convenciones de código

Todo esto surge *emergentemente* de resolver la tarea simple de "¿cuál es la siguiente palabra?".

---

## 4. RELACIÓN CON LOS GRANDES MODELOS ACTUALES

### Pipeline estándar de preentrenamiento moderno:

```
Datos crudos (texto, imágenes, audio)
         ↓
  PREENTRENAMIENTO AUTOSUPERVISADO
  (SSL: autoregresivo o enmascarado)
         ↓
   Modelo base ("foundation model")
         ↓
   FINE-TUNING (supervisado)
   con pocos datos etiquetados
         ↓
   ALINEACIÓN (RLHF / RLAIF)
         ↓
   Modelo final listo para despliegue
```

### GPT / Claude / Llama (Lenguaje)
- Preentrenamiento: modelado autoregresivo sobre billones de tokens de texto web, libros, código
- Fine-tuning: instrucciones supervisadas (instruction tuning)
- Alineación: RLHF o Constitutional AI
- Sin el preentrenamiento autosupervisado, el fine-tuning supervisado sería imposible (requeriría petabytes de datos etiquetados)

### CLIP (Visión + Lenguaje)
- Preentrenamiento contrastivo: 400M pares (imagen, descripción) de internet
- Sin etiquetas: el texto de la imagen es la "etiqueta" generada automáticamente
- Resultado: un modelo que puede clasificar imágenes en categorías que nunca vio durante el entrenamiento (*zero-shot*)

### Wav2Vec 2.0 / HuBERT (Audio)
- Preentrenamiento: enmascaramiento de frames de audio
- Fine-tuning: solo 10 minutos de audio transcrito
- Superan a sistemas supervisados entrenados con cientos de horas

---

## 5. CASOS DE USO REALES POR DOMINIO

### Lenguaje Natural (NLP)
- **Traducción:** Modelos como mBART y mT5 preentrenados en 100+ idiomas simultáneamente
- **Resumen automático:** Preentrenamiento permite resumir documentos legales, médicos, científicos
- **Análisis de código:** Codex, StarCoder, CodeLlama preentrenados sobre código de GitHub
- **Búsqueda semántica:** Embeddings contrastivos para recuperar documentos similares

### Visión por Computador
- **Diagnóstico médico:** Preentrenamiento SSL en millones de radiografías sin etiquetar, luego fine-tuning con cientos de imágenes etiquetadas por radiólogos
- **Detección de anomalías industriales:** Modelos entrenados en imágenes normales; detectan defectos sin haberlos visto
- **Vehículos autónomos:** DINO/DINOv2 (Meta) como backbone visual para detección y segmentación

### Audio y Habla
- **Transcripción:** Whisper (OpenAI) combina autosupervisión con datos débilmente etiquetados de internet
- **Síntesis de voz:** Modelos que aprenden características prosódicas sin anotaciones fonéticas
- **Detección de idioma:** Clasificar idioma de audios sin transcripciones

### Robótica y Control
- **Representaciones de estados:** Agentes que aprenden representaciones del mundo visual sin recompensas etiquetadas
- **Transferencia entre entornos:** Un robot que aprende en simulación puede transferir conocimiento al mundo real gracias a representaciones autosupervisadas invariantes

---

## 6. VENTAJAS Y LIMITACIONES

### Ventajas

1. **Elimina el cuello de botella del etiquetado:** Internet tiene trillones de tokens de texto, miles de millones de imágenes. Todo es material de entrenamiento.

2. **Representaciones generalizables:** Un modelo preentrenado autosupervisiamente generaliza a decenas de tareas con poco fine-tuning.

3. **Escala:** Más datos → representaciones mejores (ley de potencias). La calidad mejora predeciblemente con más cómputo.

4. **Conocimiento multidominio:** Un solo modelo puede capturar conocimiento de ciencia, historia, código, idiomas, arte.

5. **Eficiencia para tareas específicas:** Fine-tuning sobre un modelo base SSL necesita 100x-1000x menos datos etiquetados.

### Limitaciones y Retos

1. **Costo computacional enorme:** GPT-4 costó estimativamente ~$100M en cómputo. GPT-3: ~$4.6M. Barrera de entrada altísima.

2. **Propagación de sesgos:** Si los datos de internet contienen sesgos (racismo, sexismo, desinformación), el modelo los aprende. Requiere curaduría cuidadosa.

3. **Caja negra:** Difícil saber exactamente qué aprendió el modelo. ¿Razona realmente o memoriza patrones estadísticos?

4. **Hallucinations:** El modelo puede predecir texto plausible pero factualmente incorrecto. El objetivo de predicción del siguiente token no garantiza veracidad.

5. **Evaluación:** ¿Cómo medir si las representaciones autosupervisadas son "buenas"? Requiere tareas downstream de evaluación.

6. **Dependencia de arquitectura:** El éxito de SSL está muy ligado a los Transformers. No todos los tipos de datos tienen transformaciones de augmentación naturales.

---

## 7. TENDENCIAS RECIENTES Y HACIA DÓNDE VA EL CAMPO

### Modelos multimodales
- **GPT-4V, Gemini, Claude 3:** Preentrenamiento conjunto sobre texto, imagen, audio, video
- La autosupervisión se extiende a múltiples modalidades simultáneamente

### Modelos del Mundo autosupervisados
- **Yann LeCun's JEPA (Joint Embedding Predictive Architecture, 2022):** propone reemplazar el modelado predictivo en píxeles/tokens por predicción en espacio de representaciones abstractas. Más eficiente y menos sesgado por detalles irrelevantes.
- **V-JEPA (Meta, 2024):** Aplica JEPA a video: predice representaciones de frames futuros, no los píxeles directamente.

### SSL sin etiquetas de ningún tipo
- **DINO / DINOv2 (Meta, 2023):** Autosupervisión contrastiva para vision que produce representaciones tan buenas que segmentan objetos automáticamente, sin fine-tuning.

### Reducción del costo computacional
- Destilación de conocimiento: modelos pequeños que aprenden de modelos grandes
- Quantization de modelos preentrenados masivos para ejecutarlos en dispositivos edge

### Convergencia con RL
- Preentrenamiento autosupervisado + RLHF = el pipeline dominante en sistemas de IA de frontera
- Investigación activa en reemplazar la etapa RLHF con aprendizaje contrastivo de preferencias

---

## 8. GLOSARIO DE TÉRMINOS CLAVE

| Término | Definición |
|---------|------------|
| **Pretext Task** | Tarea artificial construida automáticamente para aprender representaciones útiles. |
| **Downstream Task** | Tarea real de aplicación (clasificación, traducción, etc.) que usa las representaciones aprendidas. |
| **Embedding / Representación** | Vector numérico de baja dimensión que codifica la semántica de un dato. |
| **Augmentation** | Transformación de un dato que preserva su identidad semántica (recorte, rotación, cambio de color). |
| **Contrastive Loss / NT-Xent** | Función de pérdida que acerca embeddings de pares positivos y aleja pares negativos. |
| **Token** | Unidad mínima de texto procesada por un LLM (subpalabra, carácter). |
| **Preentrenamiento** | Fase de entrenamiento masivo autosupervisado. Produce el modelo base general. |
| **Fine-tuning** | Ajuste del modelo preentrenado para tarea específica con pocos datos etiquetados. |
| **Foundation Model** | Modelo masivo preentrenado que sirve como base para muchas aplicaciones. |
| **Zero-shot** | Capacidad de resolver una tarea sin ningún ejemplo de esa tarea específica. |
| **Few-shot** | Aprender de muy pocos ejemplos (1-10). Posible gracias al preentrenamiento. |
| **Transformer** | Arquitectura de red neuronal basada en atención; backbone estándar del SSL moderno. |
| **Enmascaramiento (Masking)** | Ocultar aleatoriamente partes del dato para que el modelo aprenda a predecirlas. |
| **Par positivo** | Dos vistas augmentadas del mismo dato; deben tener embeddings similares. |
| **Par negativo** | Datos de clases distintas; deben tener embeddings diferentes. |

---

## 9. PREGUNTAS FRECUENTES DEL PÚBLICO (con respuestas sugeridas)

**P1: ¿En qué se diferencia el aprendizaje autosupervisado del no supervisado?**

> R: Aunque ambos trabajan sin etiquetas humanas, su objetivo es diferente. El no supervisado busca estructura directamente en los datos (clustering, reducción de dimensionalidad). El autosupervisado construye un problema de predicción artificial (predecir palabras ocultas, reordenar parches) para aprender *representaciones*, que luego se usan en tareas reales. El autosupervisado produce embeddings mucho más ricos semánticamente.

**P2: Si el modelo no tiene etiquetas, ¿cómo sabe si está aprendiendo algo correcto?**

> R: El modelo tiene una señal objetiva clara: qué tan bien predice la parte oculta del dato. Si enmascara la palabra "guepardo" en "El ___ es el animal más rápido", predecir "guepardo" con alta probabilidad es la respuesta correcta, verificable automáticamente sin ningún humano. La pérdida es computable.

**P3: ¿Cuántos datos se necesitan para entrenar un modelo autosupervisado?**

> R: Depende del tamaño del modelo. BERT original usó ~16 GB de texto. GPT-3 usó 570 GB (~500B tokens). GPT-4 y Llama 3 usan estimativamente varios terabytes. La ventaja es que esos datos no necesitan etiquetas, así que pueden obtenerse automáticamente de internet (Common Crawl, Wikipedia, libros, GitHub, etc.).

**P4: ¿El aprendizaje autosupervisado reemplaza al supervisado?**

> R: No; los complementa. El autosupervisado es para el preentrenamiento masivo sin etiquetas. El supervisado sigue siendo necesario para el fine-tuning (adaptar el modelo a la tarea específica) y para el RLHF (alinear el comportamiento). El pipeline moderno combina los dos.

**P5: ¿Por qué los LLMs "alucinan" si fueron entrenados tan extensamente?**

> R: Porque el objetivo de preentrenamiento es *predecir el siguiente token plausible*, no *decir la verdad*. El modelo aprende distribuciones estadísticas del lenguaje, no verdades del mundo. Puede generar texto fluido y plausible que sea factualmente incorrecto. Por eso se necesita RLHF para reducir alucinaciones — para alinear "plausible" con "correcto y útil".

**P6: ¿El aprendizaje contrastivo funciona sin etiquetas de ningún tipo?**

> R: Sí. Las etiquetas implícitas son las augmentaciones: dos vistas del mismo dato son automáticamente un par positivo. No necesito saber que una imagen es un gato — solo necesito saber que dos recortes diferentes de la misma imagen son del mismo objeto. Esa señal surge del dato mismo.

**P7: ¿Cuánto cuesta entrenar un modelo como GPT-4?**

> R: Las estimaciones públicas ubican el costo de cómputo de GPT-4 entre $50M y $100M USD. Llama 3 70B costó aproximadamente $2M. Los costos bajan rápidamente con la mejora de hardware (GPUs/TPUs más eficientes), pero siguen siendo una barrera para investigadores independientes.

**P8: ¿Puede aplicarse el aprendizaje autosupervisado en mi empresa con pocos recursos?**

> R: Absolutamente. No necesitas entrenar un modelo desde cero. Puedes hacer fine-tuning de un modelo preentrenado disponible (Llama, BERT, Whisper) con tus datos específicos. El preentrenamiento autosupervisado ya fue hecho; solo pagas el fine-tuning supervisado, que es mucho más barato.

---

## 10. CONCLUSIÓN Y FUENTES RECOMENDADAS

### Conclusión

El aprendizaje autosupervisado es la tecnología silenciosa que hace posibles los avances más visibles de la IA moderna. Transforma datos crudos y sin etiquetas en conocimiento rico y transferible, rompiendo la barrera del etiquetado humano que limitaba el ML durante décadas. Entender SSL no es opcional para quien quiera comprender por qué la IA avanza tan rápido hoy.

La tendencia es clara: más datos, modelos más grandes, más modalidades — y en el centro de todo, alguna variante de autosupervisión como base del preentrenamiento.

### Lecturas y recursos recomendados

**Artículos fundamentales (ordenados por importancia histórica):**
- Devlin et al. (2018): *BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding* — [arxiv.org/abs/1810.04805]
- Chen et al. (2020): *A Simple Framework for Contrastive Learning* (SimCLR) — [arxiv.org/abs/2002.05709]
- Brown et al. (2020): *Language Models are Few-Shot Learners* (GPT-3) — [arxiv.org/abs/2005.14165]
- He et al. (2021): *Masked Autoencoders Are Scalable Vision Learners* (MAE) — [arxiv.org/abs/2111.06377]
- LeCun (2022): *A Path Towards Autonomous Machine Intelligence* (JEPA) — [openreview.net]

**Recursos educativos:**
- Lilian Weng's Blog: *Self-Supervised Representation Learning* — [lilianweng.github.io]
- Distill.pub: *Understanding Contrastive Loss* — [distill.pub]
- Andrej Karpathy: *Let's Build GPT from Scratch* (YouTube) — referencia excepcional para entender GPT internamente

**Cursos:**
- Stanford CS224N (NLP with Deep Learning) — Lecturas sobre preentrenamiento
- Fast.ai: *Practical Deep Learning* — Sección sobre transfer learning

---

*Documento preparado para exposición académica — Universidad del Putumayo, 2026*
*Tema: Aprendizaje Autosupervisado en Machine Learning e Inteligencia Artificial*
