---
name: hicks-law
description: Applies Hick's Law when designing or auditing user interfaces, navigation menus, forms, onboarding flows, and decision points. Use when users face too many options, slow decision-making, cluttered menus, complex settings, or cognitive overload.
---

# Hick's Law (Ley de Hick)

## Principio Fundamental
> **El tiempo que tarda una persona en tomar una decisión aumenta logarítmicamente con el número y la complejidad de las opciones disponibles.**

Cuando una interfaz presenta demasiadas alternativas simultáneas, aumenta la carga cognitiva y la parálisis por análisis. Reducir, agrupar o revelar progresivamente las opciones acelera la toma de decisiones y mejora la experiencia de usuario.

---

## Cuándo Aplicar esta Skill
- Al diseñar menús de navegación, barras de herramientas o paneles de acciones.
- Al estructurar formularios largos, flujos de onboarding o procesos de checkout.
- Al organizar pantallas de configuración, filtros o catálogos con muchas alternativas.
- Al auditar interfaces donde los usuarios dudan, abandonan o tardan demasiado en elegir una acción.

---

## Reglas de Diseño y Aplicación

### 1. Reducir Opciones Simultáneas
- Elimina acciones secundarias, redundantes o de bajo uso de la vista principal.
- Limita las llamadas a la acción (CTA) principales por pantalla (idealmente una acción primaria clara y una secundaria discreta).

### 2. Dividir Tareas Complejas en Pasos (Chunking)
- Separa flujos extensos en pasos cortos y manejables (ej. wizards de 3–4 pasos con indicador de progreso en lugar de un formulario único interminable).
- Mantén cada paso enfocado en una sola decisión o grupo lógico de datos.

### 3. Revelación Progresiva (Progressive Disclosure)
- Muestra primero las opciones esenciales y oculta configuraciones avanzadas bajo secciones colapsables, menús "Más opciones" o modales bajo demanda.
- Evita abrumar a usuarios nuevos con controles pensados solo para usuarios avanzados.

### 4. Resaltar Opciones Recomendadas o Valores por Defecto
- Destaca visualmente la opción recomendada (ej. plan sugerido, acción principal) para acortar el tiempo de evaluación.
- Usa valores predeterminados inteligentes cuando exista una elección mayoritaria segura.

### 5. Categorización Clara
- Cuando no sea posible eliminar opciones (ej. catálogos, filtros o documentación), agrúpalas en categorías lógicas, mutuamente excluyentes y con etiquetas claras.

### 6. Evitar la Simplificación Excesiva
- **No ocultes opciones críticas:** Reducir opciones no significa eliminar funcionalidad necesaria ni obligar al usuario a adivinar dónde está una acción frecuente.
- Agrupar demasiado profundo (submenús anidados excesivos) también penaliza la velocidad de búsqueda.

---

## Checklist Rápido de Auditoría
- [ ] ¿Cuántas decisiones debe tomar el usuario al mismo tiempo en esta pantalla?
- [ ] ¿Existe una acción principal claramente destacada frente a las secundarias?
- [ ] ¿Las opciones avanzadas están separadas mediante revelación progresiva?
- [ ] ¿Los formularios o flujos largos están divididos en pasos lógicos?
- [ ] ¿Las listas extensas de opciones están agrupadas en categorías claras y escaneables?
