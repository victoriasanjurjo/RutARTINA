---
name: feedback-loops
description: Applies Feedback Loops when designing interactive states, system status visibility, confirmations, error handling, and microinteractions. Use when users are unsure if an action worked, what the system is doing, or what happened after an input.
---

# Feedback Loops (Bucles de Retroalimentación)

## Principio Fundamental
> **Toda acción del usuario debe generar una respuesta visible, comprensible y oportuna por parte del sistema.**

Sin un bucle de retroalimentación claro, los usuarios dudan si hicieron clic correctamente, repiten acciones por accidente o abandonan la tarea por incertidumbre.

---

## Cuándo Aplicar esta Skill
- Al diseñar botones, formularios, subidas de archivos, guardados automáticos y acciones destructivas.
- Al implementar notificaciones (toasts, banners), estados de carga y validaciones en línea.
- Al auditar interfaces donde las acciones ocurren en silencio o sin confirmación de resultado.

---

## Reglas de Diseño y Aplicación

### 1. Cubrir Todo el Ciclo de la Interacción
- **Antes:** Indica que el elemento es interactivo (`hover`, `focus`, cursor adecuado).
- **Durante:** Confirma que la acción está en curso (estado `pressed`, spinner en botón, barra de progreso, "Guardando...").
- **Después:** Informa el resultado exacto ("Cambios guardados", "Archivo subido", o motivo concreto del fallo).

### 2. Feedback Contextual y Oportuno
- Coloca la retroalimentación cerca del lugar donde actuó el usuario (ej. validación junto al campo, estado junto al botón) además de notificaciones globales cuando corresponda.
- Usa mensajes breves y accionables; evita jerga técnica o códigos crípticos sin explicación.

### 3. Proporcionar Vías de Corrección (Undo)
- En acciones reversibles importantes (archivar, eliminar ítem, enviar), acompaña la confirmación con un botón de **Deshacer** para cerrar el ciclo con seguridad.

---

## Checklist Rápido de Auditoría
- [ ] ¿Cada botón o control tiene estados claros de `hover`, `focus`, `loading` y `disabled`?
- [ ] ¿El usuario recibe confirmación visible inmediata cuando una acción finaliza con éxito o falla?
- [ ] ¿Las validaciones de formulario informan en contexto qué ocurrió y cómo resolverlo?
- [ ] ¿Las acciones frecuentes permiten deshacer o confirmar claramente su efecto?
