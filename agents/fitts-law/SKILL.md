---
name: fitts-law
description: Applies Fitts's Law when designing or auditing interactive UI elements, touch targets, buttons, navigation, and spatial layouts. Use when evaluating target sizing, spacing between clickable elements, cursor/thumb travel distance, mobile ergonomics, or preventing accidental clicks.
---

# Fitts's Law (Ley de Fitts)

## Principio Fundamental
> **El tiempo necesario para alcanzar un objetivo es función de la distancia hasta él y del tamaño del objetivo.**

Objetivos más grandes y cercanos requieren menos tiempo y esfuerzo motor para ser seleccionados con precisión. Por el contrario, elementos pequeños o alejados aumentan los errores de clic/toque y la fricción en la interacción.

---

## Cuándo Aplicar esta Skill
- Al diseñar botones, enlaces, campos de formulario, tarjetas clicables y controles táctiles.
- Al definir la ubicación de acciones principales y secundarias respecto al flujo natural del cursor o del pulgar.
- Al auditar interfaces móviles o responsivas para evitar toques accidentales.
- Al organizar barras de herramientas, menús contextuales y acciones destructivas.

---

## Reglas de Diseño y Aplicación

### 1. Tamaño Adecuado de los Objetivos (Touch & Click Targets)
- Asegura un área interactiva mínima cómoda: al menos `44x44 px` (Apple HIG) o `48x48 dp` (Material Design) en pantallas táctiles, y áreas clicables generosas en escritorio (evitando íconos diminutos sin padding).
- Haz clicable toda la fila, botón o etiqueta asociada (por ejemplo, `<label>` vinculado a checkboxes/radios) y no solo el texto o el ícono central.

### 2. Espaciado Seguro entre Objetivos
- Mantén separación suficiente entre botones o enlaces adyacentes (al menos `8px`–`12px` en interfaces táctiles) para prevenir pulsaciones accidentales.
- Separa físicamente las acciones destructivas (ej. *Eliminar*, *Cancelar*) de las acciones primarias frecuentes (ej. *Guardar*, *Enviar*).

### 3. Reducir la Distancia de Desplazamiento
- Coloca las acciones contextuales cerca del elemento sobre el que actúan (ej. botones de edición junto a la fila o tarjeta correspondiente, menús contextuales junto al cursor).
- En dispositivos móviles, ubica las acciones más frecuentes dentro de la zona de alcance cómodo del pulgar (parte inferior de la pantalla).

### 4. Aprovechar Bordes y Esquinas de Pantalla (Objetivos Infinitos)
- En escritorio, los elementos pegados a los bordes o esquinas de la pantalla son más rápidos de alcanzar porque el cursor se detiene automáticamente en el límite físico del viewport (barras de navegación superiores, docks, botones de cierre en esquina).
- Evita dejar márgenes muertos de pocos píxeles entre un menú lateral/barra superior y el borde si el usuario espera hacer clic rápido contra el límite.

### 5. Jerarquía Visual y Prioridad Motora
- Asigna mayor tamaño y mejor ubicación a las acciones de alta frecuencia o mayor importancia.
- Mantén las acciones poco frecuentes o peligrosas más alejadas o con un paso de confirmación adicional.

---

## Checklist Rápido de Auditoría
- [ ] ¿Los botones e íconos interactivos cumplen con un tamaño mínimo cómodo (`>= 44px` en móvil)?
- [ ] ¿Existe suficiente separación entre acciones primarias y acciones destructivas?
- [ ] ¿Las acciones contextuales están cerca del contenido que modifican?
- [ ] ¿Las etiquetas de formularios amplían el área clicable de sus inputs?
- [ ] ¿Se aprovechan los bordes de pantalla o zonas de alcance natural del pulgar en acciones frecuentes?
